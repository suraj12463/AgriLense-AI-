import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Mic, MicOff, Volume2, X, Globe, Languages } from 'lucide-react';
import { liveClient, decodeAudio, decodeAudioData, encodeAudio } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

interface VoiceAssistantProps {
  onClose: () => void;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Ready to connect');
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(5).fill(10));
  
  // Audio Context Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  
  // Playback State
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const connect = useCallback(async () => {
    try {
      setStatus('Connecting...');
      
      // Initialize Audio Contexts
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const outputNode = outputAudioContextRef.current!.createGain();
      outputNode.connect(outputAudioContextRef.current!.destination);

      // Get Microphone Stream
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const model = 'gemini-2.5-flash-native-audio-preview-09-2025';

      sessionPromiseRef.current = liveClient.connect({
        model,
        callbacks: {
          onopen: () => {
            setStatus('Listening...');
            setIsActive(true);

            // Setup Input Processing
            const inputCtx = inputAudioContextRef.current!;
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
               const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
               
               // Simple visualizer update
               const volume = inputData.reduce((acc, val) => acc + Math.abs(val), 0) / inputData.length;
               setVisualizerData(prev => {
                 const newData = [...prev.slice(1), Math.min(100, Math.max(10, volume * 500))];
                 return newData;
               });

               // Create PCM Blob
               const l = inputData.length;
               const int16 = new Int16Array(l);
               for (let i = 0; i < l; i++) {
                 int16[i] = inputData[i] * 32768;
               }
               
               const pcmData = encodeAudio(new Uint8Array(int16.buffer));
               
               sessionPromiseRef.current?.then((session) => {
                 session.sendRealtimeInput({
                   media: {
                     mimeType: 'audio/pcm;rate=16000',
                     data: pcmData
                   }
                 });
               });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            
            if (base64Audio) {
              const ctx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(
                decodeAudio(base64Audio),
                ctx,
                24000,
                1
              );
              
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              
              source.addEventListener('ended', () => {
                sourcesRef.current.delete(source);
              });
              
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => {
            setStatus('Disconnected');
            setIsActive(false);
          },
          onerror: (err) => {
            console.error(err);
            setStatus('Error occurred');
            setIsActive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: `You are AgroLens, a world-class agricultural AI assistant for India. 
          
          CRITICAL INSTRUCTION: You are MULTILINGUAL.
          1. LISTEN carefully to the user's voice and DETECT the language (e.g., Hindi, Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati, Punjabi, Malayalam, or English).
          2. ALWAYS RESPOND IN THE EXACT SAME LANGUAGE the user speaks.
          3. If the user mixes languages (e.g., Hindi + English), respond in a similar natural mix.
          
          Your Role: Help farmers with crop diseases, weather alerts, mandi market prices, and farming costs.
          Tone: Friendly, respectful, simple, and concise. Avoid complex jargon. Speak slowly and clearly.`,
        }
      });
    } catch (e) {
      console.error("Connection failed", e);
      setStatus('Failed to connect');
    }
  }, []);

  const disconnect = useCallback(() => {
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then(session => session.close());
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
    }
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
    }
    setIsActive(false);
    setStatus('Disconnected');
  }, []);

  useEffect(() => {
    connect();
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-green-100 to-white -z-10" />
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>

        <div className="flex flex-col items-center mt-4">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-300 relative ${isActive ? 'bg-green-100 ring-4 ring-green-50' : 'bg-gray-100'}`}>
             {isActive ? (
               <div className="flex items-center gap-1 h-8">
                 {visualizerData.map((h, i) => (
                   <div 
                    key={i} 
                    className="w-2 bg-green-500 rounded-full transition-all duration-75"
                    style={{ height: `${h}%` }} 
                   />
                 ))}
               </div>
             ) : (
               <MicOff className="w-10 h-10 text-gray-400" />
             )}
             {/* Language Icon Badge */}
             <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-sm border border-slate-100">
                <Languages className="w-4 h-4 text-blue-500" />
             </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-1">Agro Voice Assistant</h2>
          <p className="text-gray-500 text-center mb-6 font-medium">{status}</p>

          <div className="flex gap-4">
            {!isActive ? (
              <button 
                onClick={connect}
                className="flex items-center gap-2 bg-green-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                <Mic className="w-5 h-5" />
                Start Listening
              </button>
            ) : (
              <button 
                onClick={disconnect}
                className="flex items-center gap-2 bg-red-100 text-red-600 px-8 py-3 rounded-full font-semibold hover:bg-red-200 transition-all"
              >
                <MicOff className="w-5 h-5" />
                Stop
              </button>
            )}
          </div>
          
          <div className="mt-8 bg-slate-50 p-3 rounded-xl border border-slate-100 w-full text-center">
             <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                <Globe className="w-3 h-3" /> Supported Languages
             </div>
             <p className="text-sm text-slate-600 leading-relaxed">
               Hindi • Marathi • Tamil • Telugu • Kannada <br/> Bengali • Gujarati • Punjabi • English
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
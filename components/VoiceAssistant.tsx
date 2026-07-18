import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Mic, MicOff, X, Globe, Zap, Loader2, Volume2, MessageSquare } from 'lucide-react';
import { liveClient, decodeAudio, decodeAudioData, encodeAudio } from '../services/geminiService';
import { LiveServerMessage, Modality } from '@google/genai';

interface VoiceAssistantProps {
  onClose: () => void;
}

type AssistantStatus = 'connecting' | 'listening' | 'thinking' | 'responding' | 'error' | 'disconnected';

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState<AssistantStatus>('connecting');
  const [visualizerData, setVisualizerData] = useState<number[]>(new Array(20).fill(10));
  
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const getStatusConfig = (s: AssistantStatus) => {
    switch (s) {
      case 'connecting': return { label: 'Initializing', color: 'text-blue-500', bg: 'bg-blue-50', icon: <Loader2 className="w-3 h-3 animate-spin" /> };
      case 'listening': return { label: 'Listening', color: 'text-green-600', bg: 'bg-green-50', icon: <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> };
      case 'thinking': return { label: 'Thinking', color: 'text-purple-600', bg: 'bg-purple-50', icon: <Zap className="w-3 h-3 animate-pulse" /> };
      case 'responding': return { label: 'Responding', color: 'text-blue-600', bg: 'bg-blue-50', icon: <Volume2 className="w-3 h-3 animate-bounce" /> };
      case 'error': return { label: 'Connection Error', color: 'text-red-600', bg: 'bg-red-50', icon: <X className="w-3 h-3" /> };
      case 'disconnected': return { label: 'Session Ended', color: 'text-slate-500', bg: 'bg-slate-50', icon: <MicOff className="w-3 h-3" /> };
    }
  };

  const connect = useCallback(async () => {
    try {
      setStatus('connecting');
      
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const outputNode = outputAudioContextRef.current!.createGain();
      outputNode.connect(outputAudioContextRef.current!.destination);

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const model = 'gemini-2.5-flash-native-audio-preview-12-2025';

      sessionPromiseRef.current = liveClient.connect({
        model,
        callbacks: {
          onopen: () => {
            setStatus('listening');
            setIsActive(true);

            const inputCtx = inputAudioContextRef.current!;
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
               const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
               const volume = inputData.reduce((acc, val) => acc + Math.abs(val), 0) / inputData.length;
               
               // Create dynamic bars based on volume
               setVisualizerData(prev => {
                 const newData = [...prev.slice(1)];
                 const baseHeight = Math.min(100, Math.max(10, volume * 800));
                 // Add some "jitter" to the bars for a more organic feel
                 const height = baseHeight + (Math.random() * 15 - 7.5);
                 newData.push(Math.max(10, Math.min(100, height)));
                 return newData;
               });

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
            // Check for transcription to indicate thinking state
            if (message.serverContent?.modelTurn) {
              setStatus('responding');
            } else if (message.serverContent?.turnComplete) {
              setStatus('listening');
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio) {
              const ctx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const audioBuffer = await decodeAudioData(decodeAudio(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(outputNode);
              source.addEventListener('ended', () => { 
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) setStatus('listening');
              });
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setStatus('listening');
            }
          },
          onclose: () => {
            setStatus('disconnected');
            setIsActive(false);
          },
          onerror: (err) => {
            console.error(err);
            setStatus('error');
            setIsActive(false);
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
          },
          systemInstruction: `You are AgroLens, a dedicated agricultural expert assistant for Indian farmers. You support interaction in multiple Indian languages (vernacular). If the user speaks in a local language, respond in that same language. Your responses must be concise, practical, and immediately actionable. When discussing crop diseases, market prices, or farming techniques, focus on what the farmer needs to do next. Maintain a warm, helpful, and encouraging tone at all times. Avoid long explanations; strictly prioritize clear steps and advice.`
        }
      });
    } catch (e) {
      console.error("Connection failed", e);
      setStatus('error');
    }
  }, []);

  const disconnect = useCallback(() => {
    if (sessionPromiseRef.current) sessionPromiseRef.current.then(session => session.close());
    if (mediaStreamRef.current) mediaStreamRef.current.getTracks().forEach(track => track.stop());
    if (inputAudioContextRef.current) inputAudioContextRef.current.close();
    if (outputAudioContextRef.current) outputAudioContextRef.current.close();
    setIsActive(false);
    setStatus('disconnected');
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  const statusConfig = getStatusConfig(status);

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
        
        {/* Decorative Background Glow */}
        <div className={`absolute -top-24 -left-24 w-64 h-64 rounded-full blur-[80px] transition-all duration-1000 opacity-20 ${status === 'responding' ? 'bg-blue-500 scale-125' : status === 'listening' ? 'bg-green-500' : 'bg-slate-500'}`} />
        <div className={`absolute -bottom-24 -right-24 w-64 h-64 rounded-full blur-[80px] transition-all duration-1000 opacity-20 ${status === 'responding' ? 'bg-purple-500 scale-125' : status === 'listening' ? 'bg-emerald-500' : 'bg-slate-500'}`} />

        <button 
          onClick={onClose} 
          className="absolute top-6 right-6 p-2 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors z-10"
        >
          <X className="w-5 h-5 text-slate-600" />
        </button>

        <div className="flex flex-col items-center w-full relative z-10 mt-8">
          
          {/* Main Visualizer Orb */}
          <div className={`w-32 h-32 rounded-full flex items-center justify-center mb-10 transition-all duration-500 ${isActive ? 'bg-white shadow-[0_0_50px_-10px_rgba(34,197,94,0.3)]' : 'bg-slate-50'}`}>
             <div className="flex items-center gap-[3px] h-12 w-24 justify-center">
               {visualizerData.map((h, i) => (
                 <div 
                   key={i} 
                   className={`w-1 rounded-full transition-all duration-75 ${
                     status === 'responding' ? 'bg-blue-500' : 
                     status === 'listening' ? 'bg-green-500' : 
                     'bg-slate-300'
                   }`} 
                   style={{ 
                     height: status === 'responding' ? `${10 + Math.random() * 80}%` : `${h}%`,
                     opacity: 0.3 + (i / visualizerData.length) * 0.7 
                   }} 
                 />
               ))}
             </div>
          </div>

          <div className="text-center space-y-2 mb-10">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">AgroLens <span className="text-green-600">Live</span></h2>
            
            {/* Status Badge */}
            <div className="flex justify-center">
              <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest border transition-all duration-300 ${statusConfig?.bg} ${statusConfig?.color} ${status === 'error' ? 'border-red-100' : 'border-slate-100'}`}>
                {statusConfig?.icon}
                {statusConfig?.label}
              </div>
            </div>
          </div>

          {/* Prompt Suggestion */}
          <div className="bg-slate-50 border border-slate-100 p-6 rounded-[1.5rem] w-full text-center">
             <div className="flex items-center justify-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">
                <MessageSquare className="w-3 h-3" /> Sample Queries
             </div>
             <p className="text-sm text-slate-600 font-medium leading-relaxed italic">
               "What are the best seeds for cotton in Gujarat?"<br/>
               "How do I treat yellow spots on my rice leaves?"
             </p>
          </div>

          <div className="mt-8 flex items-center gap-3 text-slate-400">
            <Globe className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Multi-Lingual AI</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistant;
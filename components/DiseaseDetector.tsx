import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, AlertTriangle, CheckCircle, Loader2, Mic, Square, X, ChevronLeft, ChevronRight, Plus, Image as ImageIcon, Leaf, Sparkles } from 'lucide-react';
import { analyzePlantDisease, transcribeAudio } from '../services/geminiService';
import { DiseaseAnalysisResult } from '../types';

interface UploadedImage {
  id: string;
  url: string;
  file: File;
}

interface AnalysisResultState {
  status: 'pending' | 'loading' | 'success' | 'error';
  data?: DiseaseAnalysisResult;
  error?: string;
}

const AnalysisLoader: React.FC = () => {
  const [step, setStep] = useState(0);
  const steps = [
    "Analyzing image structure...",
    "Detecting leaf anomalies...",
    "Comparing with disease database...",
    "Generating treatment plan..."
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % steps.length);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-full p-10 animate-in fade-in zoom-in-95 duration-300">
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-full border-[6px] border-slate-50"></div>
        <div className="absolute top-0 left-0 w-24 h-24 rounded-full border-[6px] border-green-500 border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <Leaf className="w-10 h-10 text-green-600 fill-green-100" />
        </div>
      </div>
      
      <div className="space-y-4 text-center max-w-xs w-full">
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-1">Analyzing...</h3>
          <p className="text-slate-500 text-sm h-5 transition-all duration-300">{steps[step]}</p>
        </div>
        
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div className="h-full bg-green-500 rounded-full w-1/2 animate-[pulse_1s_cubic-bezier(0.4,0,0.6,1)_infinite]"></div>
        </div>

        <p className="text-xs text-slate-400">
            AI is processing your plant photo for diagnosis.
        </p>
      </div>
    </div>
  );
};

const DiseaseDetector: React.FC = () => {
  const [uploads, setUploads] = useState<UploadedImage[]>([]);
  const [results, setResults] = useState<Record<string, AnalysisResultState>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  
  // Audio Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup object URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      uploads.forEach(u => URL.revokeObjectURL(u.url));
    };
  }, [uploads]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file: File) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file),
        file
      }));

      setUploads(prev => {
        const updated = [...prev, ...newFiles];
        // If this is the first upload, set active index to 0
        if (prev.length === 0) setActiveIndex(0);
        return updated;
      });

      // Initialize result state for new files
      setResults(prev => {
        const newResults = { ...prev };
        newFiles.forEach(f => {
          newResults[f.id] = { status: 'pending' };
        });
        return newResults;
      });
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string, index: number) => {
    // Revoke URL
    const img = uploads.find(u => u.id === id);
    if (img) URL.revokeObjectURL(img.url);

    setUploads(prev => prev.filter(u => u.id !== id));
    setResults(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });

    // Adjust active index if necessary
    if (index === activeIndex) {
      setActiveIndex(prev => Math.max(0, prev - 1));
    } else if (index < activeIndex) {
      setActiveIndex(prev => Math.max(0, prev - 1));
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let mimeType = 'audio/webm';
      if (MediaRecorder.isTypeSupported('audio/webm')) mimeType = 'audio/webm';
      else if (MediaRecorder.isTypeSupported('audio/mp4')) mimeType = 'audio/mp4';
      else if (MediaRecorder.isTypeSupported('audio/ogg')) mimeType = 'audio/ogg';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        stream.getTracks().forEach(track => track.stop());

        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64String = reader.result as string;
          const match = base64String.match(/^data:(.*);base64,(.*)$/);
          if (match) {
            setIsTranscribing(true);
            try {
              const text = await transcribeAudio(match[2], match[1]);
              if (text) {
                 // Append text with a space if there is existing content
                 setSymptoms(prev => prev ? `${prev} ${text}` : text);
              }
            } finally {
              setIsTranscribing(false);
            }
          }
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone", err);
      alert("Microphone access denied. Please allow microphone access to use voice features.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const match = result.match(/^data:(.*);base64,(.*)$/);
        if (match) {
          resolve({ mimeType: match[1], base64: match[2] });
        } else {
          reject(new Error("Failed to parse base64"));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleAnalyzeBatch = async () => {
    const pendingUploads = uploads.filter(u => results[u.id]?.status !== 'success');
    if (pendingUploads.length === 0) return;
    
    setGlobalLoading(true);

    // Process concurrently
    const promises = pendingUploads.map(async (upload) => {
      // Set status to loading
      setResults(prev => ({ ...prev, [upload.id]: { status: 'loading' } }));
      
      try {
        const { base64, mimeType } = await fileToBase64(upload.file);
        const analysis = await analyzePlantDisease(base64, mimeType, symptoms);
        
        setResults(prev => ({
          ...prev,
          [upload.id]: { status: 'success', data: analysis }
        }));
      } catch (error) {
        console.error(`Analysis failed for ${upload.id}`, error);
        setResults(prev => ({
          ...prev,
          [upload.id]: { status: 'error', error: "Analysis failed" }
        }));
      }
    });

    await Promise.all(promises);
    setGlobalLoading(false);
  };

  const activeUpload = uploads[activeIndex];
  const activeResult = activeUpload ? results[activeUpload.id] : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header and Upload Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Camera className="w-6 h-6 text-green-600" />
            Plant Disease Scanner
          </h2>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Photos
          </button>
        </div>
        
        <input 
          ref={fileInputRef}
          type="file" 
          accept="image/*" 
          multiple
          className="hidden" 
          onChange={handleFileChange}
        />

        {uploads.length === 0 ? (
          <div 
            className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:bg-slate-50 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="flex flex-col items-center text-slate-500">
              <Upload className="w-12 h-12 mb-4 text-slate-400" />
              <p className="text-lg font-medium">Click to upload photos</p>
              <p className="text-sm mt-1 text-slate-400">Analyze multiple plants at once</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Thumbnail Strip */}
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {uploads.map((upload, idx) => {
                const status = results[upload.id]?.status;
                
                // Dynamic border logic
                let borderClass = idx === activeIndex 
                  ? 'border-green-500 ring-2 ring-green-100' 
                  : 'border-slate-200 hover:border-slate-300';
                
                // Dim/color borders for inactive but processed items
                if (idx !== activeIndex) {
                   if (status === 'success') borderClass = 'border-green-300 opacity-80';
                   if (status === 'error') borderClass = 'border-red-300 opacity-80';
                }

                return (
                  <div 
                    key={upload.id}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${borderClass}`}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <img 
                      src={upload.url} 
                      alt="" 
                      className={`w-full h-full object-cover transition-all ${status === 'loading' ? 'blur-[2px] opacity-70' : ''}`} 
                    />
                    
                    {/* Status Indicators */}
                    {status === 'loading' && (
                       <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                          <Loader2 className="w-6 h-6 text-white animate-spin drop-shadow-sm" />
                       </div>
                    )}
                    
                    {status === 'success' && (
                       <div className="absolute bottom-1 right-1 bg-green-500 rounded-full p-0.5 border-[1.5px] border-white shadow-sm">
                          <CheckCircle className="w-3 h-3 text-white" />
                       </div>
                    )}
                    
                    {status === 'error' && (
                       <div className="absolute bottom-1 right-1 bg-red-500 rounded-full p-0.5 border-[1.5px] border-white shadow-sm">
                          <AlertTriangle className="w-3 h-3 text-white" />
                       </div>
                    )}

                    <button 
                      onClick={(e) => { e.stopPropagation(); removeImage(upload.id, idx); }}
                      className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5 hover:bg-red-500 transition-colors z-10"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
              
              {/* Add Button in Strip */}
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-shrink-0 w-20 h-20 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center hover:bg-slate-50 text-slate-400 hover:text-green-600 transition-colors"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            {/* Context/Symptom Input with Voice */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 relative transition-all focus-within:ring-2 focus-within:ring-green-100 focus-within:border-green-300">
              <label className="block text-sm font-medium text-slate-700 mb-2 flex justify-between items-center">
                 <span>Context / Symptoms (Applied to all)</span>
                 {(isRecording || isTranscribing) && (
                   <span className={`text-xs font-bold animate-pulse flex items-center gap-1 ${isRecording ? 'text-red-500' : 'text-blue-500'}`}>
                     {isRecording ? (
                        <>
                          <span className="w-2 h-2 bg-red-500 rounded-full"></span> Recording...
                        </>
                     ) : (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" /> Transcribing...
                        </>
                     )}
                   </span>
                 )}
              </label>
              <div className="flex items-start gap-2">
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-300 focus:border-green-500 focus:ring-0 outline-none h-20 resize-none bg-white placeholder:text-slate-400 text-sm transition-colors"
                  placeholder="Describe symptoms or context (e.g., 'Leaves turning yellow after rain', 'Spots appeared 2 days ago')..."
                />
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isTranscribing}
                  title={isRecording ? "Stop Recording" : "Tap to Speak Symptoms"}
                  className={`flex-shrink-0 p-3 rounded-xl transition-all shadow-sm flex items-center justify-center h-20 w-16 border ${
                    isRecording 
                    ? 'bg-red-50 border-red-200 text-red-600 ring-2 ring-red-100' 
                    : isTranscribing
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-white border-slate-200 text-slate-500 hover:text-green-600 hover:border-green-200 hover:shadow-md hover:bg-green-50'
                  }`}
                >
                   <div className="flex flex-col items-center gap-1">
                      {isTranscribing ? (
                        <Loader2 className="w-6 h-6 animate-spin" />
                      ) : isRecording ? (
                        <Square className="w-6 h-6 fill-current animate-pulse" />
                      ) : (
                        <Mic className="w-6 h-6" />
                      )}
                      <span className="text-[10px] font-bold">
                        {isRecording ? 'Stop' : 'Speak'}
                      </span>
                   </div>
                </button>
              </div>
              <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                 <Sparkles className="w-3 h-3 text-yellow-500" />
                 <p>Tip: Mentioning the weather or when symptoms started helps the AI diagnosis.</p>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-end pt-2">
               <button
                  onClick={handleAnalyzeBatch}
                  disabled={globalLoading || uploads.every(u => results[u.id]?.status === 'success')}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                >
                  {globalLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-5 h-5" />
                      Analyze All Images
                    </>
                  )}
                </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Analysis View */}
      {uploads.length > 0 && activeUpload && (
        <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Image Display */}
          <div className="bg-black/5 rounded-2xl overflow-hidden relative group h-[400px] md:h-[500px] flex items-center justify-center border border-slate-200 shadow-sm">
             <img src={activeUpload.url} alt="Active" className="max-w-full max-h-full object-contain" />
             
             {/* Navigation Overlay */}
             {uploads.length > 1 && (
               <>
                 <button 
                    onClick={() => setActiveIndex(prev => Math.max(0, prev - 1))}
                    disabled={activeIndex === 0}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white disabled:opacity-30 transition-all backdrop-blur-sm"
                 >
                   <ChevronLeft className="w-6 h-6 text-slate-800" />
                 </button>
                 <button 
                    onClick={() => setActiveIndex(prev => Math.min(uploads.length - 1, prev + 1))}
                    disabled={activeIndex === uploads.length - 1}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full shadow-lg hover:bg-white disabled:opacity-30 transition-all backdrop-blur-sm"
                 >
                   <ChevronRight className="w-6 h-6 text-slate-800" />
                 </button>
               </>
             )}
             
             <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium">
                Image {activeIndex + 1} of {uploads.length}
             </div>
          </div>

          {/* Result Card */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden flex flex-col h-[500px]">
            {activeResult?.status === 'success' && activeResult.data ? (
              <div className="flex flex-col h-full">
                <div className={`p-6 border-b ${activeResult.data.diagnosis.toLowerCase().includes('healthy') ? 'bg-green-50 border-green-100' : 'bg-orange-50 border-orange-100'}`}>
                  <div className="flex items-start justify-between">
                     <div>
                       <h3 className="text-2xl font-bold text-slate-900 leading-tight">{activeResult.data.diagnosis}</h3>
                       <div className="flex items-center gap-2 mt-2">
                          <span className={`px-2 py-0.5 rounded text-sm font-medium border ${
                             activeResult.data.confidence > 0.7 
                             ? 'bg-green-100 text-green-700 border-green-200' 
                             : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                          }`}>
                            {Math.round(activeResult.data.confidence * 100)}% Confidence
                          </span>
                       </div>
                     </div>
                     {activeResult.data.diagnosis.toLowerCase().includes('healthy') ? (
                        <CheckCircle className="w-10 h-10 text-green-500 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-10 h-10 text-orange-500 shrink-0" />
                      )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                   <div>
                      <h4 className="font-semibold text-slate-700 mb-2 flex items-center gap-2">
                        <Upload className="w-4 h-4" /> Symptoms
                      </h4>
                      <ul className="list-disc pl-5 space-y-1 text-slate-600 text-sm">
                        {activeResult.data.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                   </div>

                   <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                      <h4 className="font-semibold text-blue-900 mb-2 text-sm">Treatment</h4>
                      <ul className="space-y-2 text-blue-800 text-sm">
                        {activeResult.data.treatment.map((t, i) => (
                           <li key={i} className="flex items-start gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                             {t}
                           </li>
                        ))}
                      </ul>
                   </div>
                   
                   <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                      <h4 className="font-semibold text-green-900 mb-2 text-sm">Prevention</h4>
                      <ul className="space-y-2 text-green-800 text-sm">
                        {activeResult.data.preventativeMeasures.map((t, i) => (
                           <li key={i} className="flex items-start gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-green-400 mt-1.5 shrink-0" />
                             {t}
                           </li>
                        ))}
                      </ul>
                   </div>
                </div>
              </div>
            ) : activeResult?.status === 'loading' ? (
              <AnalysisLoader />
            ) : activeResult?.status === 'error' ? (
              <div className="flex flex-col items-center justify-center h-full text-red-500 space-y-4">
                 <AlertTriangle className="w-12 h-12" />
                 <p className="font-medium">Analysis Failed</p>
                 <button 
                   onClick={handleAnalyzeBatch}
                   className="text-sm underline hover:text-red-600"
                 >
                   Try Again
                 </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4 p-8 text-center">
                 <div className="bg-slate-50 p-4 rounded-full">
                    <Camera className="w-8 h-8 text-slate-300" />
                 </div>
                 <div>
                   <p className="font-medium text-slate-600 mb-1">Ready to Analyze</p>
                   <p className="text-sm">Click "Analyze All" to process this image.</p>
                 </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseDetector;
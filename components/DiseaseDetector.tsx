
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, AlertTriangle, CheckCircle, Loader2, Mic, Square, X, ChevronLeft, ChevronRight, Plus, Image as ImageIcon, Leaf, Sparkles, History } from 'lucide-react';
import { analyzePlantDisease, transcribeAudio } from '../services/geminiService';
import { DiseaseAnalysisResult } from '../types';

interface UploadedImage {
  id: string;
  url: string;
  file?: File;
  cached?: boolean;
}

interface AnalysisResultState {
  status: 'pending' | 'loading' | 'success' | 'error';
  data?: DiseaseAnalysisResult;
  error?: string;
}

const AnalysisLoader: React.FC = () => {
  const [step, setStep] = useState(0);
  const steps = ["Analyzing structure...", "Detecting anomalies...", "Comparing database...", "Generating plan..."];
  useEffect(() => {
    const timer = setInterval(() => setStep((p) => (p + 1) % steps.length), 1500);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex flex-col items-center justify-center h-full p-10 animate-in fade-in zoom-in-95 duration-300">
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-full border-[6px] border-slate-50"></div>
        <div className="absolute top-0 left-0 w-24 h-24 rounded-full border-[6px] border-green-500 border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center"><Leaf className="w-10 h-10 text-green-600 fill-green-100" /></div>
      </div>
      <div className="space-y-4 text-center max-w-xs w-full">
        <div><h3 className="text-xl font-bold text-slate-800 mb-1">Analyzing...</h3><p className="text-slate-500 text-sm h-5">{steps[step]}</p></div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden"><div className="h-full bg-green-500 rounded-full w-1/2 animate-pulse"></div></div>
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
  
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load cached results on mount
  useEffect(() => {
    const cached = localStorage.getItem('agro_disease_cache');
    if (cached) {
      try {
        const { uploads: cUploads, results: cResults } = JSON.parse(cached);
        setUploads(cUploads);
        setResults(cResults);
      } catch (e) { console.error("Cache load failed", e); }
    }
  }, []);

  // Save to cache whenever results change
  useEffect(() => {
    if (Object.keys(results).length > 0) {
      localStorage.setItem('agro_disease_cache', JSON.stringify({ 
        uploads: uploads.map(u => ({ ...u, file: undefined, cached: true })), 
        results 
      }));
    }
  }, [results, uploads]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map((file: File) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file),
        file
      }));
      setUploads(prev => {
        const updated = [...prev, ...newFiles];
        if (prev.length === 0) setActiveIndex(0);
        return updated;
      });
      setResults(prev => {
        const newResults = { ...prev };
        newFiles.forEach(f => { newResults[f.id] = { status: 'pending' }; });
        return newResults;
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string, index: number) => {
    setUploads(prev => prev.filter(u => u.id !== id));
    setResults(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (index === activeIndex) setActiveIndex(prev => Math.max(0, prev - 1));
  };

  const handleAnalyzeBatch = async () => {
    const pendingUploads = uploads.filter(u => results[u.id]?.status !== 'success' && u.file);
    if (pendingUploads.length === 0) return;
    setGlobalLoading(true);
    const promises = pendingUploads.map(async (upload) => {
      setResults(prev => ({ ...prev, [upload.id]: { status: 'loading' } }));
      try {
        const reader = new FileReader();
        const base64Promise = new Promise<{base64: string, mimeType: string}>((resolve) => {
          reader.onload = () => {
            const res = reader.result as string;
            const match = res.match(/^data:(.*);base64,(.*)$/);
            resolve({ mimeType: match![1], base64: match![2] });
          };
          reader.readAsDataURL(upload.file!);
        });
        const { base64, mimeType } = await base64Promise;
        const analysis = await analyzePlantDisease(base64, mimeType, symptoms);
        setResults(prev => ({ ...prev, [upload.id]: { status: 'success', data: analysis } }));
      } catch (error) {
        setResults(prev => ({ ...prev, [upload.id]: { status: 'error', error: "Analysis failed" } }));
      }
    });
    await Promise.all(promises);
    setGlobalLoading(false);
  };

  const activeUpload = uploads[activeIndex];
  const activeResult = activeUpload ? results[activeUpload.id] : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Camera className="w-6 h-6 text-green-600" />
            Plant Disease Scanner
          </h2>
          <div className="flex gap-2">
            <button onClick={() => { localStorage.removeItem('agro_disease_cache'); window.location.reload(); }} className="text-xs text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1">
              <History className="w-3 h-3" /> Clear History
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium transition-colors">
              <Plus className="w-4 h-4" /> Add Photos
            </button>
          </div>
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
        {uploads.length === 0 ? (
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:bg-slate-50 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Upload className="w-12 h-12 mb-4 mx-auto text-slate-400" />
            <p className="text-lg font-medium text-slate-500">Upload photos to detect disease</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex gap-3 overflow-x-auto pb-2">
              {uploads.map((upload, idx) => (
                <div key={upload.id} className={`relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${idx === activeIndex ? 'border-green-500 ring-2 ring-green-100' : 'border-slate-200'}`} onClick={() => setActiveIndex(idx)}>
                  {upload.cached ? (
                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400"><ImageIcon className="w-8 h-8" /></div>
                  ) : (
                    <img src={upload.url} className="w-full h-full object-cover" />
                  )}
                  {results[upload.id]?.status === 'success' && <div className="absolute bottom-1 right-1 bg-green-500 rounded-full p-0.5"><CheckCircle className="w-3 h-3 text-white" /></div>}
                  <button onClick={(e) => { e.stopPropagation(); removeImage(upload.id, idx); }} className="absolute top-0.5 right-0.5 bg-black/50 text-white rounded-full p-0.5 hover:bg-red-500 transition-colors"><X className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
            <textarea value={symptoms} onChange={(e) => setSymptoms(e.target.value)} className="w-full p-3 rounded-lg border border-slate-300 h-20 resize-none text-sm" placeholder="Optional: Describe symptoms (e.g., spots started after rain)..." />
            <div className="flex justify-end pt-2">
               <button onClick={handleAnalyzeBatch} disabled={globalLoading || !navigator.onLine} className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 disabled:opacity-50 flex items-center gap-2">
                  {globalLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                  {navigator.onLine ? 'Analyze Images' : 'Offline: Analysis Unavailable'}
                </button>
            </div>
          </div>
        )}
      </div>
      {activeUpload && results[activeUpload.id]?.status === 'success' && (
        <div className="grid md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4">
          <div className="bg-slate-200 rounded-2xl overflow-hidden h-[400px] flex items-center justify-center">
            {activeUpload.cached ? <div className="text-slate-400 text-center p-8"><ImageIcon className="w-16 h-16 mx-auto mb-2" /><p className="text-sm font-bold uppercase">Image Data Expired</p><p className="text-xs">Diagnosis details are saved, but the image preview is cleared to save local space.</p></div> : <img src={activeUpload.url} className="max-w-full max-h-full object-contain" />}
          </div>
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden flex flex-col h-[400px]">
            <div className="p-6 border-b bg-green-50">
              <h3 className="text-2xl font-bold text-slate-900">{results[activeUpload.id].data?.diagnosis}</h3>
              <p className="text-xs font-bold text-green-700 uppercase mt-1 tracking-wider">Verified Offline Cached Diagnosis</p>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
               <div><h4 className="font-semibold text-slate-700 mb-2">Symptoms</h4><ul className="list-disc pl-5 space-y-1 text-slate-600 text-sm">{results[activeUpload.id].data?.symptoms.map((s, i) => <li key={i}>{s}</li>)}</ul></div>
               <div className="bg-blue-50 p-4 rounded-xl border border-blue-100"><h4 className="font-semibold text-blue-900 mb-2 text-sm">Treatment</h4><ul className="space-y-2 text-blue-800 text-sm">{results[activeUpload.id].data?.treatment.map((t, i) => (<li key={i} className="flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />{t}</li>))}</ul></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseaseDetector;

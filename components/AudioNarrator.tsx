import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Loader2, Sparkles } from 'lucide-react';
import { speechEngine } from '../services/speechService';
import { useLanguage } from '../contexts/LanguageContext';

interface AudioNarratorProps {
  text: string;
  label?: string;
  className?: string;
  compact?: boolean;
}

const AudioNarrator: React.FC<AudioNarratorProps> = ({
  text,
  label = 'Listen',
  className = '',
  compact = false
}) => {
  const { language } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      // Clean up speech when unmounted
      if (isPlaying) {
        speechEngine.stop();
      }
    };
  }, [isPlaying]);

  const handleToggle = () => {
    if (isPlaying) {
      speechEngine.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speechEngine.speak(text, {
        language,
        onStart: () => setIsPlaying(true),
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false)
      });
    }
  };

  if (!text || !speechEngine.isSupported()) return null;

  if (compact) {
    return (
      <button
        onClick={handleToggle}
        aria-label={isPlaying ? 'Stop Audio' : 'Listen with Audio'}
        title={isPlaying ? 'Stop voice reading' : 'Listen with Multilingual Audio'}
        className={`p-2 rounded-xl border transition-all flex items-center justify-center gap-1.5 ${
          isPlaying
            ? 'bg-green-600 text-white border-green-600 shadow-md animate-pulse'
            : 'bg-white/80 hover:bg-white text-slate-700 border-slate-200 hover:border-slate-300'
        } ${className}`}
      >
        {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-green-600" />}
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-2 ${
        isPlaying
          ? 'bg-green-600 text-white border-green-600 shadow-md'
          : 'bg-white hover:bg-green-50/50 text-slate-700 border-slate-200 hover:border-green-200'
      } ${className}`}
    >
      {isPlaying ? (
        <>
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <VolumeX className="w-3.5 h-3.5" />
          <span>Stop Audio</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-green-600" />
          <span>{label}</span>
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
            {language}
          </span>
        </>
      )}
    </button>
  );
};

export default AudioNarrator;

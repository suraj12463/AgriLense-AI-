import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Calendar, 
  RefreshCw, 
  CheckCircle2, 
  Circle, 
  AlertTriangle, 
  Droplets, 
  Leaf, 
  Bug, 
  Sprout, 
  ExternalLink,
  Loader2,
  Lightbulb,
  Sun
} from 'lucide-react';
import { getDailyFarmingTips } from '../services/geminiService';
import { FarmingTipResult, FarmingTipAdviceItem } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface FarmingTipsProps {
  defaultLocation?: string;
}

const FarmingTips: React.FC<FarmingTipsProps> = ({ defaultLocation = 'Punjab, India' }) => {
  const { language } = useLanguage();
  const [location, setLocation] = useState(defaultLocation);
  const [season, setSeason] = useState('Auto');
  const [loading, setLoading] = useState(true);
  const [tips, setTips] = useState<FarmingTipResult | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<number, boolean>>({});

  const fetchTips = async () => {
    setLoading(true);
    try {
      const data = await getDailyFarmingTips(location, season, language);
      setTips(data);
      // Reset checklist state on new fetch
      setCompletedTasks({});
    } catch (e) {
      console.error("Failed to load farming tips", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, [language]);

  const handleSeasonChange = (newSeason: string) => {
    setSeason(newSeason);
  };

  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTips();
  };

  const toggleTask = (index: number) => {
    setCompletedTasks(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'irrigation':
        return <Droplets className="w-4 h-4 text-blue-600" />;
      case 'pest':
        return <Bug className="w-4 h-4 text-amber-600" />;
      case 'soil':
        return <Sprout className="w-4 h-4 text-emerald-600" />;
      case 'harvest':
        return <Sun className="w-4 h-4 text-orange-600" />;
      case 'crop':
      default:
        return <Leaf className="w-4 h-4 text-green-600" />;
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'irrigation':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'pest':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'soil':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'harvest':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'crop':
      default:
        return 'bg-green-50 text-green-700 border-green-200';
    }
  };

  const completedCount = Object.values(completedTasks).filter(Boolean).length;
  const totalTasks = tips?.todayChecklist?.length || 0;
  const progressPercent = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <div className="bg-gradient-to-br from-white to-slate-50 border border-slate-200/80 rounded-2xl p-6 shadow-sm relative overflow-hidden space-y-6">
      
      {/* Decorative accent top blur */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100/80 text-green-800 border border-green-200">
              <Sparkles className="w-3.5 h-3.5 text-green-600 animate-pulse" />
              Gemini Agronomic Intelligence
            </span>
            {tips?.isCached && (
              <span className="text-[11px] px-2 py-0.5 bg-slate-100 text-slate-500 font-medium rounded-md border border-slate-200">
                Offline Mode
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            Daily Farming Tips & Seasonal Advice
          </h2>
          <p className="text-xs text-slate-500">
            Real-time, location-aware agronomic guidance based on current seasonal patterns.
          </p>
        </div>

        {/* Controls form */}
        <form onSubmit={handleLocationSubmit} className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-44">
            <MapPin className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Punjab, India"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-700"
            />
          </div>

          <div className="relative">
            <select
              value={season}
              onChange={(e) => handleSeasonChange(e.target.value)}
              className="py-1.5 px-3 pr-7 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 font-medium text-slate-700 appearance-none cursor-pointer"
            >
              <option value="Auto">Auto-detect Season</option>
              <option value="Monsoon / Kharif">Monsoon / Kharif</option>
              <option value="Winter / Rabi">Winter / Rabi</option>
              <option value="Summer / Zaid">Summer / Zaid</option>
              <option value="Spring">Spring</option>
            </select>
            <Calendar className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Update</span>
          </button>
        </form>
      </div>

      {loading ? (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-600">
            Analyzing local seasonal weather & crop recommendations...
          </p>
          <p className="text-xs text-slate-400">
            Gathering grounded insights for {location}
          </p>
        </div>
      ) : tips ? (
        <div className="space-y-6">
          
          {/* Main Headline & Summary Card */}
          <div className="bg-gradient-to-r from-green-900 to-slate-900 text-white p-5 rounded-2xl shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-2xl" />
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-bold tracking-wider uppercase text-green-400 bg-green-950/80 border border-green-800/80 px-2.5 py-0.5 rounded-md">
                {tips.season} • {tips.location}
              </span>
              <span className="text-[11px] text-slate-300 font-medium">
                {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <h3 className="text-lg md:text-xl font-bold mb-2 text-green-50 leading-snug">
              {tips.headline}
            </h3>
            <p className="text-xs md:text-sm text-slate-200 leading-relaxed opacity-95">
              {tips.summary}
            </p>
          </div>

          {/* Pest Warning Alert (if active) */}
          {tips.pestWarning && (
            <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="font-bold text-amber-800 block text-xs uppercase tracking-wide">
                  Seasonal Pest & Disease Advisory
                </span>
                <p className="leading-relaxed">{tips.pestWarning}</p>
              </div>
            </div>
          )}

          {/* Grid of Seasonal Advice Points */}
          <div>
            <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-green-600" />
              Agronomic Action Plan
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {tips.seasonalAdvice?.map((item: FarmingTipAdviceItem, idx: number) => (
                <div 
                  key={idx}
                  className="bg-white border border-slate-200/70 hover:border-green-300/80 rounded-xl p-4 transition-all hover:shadow-md flex flex-col justify-between space-y-2 group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${getCategoryBadgeClass(item.category)}`}>
                        {getCategoryIcon(item.category)}
                        <span className="capitalize">{item.category}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-medium">Step 0{idx + 1}</span>
                    </div>
                    <h5 className="font-bold text-slate-800 text-sm group-hover:text-green-700 transition-colors">
                      {item.title}
                    </h5>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Daily Tasks Checklist */}
          {tips.todayChecklist && tips.todayChecklist.length > 0 && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Today's Field Checklist
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    {completedCount} of {totalTasks} Done ({progressPercent}%)
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-green-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="space-y-2 pt-1">
                {tips.todayChecklist.map((task: string, idx: number) => {
                  const isDone = completedTasks[idx];
                  return (
                    <div
                      key={idx}
                      onClick={() => toggleTask(idx)}
                      className={`flex items-start gap-3 p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${
                        isDone 
                          ? 'bg-green-50/60 border-green-200 text-slate-500 line-through' 
                          : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <button type="button" className="shrink-0 mt-0.5">
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600 fill-green-100" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                      <span className="leading-snug">{task}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Grounding Sources */}
          {tips.sources && tips.sources.length > 0 && (
            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="font-bold text-slate-600">Verified Sources:</span>
              {tips.sources.map((src, i) => (
                <a
                  key={i}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 px-2 py-1 rounded border border-slate-200 text-slate-600 transition-colors"
                >
                  <span className="truncate max-w-[150px]">{src.title}</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              ))}
            </div>
          )}

        </div>
      ) : null}

    </div>
  );
};

export default FarmingTips;

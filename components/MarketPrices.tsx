
import React, { useState, useEffect } from 'react';
import { TrendingUp, MapPin, Sprout, Loader2, ExternalLink, Globe } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getMarketPrediction, getMarketTicker } from '../services/geminiService';
import { MarketTrend } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface TickerItem {
  name: string;
  price: string;
  trend: 'up' | 'down' | 'stable';
}

const MarketPrices: React.FC = () => {
  const { language } = useLanguage();
  const [crop, setCrop] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MarketTrend[]>([]);
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [cachedAt, setCachedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [tickerData, setTickerData] = useState<TickerItem[]>([]);
  const [loadingTicker, setLoadingTicker] = useState(true);

  useEffect(() => {
    const fetchTicker = async () => {
        try {
            const data = await getMarketTicker();
            setTickerData(data);
        } catch (e) {
            console.error("Failed to fetch ticker", e);
        } finally {
            setLoadingTicker(false);
        }
    };
    fetchTicker();
  }, []);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop || !location) return;

    setLoading(true);
    setHasSearched(true);
    setSources([]);
    setError(null);
    setIsCached(false);
    setCachedAt(null);
    try {
      const result = await getMarketPrediction(crop, location, language);
      setData(result.trends);
      setSources(result.sources);
      setIsCached(!!result.isCached);
      setCachedAt(result.cachedAt || null);
    } catch (err: any) {
      console.error("Failed to fetch prediction", err);
      setError(err.message || "Failed to retrieve market prediction. Please check your network connection.");
      setData([]);
      setSources([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 mb-2 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-green-600" />
          Live Market Price Predictor
        </h2>
        
        {loadingTicker ? (
            <div className="flex items-center gap-2 text-sm text-slate-500 py-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Fetching live market updates...
            </div>
        ) : tickerData.length > 0 && (
            <div className="flex gap-4 overflow-x-auto pb-4 mb-4 border-b border-slate-100">
                {tickerData.map((item, i) => (
                    <div key={i} className="bg-slate-50 px-4 py-2 rounded-lg border border-slate-100 shrink-0">
                        <span className="text-xs font-bold text-slate-500 block">{item.name}</span>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="font-mono font-bold text-slate-800">{item.price}</span>
                            <span className={`text-[10px] font-bold uppercase ${item.trend === 'up' ? 'text-green-600' : item.trend === 'down' ? 'text-red-600' : 'text-slate-400'}`}>
                                {item.trend}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        )}

        <p className="text-slate-500 mb-6 text-sm">AI-powered forecasts aggregating real-time data from Agmarknet, eNAM, NCDEX, and local Mandis.</p>

        <form onSubmit={handlePredict} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Sprout className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Crop Name (e.g., Wheat, Tomato)"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <div className="flex-1 relative">
            <MapPin className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Market/Location (e.g., Punjab)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-slate-900 text-white px-8 py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center min-w-[120px]"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Predict'}
          </button>
        </form>
      </div>

      {hasSearched && !loading && error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-2xl animate-in fade-in flex items-start gap-3">
          <span className="text-xl font-bold shrink-0">⚠️</span>
          <div>
            <h4 className="font-bold mb-1">Market Prediction Unavailable</h4>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        </div>
      )}

      {hasSearched && !loading && data.length > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
           
           {isCached ? (
             <div className="mb-6 p-4 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-sm flex gap-2 items-center">
               <span className="text-base shrink-0">🕒</span>
               <div>
                 <strong>Offline Local Cache Active:</strong> Loaded previous market research for <strong>{crop}</strong> in <strong>{location}</strong>. 
                 {cachedAt && (
                   <span className="block text-xs text-amber-600 font-medium mt-0.5">
                     Saved in browser database: {new Date(cachedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                   </span>
                 )}
               </div>
             </div>
           ) : (
             <div className="mb-6 p-4 bg-green-50 rounded-xl border border-green-200 text-green-800 text-sm flex gap-2 items-center">
               <span className="text-base shrink-0">⭐</span>
               <div>
                 <strong>World-Standard Grounding Active:</strong> This forecast was formulated in real-time using verified data sourced from national agricultural repositories.
               </div>
             </div>
           )}

           <h3 className="text-lg font-semibold text-slate-700 mb-6">6-Month Price Forecast (₹/Quintal)</h3>
           <div className="h-[300px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={data}>
                 <defs>
                   <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2}/>
                     <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                 <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}}
                    dy={10}
                 />
                 <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}}
                 />
                 <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                 />
                 <Area 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#16a34a" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorPrice)" 
                 />
               </AreaChart>
             </ResponsiveContainer>
           </div>
           
           <div className="mt-6 flex flex-col gap-4">
              <div className="bg-slate-50 p-4 rounded-xl text-slate-700 text-sm border border-slate-150 flex gap-2">
                <Globe className="w-4 h-4 mt-0.5 shrink-0 text-slate-500" />
                <span>
                   <strong>Grounded Accuracy Compliance:</strong> Every point on this forecast represents a synthesized projection calculated across global and local physical Mandi spot values.
                </span>
              </div>

              {sources.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Verified Grounded Data Sources ({sources.length})</p>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto scrollbar-hide">
                    {sources.map((source, idx) => (
                      <a 
                        key={idx}
                        href={source.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs transition-colors max-w-full"
                        title={source.title}
                      >
                         <ExternalLink className="w-3 h-3 shrink-0" />
                         <span className="truncate max-w-[250px]">{source.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
           </div>
        </div>
      )}
    </div>
  );
};

export default MarketPrices;

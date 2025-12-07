import React, { useState } from 'react';
import { TrendingUp, MapPin, Sprout, Loader2, ExternalLink, Globe } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getMarketPrediction } from '../services/geminiService';
import { MarketTrend } from '../types';

const MarketPrices: React.FC = () => {
  const [crop, setCrop] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MarketTrend[]>([]);
  const [sources, setSources] = useState<{title: string, uri: string}[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop || !location) return;

    setLoading(true);
    setHasSearched(true);
    setSources([]);
    try {
      const result = await getMarketPrediction(crop, location);
      setData(result.trends);
      setSources(result.sources);
    } catch (error) {
      console.error("Failed to fetch prediction", error);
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
        <p className="text-slate-500 mb-6 text-sm">AI-powered forecasts using real-time mandi data.</p>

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

      {hasSearched && !loading && data.length > 0 && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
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
              <div className="bg-green-50 p-4 rounded-xl text-green-800 text-sm border border-green-100 flex gap-2">
                <Globe className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                   <strong>High Accuracy Mode:</strong> This forecast is grounded in real-time market data sourced from agricultural reports and mandi prices.
                </span>
              </div>

              {sources.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Verified Data Sources ({sources.length})</p>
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


import React, { useState, useEffect } from 'react';
import { Cloud, Sun, Droplets, ArrowRight, TrendingUp, Activity, Leaf, Calculator, MapPin, Calendar, Sparkles, ArrowUpRight, ArrowDownRight, Loader2, Compass } from 'lucide-react';
import WeatherForecast from './WeatherForecast';
import WeatherNotification from './WeatherNotification';
import WeatherTrendChart from './WeatherTrendChart';
import { AppView } from '../types';
import { getCurrentWeather, getMarketTicker } from '../services/geminiService';

interface DashboardProps {
  onNavigate: (view: AppView) => void;
}

interface MarketTickerItem {
  name: string;
  price: string;
  trend: 'up' | 'down' | 'stable';
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [marketTicker, setMarketTicker] = useState<MarketTickerItem[]>([]);
  const [loadingTicker, setLoadingTicker] = useState(true);

  useEffect(() => {
    // Ticker Fetch
    const fetchTicker = async () => {
      try {
        const data = await getMarketTicker();
        if (data && Array.isArray(data) && data.length > 0) {
          setMarketTicker(data);
        } else {
          // Fallback if AI fails
          setMarketTicker([
            { name: 'Wheat', price: '₹2,125/Qtl', trend: 'up' },
            { name: 'Rice', price: '₹1,950/Qtl', trend: 'up' },
            { name: 'Cotton', price: '₹6,200/Qtl', trend: 'down' },
            { name: 'Maize', price: '₹2,050/Qtl', trend: 'stable' },
            { name: 'Soybean', price: '₹4,800/Qtl', trend: 'up' }
          ]);
        }
      } catch (e) {
        console.error("Ticker Error", e);
      } finally {
        setLoadingTicker(false);
      }
    };
    fetchTicker();

  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <WeatherNotification />
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <div className="flex items-center gap-2 text-slate-500 text-sm mb-1">
            <Calendar className="w-4 h-4" />
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <h1 className="text-3xl font-bold">Good Day, <span className="text-green-600">Farmer</span></h1>
        </div>
        <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg min-w-[240px]">
          <WeatherForecast />
        </div>
      </div>

      <div className="bg-white border rounded-xl p-4 overflow-hidden relative min-h-[60px] flex items-center">
        {loadingTicker ? (
           <div className="w-full flex items-center justify-center gap-2 text-slate-400">
             <Loader2 className="w-4 h-4 animate-spin" /> Fetching live market prices...
           </div>
        ) : (
          <div className="flex gap-8 animate-[scroll_20s_linear_infinite] w-max">
             {[...marketTicker, ...marketTicker].map((item, idx) => (
               <div key={idx} className="flex items-center gap-2 whitespace-nowrap">
                  <span className="font-bold text-slate-800">{item.name}</span>
                  <span className="text-slate-500 text-sm">{item.price}</span>
                  {item.trend === 'up' && <ArrowUpRight className="text-green-500 w-4 h-4" />}
                  {item.trend === 'down' && <ArrowDownRight className="text-red-500 w-4 h-4" />}
                  {item.trend === 'stable' && <span className="text-slate-400 text-xs font-medium">▬</span>}
               </div>
             ))}
          </div>
        )}
      </div>

      <WeatherTrendChart />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { id: AppView.DISEASE_DETECTION, label: 'Disease Scanner', icon: Leaf, color: 'green' },
          { id: AppView.SOIL_ANALYSIS, label: 'Soil Health', icon: Compass, color: 'emerald' },
          { id: AppView.YIELD_FORECAST, label: 'Yield & Plan', icon: Activity, color: 'blue' },
          { id: AppView.MARKET_PRICES, label: 'Market Prices', icon: TrendingUp, color: 'purple' },
          { id: AppView.COST_CALCULATOR, label: 'Cost Estimation', icon: Calculator, color: 'orange' }
        ].map(card => (
          <button key={card.label} onClick={() => onNavigate(card.id)} className="bg-white p-6 rounded-2xl shadow-sm border hover:shadow-md transition-all text-left group">
            <div className={`bg-${card.color}-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-${card.color}-600 group-hover:bg-${card.color}-600 group-hover:text-white transition-colors`}>
              <card.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base leading-snug">{card.label}</h3>
            <div className={`flex items-center text-${card.color}-600 text-sm font-bold mt-2`}>Start <ArrowRight className="w-4 h-4 ml-1" /></div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

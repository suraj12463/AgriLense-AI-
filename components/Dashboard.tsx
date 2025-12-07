import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Sun, 
  Droplets, 
  Wind, 
  ArrowRight, 
  TrendingUp, 
  Activity, 
  Leaf, 
  Calculator, 
  MapPin, 
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { AppView } from '../types';
import { getCurrentWeather } from '../services/geminiService';

interface DashboardProps {
  onNavigate: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [weather, setWeather] = useState<any>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);
  const [greeting, setGreeting] = useState('Good Morning');

  // Daily farming tips
  const tips = [
    "Rotate crops annually to maintain soil nitrogen levels.",
    "Water plants early in the morning to reduce evaporation loss.",
    "Check for pests under leaves every 3 days.",
    "Use organic mulch to suppress weeds and retain moisture.",
    "Test your soil pH before planting a new season."
  ];
  const [dailyTip] = useState(tips[Math.floor(Math.random() * tips.length)]);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    // Fetch basic weather for dashboard
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const result = await getCurrentWeather(`${latitude}, ${longitude}`);
            
            // Simple parse for dashboard view
            const text = result.text || "";
            const tempMatch = text.match(/Temperature:\s*([\d\.]+)/i);
            const condMatch = text.match(/Condition:\s*(.+)/i);
            const locMatch = text.match(/Location:\s*(.+)/i);

            setWeather({
              temp: tempMatch ? tempMatch[1] : '--',
              condition: condMatch ? condMatch[1].trim() : 'Unknown',
              location: locMatch ? locMatch[1].trim() : 'Local Farm',
            });
          } catch (e) {
            console.error(e);
          } finally {
            setLoadingWeather(false);
          }
        },
        () => setLoadingWeather(false)
      );
    } else {
      setLoadingWeather(false);
    }
  }, []);

  const marketTicker = [
    { name: 'Wheat', price: '2,125', trend: 'up' },
    { name: 'Rice', price: '1,950', trend: 'up' },
    { name: 'Cotton', price: '6,200', trend: 'down' },
    { name: 'Maize', price: '2,050', trend: 'stable' },
    { name: 'Soybean', price: '4,800', trend: 'up' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-1">
            <Calendar className="w-4 h-4" />
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 tracking-tight">
            {greeting}, <span className="text-green-600">Farmer</span>
          </h1>
          <p className="text-slate-500 mt-2 max-w-lg">
            Here's what's happening on your farm today. You have <span className="font-bold text-slate-700">2 pending tasks</span> in your irrigation plan.
          </p>
        </div>

        {/* Mini Weather Widget */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-2xl shadow-lg w-full md:w-auto min-w-[240px] relative overflow-hidden group hover:scale-[1.02] transition-transform">
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8" />
          {loadingWeather ? (
            <div className="animate-pulse flex flex-col gap-2">
              <div className="h-6 w-24 bg-white/20 rounded" />
              <div className="h-8 w-16 bg-white/20 rounded" />
            </div>
          ) : (
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-blue-100 text-xs font-semibold uppercase tracking-wider mb-2">
                <MapPin className="w-3 h-3" />
                {weather?.location || "Location"}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-3xl font-bold">{weather?.temp || "--"}°</span>
                  <p className="text-sm opacity-90">{weather?.condition || "Sunny"}</p>
                </div>
                {weather?.condition?.toLowerCase().includes('rain') ? (
                  <Droplets className="w-10 h-10 text-blue-200" />
                ) : weather?.condition?.toLowerCase().includes('cloud') ? (
                   <Cloud className="w-10 h-10 text-blue-200" />
                ) : (
                   <Sun className="w-10 h-10 text-yellow-300 animate-spin-slow" />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Market Ticker */}
      <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10" />
        <div className="flex items-center gap-8 animate-[scroll_20s_linear_infinite] w-max">
           <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-4">Live Mandi Trends:</span>
           {[...marketTicker, ...marketTicker].map((item, idx) => (
             <div key={idx} className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">{item.name}</span>
                <span className="text-slate-500">₹{item.price}</span>
                {item.trend === 'up' && <ArrowUpRight className="w-4 h-4 text-green-500" />}
                {item.trend === 'down' && <ArrowDownRight className="w-4 h-4 text-red-500" />}
                {item.trend === 'stable' && <span className="w-4 h-1 bg-slate-300 rounded-full" />}
             </div>
           ))}
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Scanner Card */}
        <button 
          onClick={() => onNavigate(AppView.DISEASE_DETECTION)}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-green-200 transition-all text-left group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-green-50 rounded-full -mr-8 -mt-8 group-hover:scale-110 transition-transform" />
          <div className="relative z-10">
            <div className="bg-green-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
              <Leaf className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Disease Scanner</h3>
            <p className="text-sm text-slate-500 mb-4">Detect plant issues instantly.</p>
            <div className="flex items-center text-green-600 text-sm font-semibold">
              Scan Now <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* Yield Card */}
        <button 
          onClick={() => onNavigate(AppView.YIELD_FORECAST)}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition-all text-left group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-8 -mt-8 group-hover:scale-110 transition-transform" />
          <div className="relative z-10">
            <div className="bg-blue-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Yield Forecast</h3>
            <p className="text-sm text-slate-500 mb-4">Plan irrigation & harvest.</p>
            <div className="flex items-center text-blue-600 text-sm font-semibold">
              Check Forecast <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* Market Card */}
        <button 
          onClick={() => onNavigate(AppView.MARKET_PRICES)}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-purple-200 transition-all text-left group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50 rounded-full -mr-8 -mt-8 group-hover:scale-110 transition-transform" />
          <div className="relative z-10">
            <div className="bg-purple-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Market Prices</h3>
            <p className="text-sm text-slate-500 mb-4">Live mandi price trends.</p>
            <div className="flex items-center text-purple-600 text-sm font-semibold">
              View Trends <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* Costs Card */}
        <button 
          onClick={() => onNavigate(AppView.COST_CALCULATOR)}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-orange-200 transition-all text-left group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-full -mr-8 -mt-8 group-hover:scale-110 transition-transform" />
          <div className="relative z-10">
            <div className="bg-orange-100 w-12 h-12 rounded-xl flex items-center justify-center mb-4 text-orange-600 group-hover:bg-orange-600 group-hover:text-white transition-colors">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-800 text-lg mb-1">Cost Calculator</h3>
            <p className="text-sm text-slate-500 mb-4">Estimate farming expenses.</p>
            <div className="flex items-center text-orange-600 text-sm font-semibold">
              Calculate Now <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>
      </div>

      {/* AI Insight / Tip */}
      <div className="bg-slate-900 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
             <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
               <Sparkles className="w-6 h-6 text-yellow-400" />
             </div>
             <div>
               <h4 className="text-white font-bold text-lg">Daily Farming Insight</h4>
               <p className="text-slate-300 mt-1 max-w-xl text-sm leading-relaxed">
                 "{dailyTip}"
               </p>
             </div>
          </div>
          <button 
            onClick={() => onNavigate(AppView.VOICE_ASSISTANT)}
            className="bg-white text-slate-900 px-6 py-2 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            Ask AI Assistant
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
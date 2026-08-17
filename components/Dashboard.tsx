
import React, { useState, useEffect } from 'react';
import { 
  Cloud, 
  Sun, 
  Droplets, 
  ArrowRight, 
  TrendingUp, 
  Activity, 
  Leaf, 
  Calculator, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  Loader2, 
  Compass, 
  Radio, 
  FileText,
  Plane,
  Sprout,
  Building2,
  ShieldAlert,
  Users,
  Stethoscope
} from 'lucide-react';
import WeatherForecast from './WeatherForecast';
import WeatherNotification from './WeatherNotification';
import WeatherTrendChart from './WeatherTrendChart';
import FarmingTips from './FarmingTips';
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

      <FarmingTips />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[
          { id: AppView.EXPERT_CONSULTATION, label: 'Verified Expert Desk', desc: 'ICAR / SAU High-Stakes Prescriptions', icon: Stethoscope, color: 'indigo' },
          { id: AppView.COMMUNITY_HUB, label: 'Krishi Community & Tool Share', desc: 'Equipment Rental & WhatsApp Alerts', icon: Users, color: 'emerald' },
          { id: AppView.GIS_MAPPER, label: 'Live Field GIS Map', desc: 'Satellite Zonation & Drone Flight HUD', icon: Plane, color: 'indigo' },
          { id: AppView.GROWTH_SIMULATOR, label: 'Crop Growth & GDD', desc: 'Phenology Stages & Degree Days', icon: Sprout, color: 'emerald' },
          { id: AppView.GOV_SCHEMES, label: 'Gov Subsidies & Schemes', desc: 'PM-Kisan & Solar Pump Grants', icon: Building2, color: 'amber' },
          { id: AppView.AGRO_RADAR, label: 'Pest & Spore Radar', desc: '15km Early Warning Vector Sweep', icon: ShieldAlert, color: 'rose' },
          { id: AppView.DISEASE_DETECTION, label: 'Disease Scanner', desc: 'AI Vision & Offline Pathology', icon: Leaf, color: 'green' },
          { id: AppView.SOIL_ANALYSIS, label: 'Soil Health & NPK', desc: 'NPK Dosage & Lab Scanner', icon: Compass, color: 'teal' },
          { id: AppView.IOT_DRONE, label: 'IoT & Drone Telemetry', desc: 'Modbus RS485 & Valve Actuation', icon: Radio, color: 'cyan' },
          { id: AppView.YIELD_FORECAST, label: 'Yield & Plan', desc: 'Harvest & Irrigation Forecast', icon: Activity, color: 'blue' },
          { id: AppView.MARKET_PRICES, label: 'Market Prices', desc: 'Mandi Rates & 6M Outlook', icon: TrendingUp, color: 'purple' },
          { id: AppView.COST_CALCULATOR, label: 'Cost Estimation', desc: 'Input Matrix & Budget Pie', icon: Calculator, color: 'orange' },
          { id: AppView.REPORT, label: 'Project Report & Dossier', desc: 'Printable Farm Health Dossier', icon: FileText, color: 'slate' }
        ].map(card => (
          <button key={card.label} onClick={() => onNavigate(card.id)} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 hover:border-slate-300 hover:shadow-md transition-all text-left group flex flex-col justify-between">
            <div>
              <div className="bg-slate-100 w-11 h-11 rounded-xl flex items-center justify-center mb-3 text-slate-700 group-hover:bg-green-600 group-hover:text-white transition-colors">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-800 leading-snug">{card.label}</h3>
              <p className="text-[11px] text-slate-500 mt-1">{card.desc}</p>
            </div>
            <div className="flex items-center text-green-700 text-xs font-bold mt-3 pt-2 border-t border-slate-100">
              <span>Open Tool</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;

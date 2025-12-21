
import React, { useState, useEffect } from 'react';
import { 
  Leaf, 
  Activity, 
  TrendingUp, 
  Calculator, 
  Mic,
  LayoutDashboard,
  HelpCircle,
  WifiOff,
  CloudOff
} from 'lucide-react';
import DiseaseDetector from './components/DiseaseDetector';
import YieldForecaster from './components/YieldForecaster';
import MarketPrices from './components/MarketPrices';
import CostCalculator from './components/CostCalculator';
import VoiceAssistant from './components/VoiceAssistant';
import HelpSection from './components/HelpSection';
import Dashboard from './components/Dashboard';
import { AppView } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const renderContent = () => {
    switch (activeView) {
      case AppView.DASHBOARD:
        return <Dashboard onNavigate={setActiveView} />;
      case AppView.DISEASE_DETECTION:
        return <DiseaseDetector />;
      case AppView.YIELD_FORECAST:
        return <YieldForecaster />;
      case AppView.MARKET_PRICES:
        return <MarketPrices />;
      case AppView.COST_CALCULATOR:
        return <CostCalculator />;
      case AppView.HELP:
        return <HelpSection />;
      default:
        return <Dashboard onNavigate={setActiveView} />;
    }
  };

  const navItems = [
    { id: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: AppView.DISEASE_DETECTION, label: 'Disease Scanner', icon: Leaf },
    { id: AppView.YIELD_FORECAST, label: 'Yield & Plan', icon: Activity },
    { id: AppView.MARKET_PRICES, label: 'Market Prices', icon: TrendingUp },
    { id: AppView.COST_CALCULATOR, label: 'Costs', icon: Calculator },
    { id: AppView.HELP, label: 'Help & Guide', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      
      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-0 left-0 w-full bg-amber-500 text-white py-1 px-4 text-center text-xs font-bold z-[100] flex items-center justify-center gap-2 shadow-md animate-in slide-in-from-top duration-300">
          <WifiOff className="w-3 h-3" />
          Offline Mode: Accessing Cached Content
        </div>
      )}

      {/* Sidebar Navigation (Desktop) */}
      <aside className={`hidden md:flex flex-col w-72 bg-white border-r border-slate-200 fixed h-full z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-all ${!isOnline ? 'pt-6' : ''}`}>
        <div className="p-8 flex items-center gap-3">
          <div className="bg-gradient-to-br from-green-500 to-green-700 p-2.5 rounded-xl shadow-lg shadow-green-200">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <div>
            <span className="text-xl font-bold text-slate-800 tracking-tight block leading-none">AgroLens</span>
            <span className="text-xs font-semibold text-green-600 tracking-widest uppercase">AI Platform</span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Menu</p>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 font-medium group relative overflow-hidden ${
                activeView === item.id 
                  ? 'bg-green-50 text-green-700 shadow-sm' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {activeView === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full" />
              )}
              <item.icon className={`w-5 h-5 transition-colors ${activeView === item.id ? 'text-green-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div 
            className={`bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white relative overflow-hidden shadow-lg group transition-all ${!isOnline ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`} 
            onClick={() => isOnline && setIsVoiceActive(true)}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-500" />
            <h4 className="font-bold mb-1 relative z-10">Voice Assistant</h4>
            <p className="text-xs text-slate-300 mb-3 opacity-90 relative z-10 leading-relaxed">
              {isOnline ? 'Speak in your local language for instant advice.' : 'Voice requires internet connection.'}
            </p>
            <button 
              disabled={!isOnline}
              className="w-full bg-white/10 hover:bg-white/20 transition-colors py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs font-bold backdrop-blur-sm border border-white/10"
            >
              <Mic className="w-3.5 h-3.5" /> {isOnline ? 'Activate' : 'Unavailable'}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className={`md:hidden bg-white/80 backdrop-blur-md px-4 py-3 flex items-center justify-between sticky top-0 z-30 border-b border-slate-100 transition-all ${!isOnline ? 'mt-6' : ''}`}>
        <div className="flex items-center gap-2">
           <div className="bg-gradient-to-br from-green-500 to-green-700 p-2 rounded-lg">
            <LayoutDashboard className="text-white w-5 h-5" />
          </div>
          <span className="font-bold text-slate-800 text-lg">AgroLens</span>
        </div>
        <button 
          onClick={() => isOnline && setIsVoiceActive(true)}
          disabled={!isOnline}
          className={`p-2.5 rounded-full text-white shadow-lg transition-colors ${isOnline ? 'bg-slate-900 hover:bg-slate-800' : 'bg-slate-400'}`}
        >
          <Mic className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 p-4 md:p-10 overflow-y-auto min-h-[calc(100vh-80px)] md:min-h-screen pb-24 md:pb-10 bg-slate-50/50">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 z-30 px-2 py-2 flex justify-between items-center safe-area-pb shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        {navItems.slice(0, 5).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`flex flex-col items-center p-2 rounded-xl transition-all duration-200 flex-1 ${
              activeView === item.id ? 'text-green-600 bg-green-50' : 'text-slate-400 hover:bg-slate-50'
            }`}
          >
            <item.icon className={`w-6 h-6 mb-1 ${activeView === item.id ? 'fill-current' : ''}`} />
            <span className="text-[10px] font-bold text-center leading-tight">
               {item.label === 'Dashboard' ? 'Home' : item.label === 'Disease Scanner' ? 'Scan' : item.label.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>

      {/* Voice Assistant Overlay */}
      {isVoiceActive && <VoiceAssistant onClose={() => setIsVoiceActive(false)} />}
    </div>
  );
};

export default App;

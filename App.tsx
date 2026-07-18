import React, { useState, useEffect, Suspense, lazy } from 'react';
import { 
  Leaf, 
  Activity, 
  TrendingUp, 
  Calculator, 
  Mic,
  LayoutDashboard,
  HelpCircle,
  WifiOff,
  Loader2,
  Globe,
  Compass
} from 'lucide-react';
import { AppView } from './types';
import ErrorBoundary from './components/ErrorBoundary';
import { useLanguage, Language } from './contexts/LanguageContext';

// Lazy load components for better performance
const Dashboard = lazy(() => import('./components/Dashboard'));
const DiseaseDetector = lazy(() => import('./components/DiseaseDetector'));
const YieldForecaster = lazy(() => import('./components/YieldForecaster'));
const MarketPrices = lazy(() => import('./components/MarketPrices'));
const CostCalculator = lazy(() => import('./components/CostCalculator'));
const VoiceAssistant = lazy(() => import('./components/VoiceAssistant'));
const HelpSection = lazy(() => import('./components/HelpSection'));
const SoilAnalysis = lazy(() => import('./components/SoilAnalysis'));

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { language, setLanguage, t } = useLanguage();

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
    return (
      <ErrorBoundary>
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center min-h-[400px] animate-in fade-in">
            <Loader2 className="w-10 h-10 text-green-500 animate-spin mb-4" />
            <p className="text-slate-500 font-medium">Loading module...</p>
          </div>
        }>
          {(() => {
            switch (activeView) {
              case AppView.DASHBOARD:
                return <Dashboard onNavigate={setActiveView} />;
              case AppView.DISEASE_DETECTION:
                return <DiseaseDetector />;
              case AppView.SOIL_ANALYSIS:
                return <SoilAnalysis />;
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
          })()}
        </Suspense>
      </ErrorBoundary>
    );
  };

  const navItems = [
    { id: AppView.DASHBOARD, label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: AppView.DISEASE_DETECTION, label: t('nav.scan'), icon: Leaf },
    { id: AppView.SOIL_ANALYSIS, label: t('nav.soil'), icon: Compass },
    { id: AppView.YIELD_FORECAST, label: t('nav.yield'), icon: Activity },
    { id: AppView.MARKET_PRICES, label: t('nav.market'), icon: TrendingUp },
    { id: AppView.COST_CALCULATOR, label: t('nav.costs'), icon: Calculator },
    { id: AppView.HELP, label: t('nav.help'), icon: HelpCircle }
  ];

  const LanguageSelector = () => (
    <div className="relative group flex items-center">
      <div className="flex items-center gap-1 text-slate-500 hover:text-green-600 bg-slate-100 hover:bg-green-50 px-3 py-1.5 rounded-lg cursor-pointer transition-colors text-xs font-bold">
        <Globe className="w-4 h-4" />
        <span className="uppercase">{language}</span>
      </div>
      <div className="absolute top-full right-0 mt-2 w-32 bg-white rounded-xl shadow-xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 overflow-hidden">
        {(['en', 'hi', 'mr', 'te', 'kn'] as Language[]).map((lang) => (
          <button
            key={lang}
            onClick={() => setLanguage(lang)}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${language === lang ? 'text-green-600 font-bold bg-green-50/50' : 'text-slate-600'}`}
          >
            {lang === 'en' ? 'English' : lang === 'hi' ? 'हिंदी' : lang === 'mr' ? 'मराठी' : lang === 'te' ? 'తెలుగు' : 'ಕನ್ನಡ'}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      
      {/* Offline Banner */}
      {!isOnline && (
        <div className="fixed top-0 left-0 w-full bg-amber-500 text-white py-1 px-4 text-center text-xs font-bold z-[100] flex items-center justify-center gap-2 shadow-md animate-in slide-in-from-top duration-300">
          <WifiOff className="w-3 h-3" />
          {t('offline.banner')}
        </div>
      )}

      {/* Sidebar Navigation (Desktop) */}
      <aside className={`hidden md:flex flex-col w-72 bg-white border-r border-slate-200 fixed h-full z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-all ${!isOnline ? 'pt-6' : ''}`}>
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-green-500 to-green-700 p-2.5 rounded-xl shadow-lg shadow-green-200">
              <LayoutDashboard className="text-white w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold text-slate-800 tracking-tight block leading-none">{t('app.name')}</span>
              <span className="text-xs font-semibold text-green-600 tracking-widest uppercase">{t('app.subtitle')}</span>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <div className="px-4 flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('menu')}</p>
            <LanguageSelector />
          </div>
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
            <h4 className="font-bold mb-1 relative z-10">{t('voice.title')}</h4>
            <p className="text-xs text-slate-300 mb-3 opacity-90 relative z-10 leading-relaxed">
              {isOnline ? t('voice.desc') : t('voice.unavailable')}
            </p>
            <button 
              disabled={!isOnline}
              className="w-full bg-white/10 hover:bg-white/20 transition-colors py-2.5 rounded-xl flex items-center justify-center gap-2 text-xs font-bold backdrop-blur-sm border border-white/10"
            >
              <Mic className="w-3.5 h-3.5" /> {isOnline ? t('voice.activate') : t('voice.unavailable')}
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
          <span className="font-bold text-slate-800 text-lg">{t('app.name')}</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <button 
            onClick={() => isOnline && setIsVoiceActive(true)}
            disabled={!isOnline}
            className={`p-2.5 rounded-full text-white shadow-lg transition-colors ${isOnline ? 'bg-slate-900 hover:bg-slate-800' : 'bg-slate-400'}`}
          >
            <Mic className="w-5 h-5" />
          </button>
        </div>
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
               {item.label === 'Dashboard' ? 'Home' : item.label === 'Disease Scanner' ? 'Scan' : item.label === 'Soil Analysis' ? 'Soil' : item.label.split(' ')[0]}
            </span>
          </button>
        ))}
      </div>

      {/* Voice Assistant Overlay */}
      {isVoiceActive && (
        <Suspense fallback={null}>
          <VoiceAssistant onClose={() => setIsVoiceActive(false)} />
        </Suspense>
      )}
    </div>
  );
};

export default App;
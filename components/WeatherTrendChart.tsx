import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  Line 
} from 'recharts';
import { motion } from 'motion/react';
import { Sun, Cloud, Droplets, CloudRain, CloudLightning, CloudSun, Sparkles, MapPin, Loader2 } from 'lucide-react';
import { get7DayWeatherForecast, ForecastDay } from '../services/geminiService';
import { useLanguage, Language } from '../contexts/LanguageContext';

const localTranslations: Record<Language, Record<string, string>> = {
  en: {
    'weather.trend_title': '7-Day Climate Forecast',
    'weather.trend_subtitle': 'Real-time temperature fluctuations & humidity shifts for smart crop management.',
    'weather.combined': 'All Metrics',
    'weather.temp': 'Temperature (°C)',
    'weather.humidity': 'Humidity (%)',
    'weather.loading': 'Fetching location and forecast insights...',
    'weather.days': 'Days',
    'weather.condition': 'Condition'
  },
  hi: {
    'weather.trend_title': '7-दिवसीय मौसम का पूर्वानुमान',
    'weather.trend_subtitle': 'स्मार्ट फसल प्रबंधन के लिए वास्तविक समय में तापमान और आर्द्रता का उतार-चढ़ाव।',
    'weather.combined': 'सभी मेट्रिक्स',
    'weather.temp': 'तापमान (°C)',
    'weather.humidity': 'आर्द्रता (%)',
    'weather.loading': 'स्थान और पूर्वानुमान विवरण प्राप्त किया जा रहा है...',
    'weather.days': 'दिन',
    'weather.condition': 'स्थिति'
  },
  mr: {
    'weather.trend_title': '7-दिवसीय हवामान अंदाज',
    'weather.trend_subtitle': 'स्मार्ट पीक नियोजनासाठी रिअल-टाइम तापमान आणि आर्द्रता बदल.',
    'weather.combined': 'सर्व मेट्रिक्स',
    'weather.temp': 'तापमान (°C)',
    'weather.humidity': 'आर्द्रता (%)',
    'weather.loading': 'स्थान आणि हवामान अंदाज मिळवत आहे...',
    'weather.days': 'दिवस',
    'weather.condition': 'अवस्था'
  },
  te: {
    'weather.trend_title': '7-రోజుల వాతావరణ అంచనా',
    'weather.trend_subtitle': 'స్మార్ట్ పంట నిర్వహణ కోసం ఉష్ణోగ్రత మరియు తేమ మార్పుల గుర్తింపు.',
    'weather.combined': 'అన్ని కొలతలు',
    'weather.temp': 'ఉష్ణోగ్రత (°C)',
    'weather.humidity': 'తేమ (%)',
    'weather.loading': 'స్థానం మరియు వాతావరణ అంచనాలను సేకరిస్తోంది...',
    'weather.days': 'రోజులు',
    'weather.condition': 'వాతావరణం'
  },
  kn: {
    'weather.trend_title': '7 ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
    'weather.trend_subtitle': 'ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ನಿರ್ವಹಣೆಗೆ ನೈಜ-ಸಮಯದ ತಾಪಮಾನ ಮತ್ತು ತೇವಾಂಶದ ಏರಿಳಿತಗಳು.',
    'weather.combined': 'ಎಲ್ಲಾ ಸೂಚಕಗಳು',
    'weather.temp': 'ತಾಪಮಾನ (°C)',
    'weather.humidity': 'ತೇವಾಂಶ (%)',
    'weather.loading': 'ಸ್ಥಳ ಮತ್ತು ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ಪಡೆಯಲಾಗುತ್ತಿದೆ...',
    'weather.days': 'ದಿನಗಳು',
    'weather.condition': 'ಸ್ಥಿತಿ'
  }
};

const WeatherTrendChart: React.FC = () => {
  const { language } = useLanguage();
  const [forecastData, setForecastData] = useState<ForecastDay[]>([]);
  const [locationName, setLocationName] = useState<string>('Local Farm');
  const [loading, setLoading] = useState<boolean>(true);
  const [viewTab, setViewTab] = useState<'combined' | 'temp' | 'humidity'>('combined');

  const t = (key: string): string => {
    return localTranslations[language]?.[key] || localTranslations['en']?.[key] || key;
  };

  useEffect(() => {
    let active = true;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (!active) return;
          try {
            const result = await get7DayWeatherForecast(`${position.coords.latitude}, ${position.coords.longitude}`);
            if (active) {
              setForecastData(result.forecast);
              setLocationName(result.location || 'Local Farm');
              setLoading(false);
            }
          } catch (e) {
            console.error("Forecast fetch failed", e);
            if (active) setLoading(false);
          }
        },
        async () => {
          // Fallback to coordinates of standard agricultural center (e.g. Pune, India / New Delhi) if permission denied
          if (!active) return;
          try {
            const result = await get7DayWeatherForecast("Pune, Maharashtra");
            if (active) {
              setForecastData(result.forecast);
              setLocationName(result.location || 'Pune, Maharashtra');
              setLoading(false);
            }
          } catch (e) {
            console.error("Forecast fallback fetch failed", e);
            if (active) setLoading(false);
          }
        }
      );
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, []);

  const renderConditionIcon = (cond: string, sizeClass = "w-4 h-4") => {
    const c = cond.toLowerCase();
    if (c.includes('storm')) return <CloudLightning className={`${sizeClass} text-indigo-500`} />;
    if (c.includes('rain')) return <CloudRain className={`${sizeClass} text-blue-500`} />;
    if (c.includes('cloud') && c.includes('part')) return <CloudSun className={`${sizeClass} text-amber-500`} />;
    if (c.includes('cloud')) return <Cloud className={`${sizeClass} text-slate-400`} />;
    return <Sun className={`${sizeClass} text-amber-500`} />;
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm w-full h-[360px] flex flex-col items-center justify-center text-slate-400">
        <Loader2 className="w-8 h-8 text-green-500 animate-spin mb-3" />
        <p className="text-xs font-medium">{t('weather.loading')}</p>
      </div>
    );
  }

  // Calculate high-low highlights
  const temps = forecastData.map(d => d.temp);
  const maxTemp = forecastData.length > 0 ? Math.max(...temps) : 0;
  const minTemp = forecastData.length > 0 ? Math.min(...temps) : 0;
  const avgHumidity = forecastData.length > 0 ? Math.round(forecastData.reduce((acc, curr) => acc + curr.humidity, 0) / forecastData.length) : 0;

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dayData = forecastData.find(d => d.day === label);
      return (
        <div className="bg-slate-900/95 backdrop-blur-sm text-white px-3 py-2.5 rounded-xl shadow-xl border border-slate-800 flex flex-col gap-1 w-[160px] text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1.5">
            <span className="font-bold text-slate-300">{label}</span>
            {dayData && renderConditionIcon(dayData.condition, "w-3.5 h-3.5")}
          </div>
          {payload.map((pld: any) => (
            <div key={pld.name} className="flex justify-between items-center">
              <span className="text-slate-400">{pld.name}:</span>
              <span className={`font-bold font-mono ${pld.name.includes('Temp') ? 'text-amber-400' : 'text-sky-400'}`}>
                {pld.value}{pld.name.includes('Temp') ? '°C' : '%'}
              </span>
            </div>
          ))}
          {dayData && (
            <div className="flex justify-between items-center text-[10px] text-slate-500 border-t border-slate-800/60 pt-1 mt-1 font-medium">
              <span>{t('weather.condition')}:</span>
              <span className="capitalize text-slate-300">{dayData.condition}</span>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      id="weather-trend-chart-card"
      className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm w-full transition-all"
    >
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-4 border-b border-slate-50">
        <div>
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <span className="p-1.5 bg-green-50 rounded-lg text-green-600">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </span>
            {t('weather.trend_title')}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xl flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{locationName}</span>
            <span className="text-slate-300">|</span>
            <span>{t('weather.trend_subtitle')}</span>
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-0.5 rounded-xl self-end lg:self-auto shrink-0 border border-slate-200/50">
          <button
            onClick={() => setViewTab('combined')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewTab === 'combined'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${viewTab === 'combined' ? 'text-green-500' : 'text-slate-400'}`} />
            {t('weather.combined')}
          </button>
          <button
            onClick={() => setViewTab('temp')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewTab === 'temp'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sun className={`w-3.5 h-3.5 ${viewTab === 'temp' ? 'text-amber-500' : 'text-slate-400'}`} />
            {t('weather.temp').split(' ')[0]}
          </button>
          <button
            onClick={() => setViewTab('humidity')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              viewTab === 'humidity'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Droplets className={`w-3.5 h-3.5 ${viewTab === 'humidity' ? 'text-sky-500' : 'text-slate-400'}`} />
            {t('weather.humidity').split(' ')[0]}
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-amber-50/50 rounded-xl p-3 border border-amber-100/50">
          <span className="text-[10px] font-bold text-amber-800/70 block uppercase tracking-wider">Max Temp</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-lg font-black text-amber-900">{maxTemp}°C</span>
            <span className="text-[10px] text-amber-700/60 font-semibold">peak</span>
          </div>
        </div>
        <div className="bg-orange-50/40 rounded-xl p-3 border border-orange-100/30">
          <span className="text-[10px] font-bold text-orange-800/70 block uppercase tracking-wider">Min Temp</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-lg font-black text-orange-900">{minTemp}°C</span>
            <span className="text-[10px] text-orange-700/60 font-semibold">night</span>
          </div>
        </div>
        <div className="bg-sky-50/50 rounded-xl p-3 border border-sky-100/50">
          <span className="text-[10px] font-bold text-sky-800/70 block uppercase tracking-wider">Avg Humidity</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-lg font-black text-sky-900">{avgHumidity}%</span>
            <span className="text-[10px] text-sky-700/60 font-semibold">weekly</span>
          </div>
        </div>
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/50 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Agricultural Tip</span>
          <p className="text-[11px] text-slate-600 font-medium leading-normal mt-1">
            {avgHumidity > 70 
              ? "High air moisture. Watch out for early fungal infections on leaves."
              : "Ideal ambient humidity for optimal transpiration and fertilizer intake."}
          </p>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="w-full h-[240px] relative select-none">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={forecastData}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="chartTempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="chartHumGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="day" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} 
            />
            
            {/* Left YAxis - Temperature */}
            {(viewTab === 'combined' || viewTab === 'temp') && (
              <YAxis 
                yAxisId="left"
                axisLine={false}
                tickLine={false}
                domain={['auto', 'auto']}
                tick={{ fill: '#f59e0b', fontSize: 10, fontWeight: 'bold' }} 
              />
            )}

            {/* Right YAxis - Humidity */}
            {(viewTab === 'combined' || viewTab === 'humidity') && (
              <YAxis 
                yAxisId="right"
                orientation="right"
                axisLine={false}
                tickLine={false}
                domain={[0, 100]}
                tick={{ fill: '#0ea5e9', fontSize: 10, fontWeight: 'bold' }} 
              />
            )}

            <Tooltip content={<CustomTooltip />} />
            
            {/* Area Temperature */}
            {(viewTab === 'combined' || viewTab === 'temp') && (
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="temp" 
                name="Temperature" 
                stroke="#f59e0b" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#chartTempGrad)" 
              />
            )}

            {/* Area Humidity */}
            {(viewTab === 'combined' || viewTab === 'humidity') && (
              <Area 
                yAxisId="right"
                type="monotone" 
                dataKey="humidity" 
                name="Humidity" 
                stroke="#0ea5e9" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#chartHumGrad)" 
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Under-graph condition badges indicator */}
      <div className="flex justify-between items-center mt-4 border-t border-slate-50 pt-3">
        <div className="flex gap-4 overflow-x-auto py-1 scrollbar-none w-full">
          {forecastData.map((d, index) => (
            <div key={d.day} className="flex flex-col items-center gap-1 shrink-0 text-center min-w-[45px]">
              <span className="text-[10px] text-slate-400 font-bold">{d.day}</span>
              {renderConditionIcon(d.condition, "w-4 h-4")}
              <span className="text-[10px] text-slate-700 font-semibold">{d.temp}°C</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default WeatherTrendChart;

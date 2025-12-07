import React, { useState, useEffect } from 'react';
import { CloudRain, Droplets, Sun, Wind, Loader2, Cloud, CloudLightning, CloudSnow, ExternalLink, MapPin, Scale, AlertTriangle, TrendingUp, Sprout, Search, Edit2, CloudSun, ThermometerSun, Snowflake, Bell, X, Info, Settings, Check } from 'lucide-react';
import { getYieldAdvice, getCurrentWeather } from '../services/geminiService';
import { YieldPredictionResult } from '../types';

interface WeatherAlert {
  id: number;
  type: 'critical' | 'warning' | 'info';
  message: string;
  category: 'frost' | 'heat' | 'wind' | 'storm' | 'humidity';
}

interface AlertPreferences {
  frost: boolean;
  heat: boolean;
  wind: boolean;
  storm: boolean;
  humidity: boolean;
}

const YieldForecaster: React.FC = () => {
  const [formData, setFormData] = useState({
    crop: '',
    landSize: '',
    soilType: 'Loamy'
  });
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<YieldPredictionResult | null>(null);
  
  // Weather State
  const [weather, setWeather] = useState<{
    temp: string;
    condition: string;
    humidity: string;
    wind: string;
    location: string;
    sources?: { uri: string; title: string }[];
  } | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [retryLocation, setRetryLocation] = useState('');
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  
  // Alert State
  const [alerts, setAlerts] = useState<WeatherAlert[]>([]);
  const [dismissedAlerts, setDismissedAlerts] = useState<number[]>([]);
  const [showAlertSettings, setShowAlertSettings] = useState(false);
  const [alertPreferences, setAlertPreferences] = useState<AlertPreferences>({
    frost: true,
    heat: true,
    wind: true,
    storm: true,
    humidity: true
  });

  // Re-run alert logic whenever weather or preferences change
  useEffect(() => {
    if (!weather) return;

    const tempVal = parseFloat(weather.temp);
    const windVal = parseFloat(weather.wind);
    const humVal = parseFloat(weather.humidity);
    const condStr = weather.condition.toLowerCase();

    const newAlerts: WeatherAlert[] = [];
    let idCounter = 1;

    if (alertPreferences.frost && !isNaN(tempVal) && tempVal <= 5) {
      newAlerts.push({ id: idCounter++, type: 'critical', message: 'Frost Alert: Low temperatures may damage sensitive crops.', category: 'frost' });
    }
    
    if (alertPreferences.heat && !isNaN(tempVal) && tempVal >= 38) {
      newAlerts.push({ id: idCounter++, type: 'warning', message: 'Heat Stress: Ensure crops are well-irrigated.', category: 'heat' });
    }
    
    if (alertPreferences.wind && !isNaN(windVal) && windVal > 25) {
      newAlerts.push({ id: idCounter++, type: 'warning', message: 'High Wind Warning: Avoid spraying pesticides today.', category: 'wind' });
    }

    if (alertPreferences.humidity && !isNaN(humVal) && humVal > 90) {
      newAlerts.push({ id: idCounter++, type: 'info', message: 'High Humidity: Risk of fungal diseases detected.', category: 'humidity' });
    }
    
    if (alertPreferences.storm && (condStr.includes('storm') || condStr.includes('thunder') || condStr.includes('heavy rain') || condStr.includes('hail') || condStr.includes('flood'))) {
         newAlerts.push({ id: idCounter++, type: 'critical', message: 'Severe Weather: Delay harvesting or sowing activities.', category: 'storm' });
    }

    setAlerts(newAlerts);
  }, [weather, alertPreferences]);

  const fetchWeather = async (query: string) => {
    setWeatherLoading(true);
    setLocationError(null);
    setDismissedAlerts([]); 
    
    try {
      const result = await getCurrentWeather(query);
      
      // Parse the structured text response
      const text = result.text || "";
      const tempMatch = text.match(/Temperature:\s*([\d\.]+)/i);
      const condMatch = text.match(/Condition:\s*(.+)/i);
      const humMatch = text.match(/Humidity:\s*(\d+)/i);
      const windMatch = text.match(/Wind:\s*([\d\.]+)/i);
      const locMatch = text.match(/Location:\s*(.+)/i);
      
      setWeather({
        temp: tempMatch ? tempMatch[1] : '--',
        condition: condMatch ? condMatch[1].trim() : 'Unknown',
        humidity: humMatch ? humMatch[1] : '--',
        wind: windMatch ? windMatch[1] : '--',
        location: locMatch ? locMatch[1].trim() : query,
        sources: result.sources || []
      });
      setIsEditingLocation(false);
    } catch (error) {
      console.error("Weather fetch failed", error);
      setLocationError("Failed to fetch weather data. Please try again.");
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    // Prevent running if we already have weather
    if (weather) return;

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported. Please enter manually.");
      return;
    }

    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        fetchWeather(`${latitude}, ${longitude}`);
      },
      (error) => {
        // Handle specific error codes gracefully
        setWeatherLoading(false);
        let msg = "Please enter your location manually.";
        
        if (error.code === error.PERMISSION_DENIED) {
           console.warn("Geolocation permission denied by user.");
           msg = "Location access denied. Please enter city manually.";
        } else if (error.code === error.TIMEOUT) {
           console.warn("Geolocation timed out.");
           msg = "Location request timed out. Please enter city manually.";
        } else {
           console.warn("Geolocation error:", error.message);
        }
        
        setLocationError(msg);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  }, []);

  const getWeatherTheme = (condition: string = '') => {
    const c = condition.toLowerCase();
    
    // Storm / Thunder
    if (c.includes('storm') || c.includes('thunder') || c.includes('lightning')) {
      return {
        bg: 'bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900',
        icon: (
          <div className="relative w-32 h-32 flex items-center justify-center">
             <Cloud className="w-28 h-28 text-slate-400 drop-shadow-2xl absolute z-10" fill="currentColor" />
             <CloudLightning className="w-20 h-20 text-yellow-400 absolute bottom-0 z-20 animate-[pulse_0.8s_ease-in-out_infinite]" fill="currentColor" />
          </div>
        ),
        smallIcon: <CloudLightning className="w-6 h-6 text-yellow-400 animate-pulse" fill="currentColor" />,
        accent: 'bg-indigo-400/20 ring-1 ring-indigo-400/30'
      };
    }
    
    // Snow / Ice
    if (c.includes('snow') || c.includes('ice') || c.includes('blizzard') || c.includes('flurry')) {
      return {
        bg: 'bg-gradient-to-br from-blue-900 via-blue-800 to-slate-800',
        icon: (
          <div className="relative w-32 h-32 flex items-center justify-center">
            <Cloud className="w-28 h-28 text-slate-200 drop-shadow-xl absolute top-0 z-10" fill="currentColor" />
            <div className="absolute bottom-1 flex gap-3 z-0">
               <Snowflake className="w-6 h-6 text-white animate-[bounce_3s_infinite]" style={{ animationDelay: '0s' }} fill="currentColor" />
               <Snowflake className="w-4 h-4 text-blue-100 animate-[bounce_2.5s_infinite]" style={{ animationDelay: '0.5s' }} fill="currentColor" />
               <Snowflake className="w-5 h-5 text-white/90 animate-[bounce_3.5s_infinite]" style={{ animationDelay: '1s' }} fill="currentColor" />
            </div>
          </div>
        ),
        smallIcon: <Snowflake className="w-6 h-6 text-white animate-spin" fill="currentColor" />,
        accent: 'bg-blue-300/20 ring-1 ring-blue-300/30'
      };
    }
    
    // Rain / Drizzle
    if (c.includes('rain') || c.includes('drizzle') || c.includes('shower') || c.includes('precip')) {
      return {
        bg: 'bg-gradient-to-br from-slate-700 via-slate-600 to-slate-500',
        icon: (
          <div className="relative w-32 h-32 flex items-center justify-center">
            <Cloud className="w-28 h-28 text-slate-300 drop-shadow-xl absolute top-0 z-10" fill="currentColor" />
            <div className="absolute bottom-2 left-6 flex gap-2 z-0">
              <Droplets className="w-4 h-4 text-blue-300 animate-[bounce_1s_infinite]" style={{ animationDelay: '0ms' }} fill="currentColor" />
              <Droplets className="w-4 h-4 text-blue-300 animate-[bounce_1s_infinite]" style={{ animationDelay: '200ms' }} fill="currentColor" />
              <Droplets className="w-4 h-4 text-blue-300 animate-[bounce_1s_infinite]" style={{ animationDelay: '400ms' }} fill="currentColor" />
            </div>
          </div>
        ),
        smallIcon: <CloudRain className="w-6 h-6 text-blue-300 animate-bounce" fill="currentColor" />,
        accent: 'bg-blue-400/20 ring-1 ring-blue-400/30'
      };
    }
    
    // Partly Cloudy
    if (c.includes('partly') || (c.includes('cloud') && c.includes('sun'))) {
        return {
          bg: 'bg-gradient-to-br from-blue-600 via-blue-500 to-slate-400',
          icon: (
            <div className="relative w-32 h-32 flex items-center justify-center">
              <Sun className="w-20 h-20 text-yellow-300 absolute -top-2 -right-2 animate-[spin_10s_linear_infinite]" fill="currentColor" />
              <Cloud className="w-24 h-24 text-white/90 absolute bottom-2 left-2 drop-shadow-lg" fill="currentColor" />
            </div>
          ),
          smallIcon: <CloudSun className="w-6 h-6 text-yellow-300" fill="currentColor" />,
          accent: 'bg-blue-500/20 ring-1 ring-blue-500/30'
        };
    }
    
    // Cloudy / Overcast
    if (c.includes('cloud') || c.includes('overcast') || c.includes('gloom') || c.includes('gray')) {
      return {
        bg: 'bg-gradient-to-br from-slate-600 via-slate-500 to-slate-400',
        icon: (
          <div className="relative w-32 h-32 flex items-center justify-center">
            <Cloud className="w-24 h-24 text-slate-300 absolute top-1 right-1 animate-pulse" fill="currentColor" />
            <Cloud className="w-24 h-24 text-slate-100 absolute bottom-1 left-1 drop-shadow-lg" fill="currentColor" />
          </div>
        ),
        smallIcon: <Cloud className="w-6 h-6 text-slate-300 animate-pulse" fill="currentColor" />,
        accent: 'bg-slate-300/20 ring-1 ring-slate-300/30'
      };
    }
    
    // Fog / Mist / Wind
    if (c.includes('fog') || c.includes('mist') || c.includes('haze') || c.includes('wind') || c.includes('dust')) {
        return {
          bg: 'bg-gradient-to-br from-stone-600 via-stone-500 to-stone-400',
          icon: (
             <div className="relative w-32 h-32 flex flex-col items-center justify-center gap-3 opacity-90">
                <Wind className="w-20 h-20 text-stone-200 animate-[pulse_2s_infinite]" />
                <div className="w-24 h-1.5 bg-white/20 rounded-full animate-[pulse_1.5s_infinite]" />
                <div className="w-16 h-1.5 bg-white/20 rounded-full animate-[pulse_2.5s_infinite]" />
             </div>
          ),
          smallIcon: <Wind className="w-6 h-6 text-stone-300 animate-[pulse_2s_infinite]" />,
          accent: 'bg-stone-300/20 ring-1 ring-stone-300/30'
        };
    }

    // Default: Sunny / Clear
    return {
      bg: 'bg-gradient-to-br from-blue-500 via-blue-400 to-sky-400',
      icon: (
        <div className="relative w-32 h-32 flex items-center justify-center">
          <Sun className="w-28 h-28 text-yellow-300 drop-shadow-2xl animate-[spin_20s_linear_infinite]" fill="currentColor" />
        </div>
      ),
      smallIcon: <Sun className="w-6 h-6 text-yellow-300 animate-[spin_6s_linear_infinite]" fill="currentColor" />,
      accent: 'bg-white/20 ring-1 ring-white/30'
    };
  };

  const theme = getWeatherTheme(weather?.condition);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.crop || !formData.landSize) return;

    setLoading(true);
    setPrediction(null);
    try {
      const loc = weather?.location || "";
      const result = await getYieldAdvice(formData.crop, formData.landSize, formData.soilType, loc);
      setPrediction(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleManualLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (retryLocation.trim()) {
      fetchWeather(retryLocation);
    }
  };

  const togglePreference = (key: keyof AlertPreferences) => {
    setAlertPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {/* Real-time Weather Widget */}
      <div className={`md:col-span-3 ${theme.bg} rounded-3xl p-8 text-white shadow-xl relative overflow-visible transition-all duration-700 min-h-[260px]`}>
        {/* Background Patterns (confined to container) */}
        <div className="absolute inset-0 overflow-hidden rounded-3xl">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-black/10 rounded-full blur-3xl" />
        </div>

        {weatherLoading ? (
            <div className="flex items-center justify-center h-48">
                <Loader2 className="w-10 h-10 animate-spin text-white/50" />
                <span className="ml-4 text-lg text-white/80 font-medium">Fetching local weather...</span>
            </div>
        ) : locationError || isEditingLocation || !weather ? (
            <div className="flex flex-col items-center justify-center h-full animate-in fade-in py-6 z-10 relative">
                <div className="bg-white/20 p-4 rounded-full mb-4">
                  <Cloud className="w-8 h-8 text-white" />
                </div>
                <p className="text-white mb-6 text-center px-4 font-medium text-lg">
                  {locationError || "Enter your farm location for local insights"}
                </p>
                <form onSubmit={handleManualLocationSubmit} className="flex flex-col sm:flex-row gap-3 w-full max-w-md px-4">
                  <div className="relative flex-1 group">
                    <MapPin className="w-5 h-5 text-slate-400 absolute left-4 top-3.5 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="text" 
                      placeholder="City, District or State"
                      value={retryLocation}
                      onChange={(e) => setRetryLocation(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 rounded-2xl text-slate-900 text-base focus:outline-none focus:ring-4 focus:ring-white/30 shadow-lg"
                      autoFocus
                    />
                  </div>
                  <button 
                    type="submit"
                    className="bg-white text-blue-600 px-8 py-3 rounded-2xl text-base font-bold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Search className="w-5 h-5" />
                    Check
                  </button>
                </form>
                {weather && (
                  <button 
                    onClick={() => setIsEditingLocation(false)}
                    className="mt-6 text-white/80 hover:text-white text-sm font-medium hover:underline transition-colors"
                  >
                    Cancel and go back
                  </button>
                )}
            </div>
        ) : (
            <>
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2 bg-black/20 backdrop-blur-md px-3 py-1 rounded-full">
                           <MapPin className="w-3 h-3 text-white/80" />
                           <h2 className="text-sm font-semibold tracking-wide uppercase">{weather.location}</h2>
                        </div>
                        <button 
                          onClick={() => {
                            setRetryLocation(weather.location);
                            setIsEditingLocation(true);
                          }}
                          className="p-1.5 rounded-full hover:bg-white/20 text-white/70 hover:text-white transition-colors"
                          title="Change Location"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Settings Button */}
                        <div className="relative">
                          <button
                            onClick={() => setShowAlertSettings(!showAlertSettings)}
                            className={`p-1.5 rounded-full transition-colors ${showAlertSettings ? 'bg-white text-blue-600' : 'hover:bg-white/20 text-white/70 hover:text-white'}`}
                            title="Configure Alerts"
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </button>
                          
                          {/* Alert Settings Popup */}
                          {showAlertSettings && (
                            <div className="absolute top-8 left-0 z-40 bg-white rounded-xl shadow-xl p-4 w-48 animate-in fade-in zoom-in-95 duration-200">
                               <h4 className="text-slate-800 font-bold text-xs uppercase tracking-wider mb-3">Alert Settings</h4>
                               <div className="space-y-2">
                                  {(Object.keys(alertPreferences) as Array<keyof AlertPreferences>).map(key => (
                                    <button
                                      key={key}
                                      onClick={() => togglePreference(key)}
                                      className="flex items-center justify-between w-full text-left text-sm p-1.5 hover:bg-slate-50 rounded-lg transition-colors group"
                                    >
                                      <span className="capitalize text-slate-700">{key}</span>
                                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${alertPreferences[key] ? 'bg-blue-500 border-blue-500' : 'border-slate-300'}`}>
                                         {alertPreferences[key] && <Check className="w-3 h-3 text-white" />}
                                      </div>
                                    </button>
                                  ))}
                               </div>
                            </div>
                          )}
                        </div>

                        {/* Notification Bell */}
                        {alerts.length > 0 && alerts.filter(a => !dismissedAlerts.includes(a.id)).length > 0 && (
                             <div className="ml-2 flex items-center gap-1.5 bg-red-500/90 text-white text-xs px-2 py-1 rounded-full animate-pulse shadow-sm cursor-help" title="Active alerts based on your settings">
                                <Bell className="w-3 h-3 fill-current" />
                                <span className="font-bold">{alerts.filter(a => !dismissedAlerts.includes(a.id)).length}</span>
                             </div>
                        )}
                      </div>
                      
                      <div className="mt-6">
                         <div className="flex items-end gap-3 mb-2">
                            <div className="flex items-center gap-1">
                                <ThermometerSun className="w-10 h-10 text-white/70 mb-2" />
                                <span className="text-7xl font-bold tracking-tighter leading-none">{weather.temp}°</span>
                            </div>
                            <div className="pb-2 pl-2">
                               <div className="flex items-center gap-2 mb-1">
                                   {theme.smallIcon}
                                   <p className="text-2xl font-medium capitalize opacity-90 leading-none">{weather.condition}</p>
                               </div>
                               <p className="text-white/60 text-sm font-medium">{today}</p>
                            </div>
                         </div>
                         
                         <div className="flex gap-3 mt-6">
                            <div className={`px-4 py-2.5 rounded-xl ${theme.accent} backdrop-blur-md flex items-center gap-2.5 transition-colors`}>
                                <Wind className="w-4 h-4 text-white/90" />
                                <span className="font-semibold">{weather.wind} <span className="text-xs font-normal opacity-70">km/h</span></span>
                            </div>
                            <div className={`px-4 py-2.5 rounded-xl ${theme.accent} backdrop-blur-md flex items-center gap-2.5 transition-colors`}>
                                <Droplets className="w-4 h-4 text-white/90" />
                                <span className="font-semibold">{weather.humidity}<span className="text-xs font-normal opacity-70">%</span></span>
                            </div>
                         </div>
                      </div>
                  </div>
                  
                  <div className="hidden sm:block transform translate-x-4 -translate-y-4 pointer-events-none">
                    {theme.icon}
                  </div>
                </div>
                
                {/* Alert Notifications Area */}
                <div className="absolute top-4 right-4 z-30 flex flex-col gap-2 max-w-[280px]">
                   {alerts.map(alert => !dismissedAlerts.includes(alert.id) && (
                      <div 
                         key={alert.id}
                         className={`backdrop-blur-xl bg-white/95 border-l-4 p-3 rounded-lg shadow-xl flex items-start gap-3 animate-in slide-in-from-right fade-in duration-500 ${
                            alert.type === 'critical' ? 'border-red-500 text-red-900' : 
                            alert.type === 'warning' ? 'border-orange-500 text-orange-900' : 'border-blue-500 text-blue-900'
                         }`}
                      >
                         <div className="shrink-0 mt-0.5">
                            {alert.type === 'critical' ? <AlertTriangle className="w-4 h-4 text-red-600" /> :
                             alert.type === 'warning' ? <AlertTriangle className="w-4 h-4 text-orange-500" /> :
                             <Info className="w-4 h-4 text-blue-500" />}
                         </div>
                         <div className="flex-1">
                             <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-0.5">{alert.type} Alert</p>
                             <p className="text-sm font-medium leading-tight">{alert.message}</p>
                         </div>
                         <button 
                            onClick={() => setDismissedAlerts(prev => [...prev, alert.id])}
                            className="shrink-0 text-slate-400 hover:text-slate-700"
                         >
                            <X className="w-4 h-4" />
                         </button>
                      </div>
                   ))}
                </div>

                {weather.sources && weather.sources.length > 0 && (
                  <div className="mt-8 pt-4 border-t border-white/10 text-xs text-white/50 flex flex-col gap-2 relative z-10">
                    <span className="font-semibold opacity-70 uppercase tracking-wider">Verified Sources ({weather.sources.length})</span>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 max-h-24 overflow-y-auto scrollbar-hide">
                      {weather.sources.map((source, idx) => (
                        <a 
                          key={idx} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="hover:text-white flex items-center gap-1 transition-colors bg-white/5 hover:bg-white/10 px-2 py-1 rounded truncate max-w-[200px]"
                          title={source.title}
                        >
                          <span className="truncate">{source.title}</span> <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
            </>
        )}
      </div>

      {/* Input Form */}
      <div className="md:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit">
        <h3 className="font-bold text-slate-800 mb-4 text-lg">Field Details</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Crop Type</label>
            <input 
              type="text" 
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. Rice, Cotton"
              value={formData.crop}
              onChange={e => setFormData({...formData, crop: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Land Size (Acres)</label>
            <input 
              type="number" 
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="e.g. 2.5"
              value={formData.landSize}
              onChange={e => setFormData({...formData, landSize: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Soil Type</label>
            <select 
              className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
              value={formData.soilType}
              onChange={e => setFormData({...formData, soilType: e.target.value})}
            >
              <option value="Clay">Clay</option>
              <option value="Loamy">Loamy</option>
              <option value="Sandy">Sandy</option>
              <option value="Silt">Silt</option>
              <option value="Black">Black Soil</option>
            </select>
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Calculating...
              </>
            ) : (
              'Generate Forecast'
            )}
          </button>
        </form>
      </div>

      {/* Results */}
      <div className="md:col-span-2 space-y-6">
        {prediction ? (
          <>
            {/* Top Yield Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
               <div className="flex items-center gap-3 mb-4">
                 <div className="bg-green-100 p-2 rounded-lg">
                   <Scale className="w-6 h-6 text-green-700" />
                 </div>
                 <h3 className="font-bold text-slate-800 text-lg">Yield Forecast</h3>
                 <span className={`ml-auto px-3 py-1 rounded-full text-xs font-semibold ${
                   prediction.confidenceScore.toLowerCase().includes('high') ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                 }`}>
                   {prediction.confidenceScore} Confidence
                 </span>
               </div>
               
               <div className="flex flex-col md:flex-row md:items-end gap-2 md:gap-4 mb-4">
                 <span className="text-4xl font-bold text-slate-900">{prediction.estimatedYield}</span>
               </div>

               <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-slate-500 mt-0.5" />
                  <div>
                    <span className="text-sm font-semibold text-slate-700 block mb-1">Market Outlook</span>
                    <p className="text-slate-600 text-sm">{prediction.marketOutlook}</p>
                  </div>
               </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Irrigation Plan */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 animate-in fade-in slide-in-from-bottom-4 delay-100">
                <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-blue-500" />
                  Irrigation Plan
                </h4>
                <ul className="space-y-3">
                  {prediction.irrigationTips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-600 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risks */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-100 animate-in fade-in slide-in-from-bottom-4 delay-200">
                <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" />
                  Risk Factors
                </h4>
                <ul className="space-y-3">
                  {prediction.potentialRisks.map((risk, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-slate-600 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-400 mt-2 shrink-0" />
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        ) : (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-full flex flex-col items-center justify-center text-slate-400 space-y-4 min-h-[300px]">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
              <Sprout className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-center max-w-xs">Enter your field details to get a personalized yield forecast and farming plan.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default YieldForecaster;
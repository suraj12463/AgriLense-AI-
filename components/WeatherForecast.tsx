
import React, { useState, useEffect } from 'react';
import { Cloud, Sun, Droplets, MapPin, Loader2, AlertTriangle, Wind } from 'lucide-react';
import { getCurrentWeather } from '../services/geminiService';

const WeatherForecast: React.FC = () => {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const result = await getCurrentWeather(`${position.coords.latitude}, ${position.coords.longitude}`);
            const text = result.text || "";
            // Parse more details if the service provides them in the text
            const tempMatch = text.match(/Temperature:\s*([\d\.]+)/i);
            const condMatch = text.match(/Condition:\s*(.+)/i);
            const locMatch = text.match(/Location:\s*(.+)/i);
            const humidityMatch = text.match(/Humidity:\s*(\d+%)/i);
            const windMatch = text.match(/Wind:\s*([\d\w\s]+)/i);
            const alertMatch = text.match(/Alert:\s*(.+)/i);

            setWeather({
              temp: tempMatch ? tempMatch[1] : '--',
              condition: condMatch ? condMatch[1].trim() : 'Unknown',
              location: locMatch ? locMatch[1].trim() : 'Local Farm',
              humidity: humidityMatch ? humidityMatch[1] : '--',
              wind: windMatch ? windMatch[1].trim() : '--',
              alert: alertMatch ? alertMatch[1].trim() : null
            });
          } catch (e) { console.error(e); } finally { setLoading(false); }
        },
        () => setLoading(false)
      );
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return <div className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg min-w-[240px] animate-pulse h-32" />;
  }

  return (
    <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg w-full">
      <div className="text-xs uppercase opacity-80 mb-2 flex items-center gap-1"><MapPin className="w-3 h-3" /> {weather?.location || 'Local Weather'}</div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-4xl font-bold">{weather?.temp || '--'}°</span>
        <Sun className="text-yellow-300 w-10 h-10" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm opacity-90">
        <div className="flex items-center gap-2"><Droplets className="w-4 h-4" /> {weather?.humidity || '--'}</div>
        <div className="flex items-center gap-2"><Wind className="w-4 h-4" /> {weather?.wind || '--'}</div>
      </div>
      {weather?.alert && (
        <div className="mt-4 bg-white/20 p-2 rounded-lg flex items-center gap-2 text-xs">
          <AlertTriangle className="w-4 h-4 text-yellow-300" />
          <span>{weather.alert}</span>
        </div>
      )}
    </div>
  );
};

export default WeatherForecast;

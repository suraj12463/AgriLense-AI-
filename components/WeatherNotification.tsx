import React, { useState, useEffect } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { getWeatherData } from '../services/weatherService';

const WeatherNotification: React.FC = () => {
    const [alert, setAlert] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    try {
                        const data = await getWeatherData(latitude, longitude);
                        if (data.risk) {
                            setAlert(data.risk);
                        }
                    } catch (e) {
                        console.error("Weather fetch failed", e);
                    } finally {
                        setLoading(false);
                    }
                },
                (error) => {
                    // Fail silently as user likely denied permission
                    setLoading(false);
                }
            );
        } else {
            setLoading(false);
        }
    }, []);

    if (loading) return null;
    if (!alert) return null;

    return (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm flex items-start gap-4 mb-8">
            <AlertTriangle className="text-red-500 w-6 h-6 flex-shrink-0" />
            <div>
                <h4 className="font-bold text-red-800 text-sm">{alert.type.toUpperCase()} ALERT</h4>
                <p className="text-red-700 text-sm mt-1">{alert.message}</p>
            </div>
        </div>
    );
};

export default WeatherNotification;

export const getWeatherData = async (lat: number, lon: number) => {
    const response = await fetch('/api/weather-alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lon })
    });
    return response.json();
};

import { geocodePlace } from './nominatimGeocoder.js';

/**
 * Open-Meteo Weather Service Provider (No API key required)
 */

const OPEN_METEO_BASE = process.env.OPEN_METEO_BASE_URL || 'https://api.open-meteo.com/v1';

export async function getWeather(location = 'Konark') {
  try {
    const geo = await geocodePlace(location);
    const lat = geo?.coordinates?.lat || 19.8876;
    const lng = geo?.coordinates?.lng || 86.0945;

    const weatherUrl = `${OPEN_METEO_BASE}/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
    const res = await fetch(weatherUrl);

    if (res.ok) {
      const data = await res.json();
      const current = data.current || {};
      const daily = data.daily || {};

      const getWmoInfo = (code) => {
        if (code === 0) return { label: 'Clear Sky', icon: '☀️' };
        if (code === 1 || code === 2) return { label: 'Partly Cloudy', icon: '⛅' };
        if (code === 3) return { label: 'Overcast', icon: '☁️' };
        if (code === 45 || code === 48) return { label: 'Foggy', icon: '🌫️' };
        if (code >= 51 && code <= 55) return { label: 'Drizzle', icon: '🌦️' };
        if (code >= 61 && code <= 65) return { label: 'Rain', icon: '🌧️' };
        if (code >= 80 && code <= 82) return { label: 'Showers', icon: '🌧️' };
        if (code >= 95) return { label: 'Thunderstorm', icon: '⛈️' };
        return { label: 'Clear', icon: '🌤️' };
      };

      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const forecast = [];

      if (daily.time && daily.time.length > 0) {
        const count = Math.min(daily.time.length, 5);
        for (let i = 0; i < count; i++) {
          const dateObj = new Date(daily.time[i]);
          const dayName = i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()];
          const info = getWmoInfo(daily.weather_code?.[i] ?? 0);
          forecast.push({
            date: daily.time[i],
            dayName,
            maxTemp: daily.temperature_2m_max?.[i] != null ? `${Math.round(daily.temperature_2m_max[i])}°C` : '30°C',
            minTemp: daily.temperature_2m_min?.[i] != null ? `${Math.round(daily.temperature_2m_min[i])}°C` : '22°C',
            rainProb: daily.precipitation_probability_max?.[i] != null ? `${daily.precipitation_probability_max[i]}%` : '10%',
            condition: info.label,
            icon: info.icon
          });
        }
      }

      const currentInfo = getWmoInfo(current.weather_code ?? 0);

      return {
        success: true,
        provider: 'open_meteo',
        location: geo?.name || location,
        currentTemperature: `${Math.round(current.temperature_2m || 28)}°C`,
        condition: currentInfo.label,
        conditionIcon: currentInfo.icon,
        humidity: `${current.relative_humidity_2m || 65}%`,
        windSpeed: `${Math.round(current.wind_speed_10m || 12)} km/h`,
        todayMaxTemp: daily.temperature_2m_max ? `${Math.round(daily.temperature_2m_max[0])}°C` : "30°C",
        todayMinTemp: daily.temperature_2m_min ? `${Math.round(daily.temperature_2m_min[0])}°C` : "22°C",
        rainProbability: daily.precipitation_probability_max ? `${daily.precipitation_probability_max[0]}%` : "10%",
        forecast
      };
    }
  } catch (err) {
    console.warn('[Open-Meteo Weather Warning]:', err.message);
  }

  return {
    success: false,
    message: "Live weather service currently unavailable."
  };
}

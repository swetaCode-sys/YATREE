/**
 * Open-Meteo Keyless Weather Service for Veda AI
 * Supplies live temperature, rain probability, and travel advice.
 */

export async function fetchLiveWeather(lat, lng) {
  if (!lat || !lng) return null;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=precipitation_probability,temperature_2m`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Weather API request failed');

    const data = await res.json();
    const current = data.current_weather || {};
    const tempC = Math.round(current.temperature || 28);
    const weatherCode = current.weathercode || 0;

    // Interpret Weather Code
    let description = 'Mostly Clear';
    let bestTime = '07:00 AM – 11:00 AM';
    let rainProb = 'Low';

    if (weatherCode === 0) {
      description = 'Sunny & Clear';
      bestTime = '06:30 AM – 10:30 AM / 04:30 PM – 07:00 PM';
    } else if (weatherCode >= 1 && weatherCode <= 3) {
      description = 'Partly Cloudy';
      bestTime = '08:00 AM – 05:00 PM';
    } else if (weatherCode >= 51 && weatherCode <= 67) {
      description = 'Light Rain & Drizzle';
      bestTime = 'Indoor Museums & Cafes recommended';
      rainProb = 'High (60-80%)';
    } else if (weatherCode >= 80) {
      description = 'Showers & Heavy Rain';
      bestTime = 'Indoor Heritage & Dining';
      rainProb = 'Very High (>80%)';
    }

    return {
      tempC,
      weatherCode,
      description,
      rainProb,
      bestTime,
      windSpeed: current.windspeed || 12,
      isDay: current.is_day !== 0
    };
  } catch (err) {
    console.warn('Open-Meteo weather fetch warning, using fallback:', err);
    return {
      tempC: 30,
      description: 'Pleasant & Clear',
      rainProb: 'Low',
      bestTime: '07:00 AM – 11:00 AM',
      windSpeed: 10,
      isDay: true
    };
  }
}

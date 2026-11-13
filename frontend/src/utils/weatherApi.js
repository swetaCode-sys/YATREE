// Utility helper to fetch live weather data for heritage locations via Open-Meteo API

export function parseWeatherCode(weathercode) {
  let condition = "Clear Sky";
  let type = "sunny";

  if (weathercode === 0) {
    condition = "Clear Sky";
    type = "sunny";
  } else if (weathercode >= 1 && weathercode <= 3) {
    condition = "Partly Cloudy";
    type = "cloudy";
  } else if (weathercode >= 45 && weathercode <= 48) {
    condition = "Misty & Foggy";
    type = "foggy";
  } else if (weathercode >= 51 && weathercode <= 67) {
    condition = "Light Rain";
    type = "rainy";
  } else if (weathercode >= 71 && weathercode <= 77) {
    condition = "Snowy";
    type = "snowy";
  } else if (weathercode >= 80 && weathercode <= 99) {
    condition = "Rain Showers";
    type = "rainy";
  }

  return { condition, type };
}

export async function fetchLiveWeather(latitude, longitude) {
  if (!latitude || !longitude) return null;
  
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&timezone=auto`;
    const response = await fetch(url);
    if (!response.ok) return null;
    
    const data = await response.json();
    if (data && data.current_weather) {
      const { temperature, windspeed, weathercode } = data.current_weather;
      const currentParsed = parseWeatherCode(weathercode);

      let forecast = [];
      if (data.daily && Array.isArray(data.daily.time)) {
        forecast = data.daily.time.map((dateStr, idx) => {
          const code = data.daily.weathercode?.[idx];
          const parsed = parseWeatherCode(code);
          return {
            date: dateStr,
            maxTemp: Math.round(data.daily.temperature_2m_max?.[idx] ?? 0),
            minTemp: Math.round(data.daily.temperature_2m_min?.[idx] ?? 0),
            rainProbability: data.daily.precipitation_probability_max?.[idx] ?? 0,
            windSpeed: Math.round(data.daily.windspeed_10m_max?.[idx] ?? 0),
            condition: parsed.condition,
            type: parsed.type,
            weathercode: code
          };
        });
      }

      return {
        temperature: Math.round(temperature),
        windspeed: Math.round(windspeed),
        condition: currentParsed.condition,
        type: currentParsed.type,
        weathercode,
        forecast
      };
    }
    return null;
  } catch (error) {
    console.warn("Failed to fetch live weather:", error);
    return null;
  }
}


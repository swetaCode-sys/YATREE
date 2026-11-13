import React from 'react';

export default function WeatherCard({ weather }) {
  if (!weather) return null;

  return (
    <div className="veda-weather-card" style={{ background: '#FFFBEB', border: '1px solid #FCD34D', borderRadius: '12px', padding: '0.85rem', margin: '0.5rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>{weather.conditionIcon || '🌤️'}</span>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#451A03' }}>{weather.location} Weather</div>
            <div style={{ fontSize: '0.74rem', color: '#92400E', fontWeight: 600 }}>{weather.condition}</div>
          </div>
        </div>

        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#B45309', fontFamily: 'Outfit, sans-serif' }}>
          {weather.currentTemperature}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.8rem', marginTop: '0.5rem', paddingTop: '0.4rem', borderTop: '1px dashed #FDE68A', fontSize: '0.74rem', color: '#78350F' }}>
        <div>High: <strong>{weather.todayMaxTemp}</strong></div>
        <div>•</div>
        <div>Low: <strong>{weather.todayMinTemp || weather.todayMaxTemp}</strong></div>
        <div>•</div>
        <div>Rain: <strong>{weather.rainProbability}</strong></div>
        <div>•</div>
        <div>Wind: <strong>{weather.windSpeed}</strong></div>
      </div>

      {weather.forecast && weather.forecast.length > 0 && (
        <div style={{ marginTop: '0.65rem', paddingTop: '0.5rem', borderTop: '1px solid #FDE68A' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
            5-Day Outlook
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.3rem' }}>
            {weather.forecast.map((day, idx) => (
              <div key={idx} style={{ background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '6px', padding: '0.35rem 0.2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: '#4A1A17' }}>{day.dayName}</div>
                <div style={{ fontSize: '1rem', margin: '0.1rem 0' }}>{day.icon}</div>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#92400E' }}>{day.maxTemp}</div>
                <div style={{ fontSize: '0.62rem', color: '#2563EB', fontWeight: 700 }}>💧 {day.rainProb}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

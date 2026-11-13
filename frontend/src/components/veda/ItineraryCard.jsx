import React from 'react';
import { Clock } from 'lucide-react';

export default function ItineraryCard({ itinerary = [] }) {
  if (!itinerary || itinerary.length === 0) return null;

  return (
    <div className="veda-itinerary-card" style={{ background: '#FFFFFF', border: '1px solid #D4AF37', borderRadius: '12px', padding: '0.85rem', margin: '0.75rem 0' }}>
      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#4A1A17', marginBottom: '0.6rem', fontFamily: 'Cinzel, serif' }}>
        📅 Chronological 1-Day Itinerary Plan
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {itinerary.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '0.65rem', background: '#FDFBF7', padding: '0.5rem 0.75rem', borderRadius: '8px', borderLeft: '3px solid #D97706' }}>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#C85A17', whiteSpace: 'nowrap' }}>
              <Clock size={12} style={{ display: 'inline', marginRight: '3px' }} />
              {item.time}
            </div>
            <div style={{ fontSize: '0.84rem', color: '#2A1E17' }}>
              <strong>{item.activity}</strong>
              {item.notes && <div style={{ fontSize: '0.75rem', color: '#6B5E55', marginTop: '0.15rem' }}>{item.notes}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

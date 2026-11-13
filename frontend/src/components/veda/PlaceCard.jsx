import React, { useState } from 'react';
import { MapPin, Star, Calendar, Car } from 'lucide-react';

export default function PlaceCard({ place, onSendQuickAction, onSelectPlace }) {
  const [imgError, setImgError] = useState(false);

  if (!place) return null;

  const formatTravelTime = (timeStr) => {
    if (!timeStr) return '';
    const match = String(timeStr).match(/\d+/);
    if (!match) return timeStr;
    const mins = parseInt(match[0], 10);
    if (isNaN(mins)) return timeStr;

    if (mins < 60) return `~${mins} min drive`;
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `~${hrs} hr ${remMins} min drive` : `~${hrs} hr drive`;
  };

  const formattedDriveTime = place.travelTimeFromUser ? formatTravelTime(place.travelTimeFromUser) : '';

  return (
    <div 
      className="veda-place-card" 
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(200, 90, 23, 0.2)',
        borderRadius: '12px',
        padding: '0.85rem',
        boxShadow: '0 4px 14px rgba(42, 30, 23, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.45rem',
        cursor: 'pointer',
        transition: 'all 0.2s ease'
      }} 
      onClick={() => onSelectPlace && onSelectPlace(place)}
    >
      {/* Real Place Photo */}
      {place.photoUrl && !imgError && (
        <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', borderRadius: '10px', background: '#F8FAFC' }}>
          <img 
            src={place.photoUrl} 
            alt={place.name} 
            loading="lazy"
            onError={() => setImgError(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      {/* Header: Name & Rating */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.2rem' }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#2A1E17', lineHeight: 1.25 }}>{place.name}</div>
          <div style={{ fontSize: '0.74rem', color: '#C85A17', fontWeight: 700, marginTop: '0.1rem' }}>{place.category || 'Heritage Site'}</div>
        </div>
        
        {place.rating && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', background: '#FEF3C7', color: '#B45309', padding: '0.15rem 0.45rem', borderRadius: '6px', fontSize: '0.74rem', fontWeight: 800, flexShrink: 0 }}>
            <Star size={12} fill="#B45309" color="#B45309" />
            <span>{place.rating}</span>
          </div>
        )}
      </div>

      {/* Location Distance & Drive Duration */}
      {place.distanceFromUser && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: '#EFF6FF', color: '#1E40AF', padding: '0.25rem 0.6rem', borderRadius: '6px', fontSize: '0.74rem', fontWeight: 700, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <MapPin size={13} color="#2563EB" />
            <span>📍 {place.distanceFromUser} from your location</span>
          </div>
          {formattedDriveTime && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span>•</span>
              <Car size={13} color="#2563EB" />
              <span>🚗 {formattedDriveTime}</span>
            </div>
          )}
        </div>
      )}

      {/* Address */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.74rem', color: '#6B5E55', fontWeight: 600 }}>
        <MapPin size={13} color="#C85A17" />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{place.address}</span>
      </div>

      {/* Description */}
      {place.description && (
        <div style={{ fontSize: '0.76rem', color: '#4A1A17', lineHeight: 1.4, marginTop: '0.15rem' }}>
          {place.description}
        </div>
      )}

      {/* Action Button: Plan Around This */}
      {onSendQuickAction && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.35rem' }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSendQuickAction(`Plan a 1-day itinerary centered around ${place.name} in ${place.address}`);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              padding: '0.35rem 0.75rem',
              background: 'linear-gradient(135deg, #C85A17, #D97706)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(200, 90, 23, 0.2)'
            }}
          >
            <Calendar size={13} /> Plan Around This
          </button>
        </div>
      )}
    </div>
  );
}

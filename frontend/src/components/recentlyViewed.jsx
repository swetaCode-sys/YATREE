import React, { useState, useEffect } from 'react';
import { getRecentlyViewed } from '../services/recentlyViewed';
import { Clock, MapPin, ArrowRight } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { getTranslatedSite } from '../utils/translateSite';

export default function RecentlyViewed({ places: propPlaces, onSelect, currentLanguage = 'en' }) {
  const [places, setPlaces] = useState(propPlaces || []);
  const tRec = getTranslation(currentLanguage, 'recentlyViewed');

  useEffect(() => {
    const loadRecentlyViewed = async () => {
      const data = await getRecentlyViewed();
      setPlaces(data || []);
    };

    if (!propPlaces) {
      loadRecentlyViewed();
    } else {
      setPlaces(propPlaces);
    }

    window.addEventListener('recentlyViewedUpdated', loadRecentlyViewed);

    return () => {
      window.removeEventListener('recentlyViewedUpdated', loadRecentlyViewed);
    };
  }, [propPlaces]);

  if (!places || places.length === 0) return null;

  return (
    <section
      style={{
        maxWidth: '1200px',
        margin: '3rem auto',
        padding: '0 1.5rem'
      }}
    >
      {/* Section Heading */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.35rem'
          }}
        >
          <Clock size={20} color="#C85A17" />
          <h2
            style={{
              margin: 0,
              fontFamily: 'serif',
              fontSize: '1.8rem',
              color: '#3D2418'
            }}
          >
            {tRec.title || "Recently Viewed"}
          </h2>
        </div>

        <p style={{ margin: 0, color: '#6B625C' }}>
          {tRec.subtitle || "Pick up where you left off"}
        </p>
      </div>

      {/* Horizontal Scroll Row */}
      <div
        style={{
          display: 'flex',
          gap: '1.25rem',
          overflowX: 'auto',
          paddingBottom: '1rem'
        }}
      >
        {places.map((place) => {
          const translatedPlace = getTranslatedSite(place, currentLanguage) || place;
          return (
            <div
              key={place.place_id || place.id}
              onClick={() => onSelect && onSelect(place)}
              style={{
                minWidth: '250px',
                maxWidth: '250px',
                background: '#FFFFFF',
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid #E8DDD3',
                cursor: 'pointer',
                flexShrink: 0,
                boxShadow: '0 4px 12px rgba(0,0,0,0.06)'
              }}
            >
              <img
                src={translatedPlace.image || place.image}
                alt={translatedPlace.name || place.name}
                loading="lazy"
                decoding="async"
                style={{
                  width: '100%',
                  height: '150px',
                  objectFit: 'cover'
                }}
              />

              <div style={{ padding: '0.9rem' }}>
                <h3
                  style={{
                    margin: '0 0 0.4rem',
                    fontSize: '1rem',
                    color: '#3D2418'
                  }}
                >
                  {translatedPlace.name || place.place_name || place.name}
                </h3>

                {(translatedPlace.location || place.location) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      color: '#786F68',
                      fontSize: '0.8rem'
                    }}
                  >
                    <MapPin size={14} />
                    {translatedPlace.location || place.location}
                  </div>
                )}

                <div
                  style={{
                    marginTop: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    color: '#C85A17',
                    fontSize: '0.85rem',
                    fontWeight: 600
                  }}
                >
                  {tRec.exploreAgain || "Explore again"} <ArrowRight size={15} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
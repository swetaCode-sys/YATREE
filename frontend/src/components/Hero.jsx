import React, { useState, useEffect } from 'react';
import { Compass, MapPin, Scan, Sparkles, Award, ShieldCheck, Languages, Mic } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { HERITAGE_SITES } from '../data/heritageData';
import { getTranslatedSite } from '../utils/translateSite';

export default function Hero({ onExploreClick, onMapClick, onScanClick, onLiveTranslationClick, onSelectSite, featuredSite, currentLanguage = 'en', carouselSites: propCarouselSites }) {
  const t = getTranslation(currentLanguage, 'hero');

  // Reusable list of carousel sites from existing heritage data
  const carouselSites = propCarouselSites || HERITAGE_SITES || [];
  const [currentIndex, setCurrentIndex] = useState(0);

  // Automatically slide to next heritage image every 5 seconds (5000 ms)
  useEffect(() => {
    if (!carouselSites || carouselSites.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % carouselSites.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [carouselSites]);

  // Get current active site data and translate according to current language
  const rawCurrentSite = carouselSites[currentIndex] || featuredSite || carouselSites[0];
  const currentSite = getTranslatedSite(rawCurrentSite, currentLanguage) || rawCurrentSite;

  return (
    <section className="hero">
      <div className="container">
        <div className="hero-grid">
          {/* Left Text Content */}
          <div>
            <div className="hero-tag">
              <Sparkles size={16} />
              <span>{t.tag || "EXPLORE THE TREASURES OF INDIA"}</span>
            </div>

            <h1 className="hero-title">
              {t.title1 || "Discover India's Timeless"} <span className="text-gradient-saffron">{t.title2 || "Heritage & Culture"}</span>
            </h1>

            <p className="hero-description">
              {t.subtitle || "Journey through centuries of majestic architecture, sacred temples, ancient cave monuments, and rich cultural traditions across the subcontinent."}
            </p>

            <div className="hero-cta-group" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button className="btn btn-primary" onClick={onExploreClick}>
                <Compass size={18} />
                {t.btnExplore || "Explore Heritage Sites"}
              </button>
              <button className="btn btn-outline" onClick={onMapClick}>
                <MapPin size={18} />
                {t.btnMap || "View Interactive Map"}
              </button>
              <button className="btn scan-monument-btn" onClick={onScanClick}>
                <Scan size={18} />
                {t.btnScan || "Scan Monument"}
              </button>
              <button 
                className="btn live-translation-btn" 
                onClick={onLiveTranslationClick} 
                style={{
                  background: 'linear-gradient(135deg, #D4AF37, #F59E0B)',
                  color: '#1A0C0B',
                  border: '1px solid #D4AF37',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(212, 175, 55, 0.35)',
                  cursor: 'pointer',
                  borderRadius: '9999px',
                  padding: '0.75rem 1.4rem',
                  transition: 'all 0.2s ease',
                }}
              >
                <Languages size={18} />
                <span>{t.btnLiveTranslation || "Live Translation"}</span>
              </button>
            </div>

            <div className="hero-stats-mini">
              <div>
                <div className="stat-item-number">42+</div>
                <div className="stat-item-label">{t.unescoSites || "UNESCO World Sites"}</div>
              </div>
              <div>
                <div className="stat-item-number">3,000+</div>
                <div className="stat-item-label">{t.yearsHistory || "Years of History"}</div>
              </div>
              <div>
                <div className="stat-item-number">28</div>
                <div className="stat-item-label">{t.statesMapped || "States & UTs Mapped"}</div>
              </div>
            </div>
          </div>

          {/* Right Hero Image Card Carousel */}
          <div className="hero-media-wrapper">
            <div 
              className="hero-main-image-card" 
              onClick={() => onSelectSite && onSelectSite(rawCurrentSite)} 
              style={{ cursor: 'pointer', position: 'relative', overflow: 'hidden', height: '480px' }}
            >
              {/* Smooth Horizontal Sliding Track */}
              <div 
                style={{
                  display: 'flex',
                  width: '100%',
                  height: '100%',
                  transform: `translateX(-${currentIndex * 100}%)`,
                  transition: 'transform 900ms ease-in-out'
                }}
              >
                {carouselSites.map((siteItem, idx) => {
                  const s = getTranslatedSite(siteItem, currentLanguage) || siteItem;
                  return (
                    <div 
                      key={siteItem.id || idx}
                      style={{
                        width: '100%',
                        height: '100%',
                        flexShrink: 0,
                        position: 'relative'
                      }}
                    >
                      <img 
                        src={s.image || "/images/Konark_temple.jpg (2).jpg"} 
                        alt={s.name || "Heritage Site"} 
                        className="hero-main-image"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Overlay Matching Active Slide */}
              <div className="hero-image-overlay" style={{ transition: 'opacity 0.4s ease-in-out' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  {currentSite?.unescoStatus && (
                    <span className="badge badge-unesco">
                      <Award size={13} /> {t.unescoBadge || "UNESCO World Heritage"}
                    </span>
                  )}
                  {currentSite?.architectureStyle && (
                    <span className="badge badge-category">{currentSite.architectureStyle}</span>
                  )}
                </div>
                <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', marginBottom: '0.25rem' }}>
                  {currentSite?.name || "Konark Sun Temple"}
                </h3>
                <div style={{ fontSize: '0.88rem', color: '#D4C7B8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <MapPin size={14} color="#D4AF37" />
                  {currentSite?.location || "Konark, Puri District, Odisha"}
                </div>
              </div>

              {/* Carousel Indicators */}
              <div style={{
                position: 'absolute',
                top: '0.75rem',
                right: '0.75rem',
                display: 'flex',
                gap: '0.3rem',
                zIndex: 10,
                background: 'rgba(0, 0, 0, 0.4)',
                backdropFilter: 'blur(4px)',
                padding: '0.3rem 0.55rem',
                borderRadius: '12px'
              }}>
                {carouselSites.map((site, idx) => (
                  <div 
                    key={site.id || idx}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(idx);
                    }}
                    style={{
                      width: idx === currentIndex ? '14px' : '6px',
                      height: '6px',
                      borderRadius: '3px',
                      background: idx === currentIndex ? '#FFD700' : 'rgba(255, 255, 255, 0.5)',
                      transition: 'all 0.3s ease',
                      cursor: 'pointer'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Floating Info Pill */}
            <div className="hero-floating-card glass-panel" style={{ background: 'white' }}>
              <div style={{ background: 'rgba(212, 175, 55, 0.15)', padding: '0.5rem', borderRadius: '50%', color: '#B45309' }}>
                <ShieldCheck size={24} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#2A1E17' }}>{t.digitalPreservation || "Digital Preservation"}</div>
                <div style={{ fontSize: '0.78rem', color: '#6B5E55' }}>{t.archiving || "3D Scan & Historical Archiving"}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

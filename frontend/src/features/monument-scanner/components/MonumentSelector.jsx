import React, { useState, useRef } from 'react';
import { Landmark, Sparkles, Box, Check, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function MonumentSelector({ monuments = [], activeMonumentId = '', onSelectMonument }) {
  const [searchQuery, setSearchQuery] = useState('');
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -220, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 220, behavior: 'smooth' });
    }
  };

  const filteredMonuments = monuments.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.location?.toLowerCase().includes(q) ||
      m.style?.toLowerCase().includes(q) ||
      m.subtitle?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="monument-selector-container">
      <div className="selector-header">
        <div className="selector-title">
          <Landmark size={15} className="gold-icon" />
          <span>EXPLORE HERITAGE ARCHIVES</span>
        </div>
        
        {/* Arrow Navigation Controls */}
        <div className="selector-arrow-controls">
          <button onClick={scrollLeft} className="arrow-nav-btn" title="Previous monument" aria-label="Previous monument">
            <ChevronLeft size={18} />
          </button>
          <button onClick={scrollRight} className="arrow-nav-btn" title="Next monument" aria-label="Next monument">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="selector-search-bar">
        <Search size={15} className="search-icon" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search monuments, locations, or architecture..."
          className="selector-search-input"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery('')} className="search-clear-btn" title="Clear search">
            <X size={14} />
          </button>
        )}
      </div>

      {/* Cards Slider Container with Arrow Navigation */}
      {filteredMonuments.length > 0 ? (
        <div className="cards-slider-wrapper">
          <div className="monument-cards-scroll" ref={scrollRef}>
            {filteredMonuments.map((m) => {
              const isActive = m.id === activeMonumentId;
              const isAR = m.arAvailable && m.arStatus === 'ready';

              return (
                <button
                  key={m.id}
                  onClick={() => onSelectMonument?.(m)}
                  className={`monument-thumb-card ${isActive ? 'active' : ''}`}
                >
                  <div className="thumb-image-container">
                    <img src={m.previewImage || m.images?.[0]} alt={m.name} className="thumb-img" />
                    <div className="thumb-gradient" />
                    
                    {/* Status Badge */}
                    <div className={`thumb-badge ${isAR ? 'badge-ar' : 'badge-preview'}`}>
                      {isAR ? (
                        <>
                          <Sparkles size={10} />
                          <span>AR READY</span>
                        </>
                      ) : (
                        <>
                          <Box size={10} />
                          <span>3D STUDIO</span>
                        </>
                      )}
                    </div>

                    {isActive && (
                      <div className="active-checkmark">
                        <Check size={12} />
                      </div>
                    )}
                  </div>

                  <div className="thumb-info">
                    <span className="thumb-title">{m.name}</span>
                    <span className="thumb-sub">{m.period || m.historicalPeriod}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="search-empty-state">
          <span>No heritage subject matching "{searchQuery}"</span>
        </div>
      )}
    </div>
  );
}




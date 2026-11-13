import React from 'react';
import { MapPin, Heart, ArrowRight, Award, Calendar, Accessibility, Users } from 'lucide-react';
import { getTranslatedSite } from '../utils/translateSite';
import { getTranslation } from '../data/translations';
import { getDominantCrowdStatus } from '../utils/crowdReportStore';
import { addRecentlyViewed } from '../services/recentlyViewed';

export default function HeritageCard({ site: rawSite, onSelect, onSelectSite, isWishlisted, onToggleWishlist, currentLanguage = 'en' }) {
  const site = getTranslatedSite(rawSite, currentLanguage) || rawSite;
  const tCard = getTranslation(currentLanguage, 'card');
  const handleSelect = onSelect || onSelectSite;
  const crowdStatus = site ? getDominantCrowdStatus(site.id, site.crowdStatus) : null;

  return (
    <div className="heritage-card">
      <div className="heritage-card-media">
        <img 
          src={site.image} 
          alt={site.name} 
          className="heritage-card-img"
          onError={(e) => {
            e.target.src = "https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&w=1000&q=80";
          }}
        />
        <div className="heritage-card-badges">
          {site.unescoStatus && (
            <span className="badge badge-unesco" style={{ fontSize: '0.7rem', padding: '0.18rem 0.55rem', gap: '0.25rem' }}>
              <Award size={11} /> {tCard.unescoSite || "UNESCO Site"}
            </span>
          )}
          {crowdStatus && (
            <span className="badge" style={{
              background: !crowdStatus.hasUserReports
                ? 'rgba(107, 94, 85, 0.85)'
                : (crowdStatus.level === 'high' || crowdStatus.level === 'very_high')
                ? 'rgba(220, 38, 38, 0.85)' 
                : crowdStatus.level === 'moderate' 
                ? 'rgba(217, 119, 6, 0.85)' 
                : 'rgba(5, 150, 105, 0.85)',
              color: '#FFFFFF',
              fontSize: '0.7rem',
              padding: '0.18rem 0.55rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              backdropFilter: 'blur(4px)'
            }}>
              <Users size={11} />
              {!crowdStatus.hasUserReports
                ? "No recent reports"
                : (crowdStatus.level === 'high' || crowdStatus.level === 'very_high')
                ? (crowdStatus.level === 'very_high' ? "Very Crowded" : (tCard.highCrowd || "High Crowd")) 
                : crowdStatus.level === 'moderate' 
                ? (tCard.moderateCrowd || "Moderate Crowd") 
                : (tCard.lowCrowd || "Low Crowd")}
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          className={`wishlist-toggle-btn ${isWishlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(site);
          }}
          title={isWishlisted ? (tCard.removeWishlist || "Remove from Wishlist") : (tCard.addWishlist || "Save to Travel Wishlist")}
          aria-label="Wishlist Button"
        >
          <Heart size={18} fill={isWishlisted ? "#DC2626" : "none"} />
        </button>
      </div>

      <div className="heritage-card-content">
        <div className="heritage-card-location" style={{ color: '#FFFFFF' }}>
          <MapPin size={14} color="#FFFFFF" />
          <span style={{ color: '#FFFFFF' }}>{site.location}</span>
        </div>

        <h3 className="heritage-card-title" style={{ color: '#FFFFFF' }}>{site.name}</h3>

        {/* Compact Metadata Row: Category & Accessible Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
          <span className="badge badge-category" style={{ fontSize: '0.7rem', padding: '0.18rem 0.55rem', color: '#FFFFFF' }}>
            {site.category}
          </span>
          {site.accessibility?.wheelchairAccess && (
            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.85)', color: '#FFFFFF', fontSize: '0.7rem', padding: '0.18rem 0.55rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
              <Accessibility size={11} /> {tCard.accessible || "Accessible"}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#FFFFFF', marginBottom: '0.75rem' }}>
          <Calendar size={13} color="#FFFFFF" />
          <span style={{ color: '#FFFFFF' }}>{site.builtCentury || site.historicalPeriod}</span>
        </div>

        <p className="heritage-card-desc">{site.shortDescription}</p>

        <div className="heritage-card-footer">
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#FFFFFF' }}>
            {site.architectureStyle}
          </span>

          <button 
            className="btn btn-outline" 
            style={{ padding: '0.45rem 1rem', fontSize: '0.85rem', color: '#FFFFFF', borderColor: 'rgba(255, 255, 255, 0.4)' }}
            onClick={async () => { await addRecentlyViewed(rawSite);
              handleSelect && handleSelect(rawSite);
            }}
          >
            {tCard.exploreBtn || "Explore"}
            <ArrowRight size={14} color="#FFFFFF" />
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { 
  X, MapPin, Award, Calendar, Landmark, Crown, ShieldCheck, 
  Heart, Share2, CheckCircle2, Navigation, Plane, Train, Clock, Ticket,
  Car, Route, Loader2, AlertCircle, Footprints, Accessibility, Armchair, ParkingSquare, Bath,
  Users, Activity, TrendingUp, AlertTriangle, ExternalLink, MessageSquare,
  ShoppingBag, Utensils, Tag, Store, Coffee
} from 'lucide-react';
import { getTranslatedSite } from '../utils/translateSite';
import { getTranslation } from '../data/translations';
import { fetchOSRMRoute } from '../utils/routingApi';
import CrowdReport from './CrowdReport';
import { getDominantCrowdStatus } from '../utils/crowdReportStore';

export default function HeritageDetailsModal({ site: rawSite, onClose, isWishlisted, onToggleWishlist, onShare, onOpenReviews, currentLanguage = 'en' }) {
  const [selectedGalleryImg, setSelectedGalleryImg] = useState(null);

  const site = getTranslatedSite(rawSite, currentLanguage) || rawSite;
  const tModal = getTranslation(currentLanguage, 'modal');

  const [liveCrowdStatus, setLiveCrowdStatus] = useState(() => 
    site ? getDominantCrowdStatus(site.id, site.crowdStatus) : site?.crowdStatus
  );

  const handleReportSubmitted = () => {
    if (site) {
      setLiveCrowdStatus(getDominantCrowdStatus(site.id, site.crowdStatus));
    }
  };

  // OSRM Transportation Panel State
  const [routeInfo, setRouteInfo] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const [routeErr, setRouteErr] = useState(null);
  const [userCoords, setUserCoords] = useState(null);
  const [travelMode, setTravelMode] = useState('driving'); // 'driving' | 'foot'

  if (!site) return null;

  const handleCalculateModalRoute = (mode = travelMode) => {
    if (userCoords) {
      fetchRouteWithCoords(userCoords, mode);
      return;
    }

    if (!navigator.geolocation) {
      setRouteErr("Geolocation is not supported by your browser");
      return;
    }

    setIsRouting(true);
    setRouteErr(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        fetchRouteWithCoords(coords, mode);
      },
      (err) => {
        setIsRouting(false);
        setRouteErr("Location access denied or unavailable.");
        console.warn("Geolocation error:", err.message);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleModeToggle = (newMode) => {
    setTravelMode(newMode);
    if (userCoords || routeInfo) {
      handleCalculateModalRoute(newMode);
    }
  };

  const fetchRouteWithCoords = async (coords, mode = travelMode) => {
    if (!site?.latitude || !site?.longitude) {
      setRouteErr("Monument coordinates unavailable.");
      setIsRouting(false);
      return;
    }
    setIsRouting(true);
    setRouteErr(null);

    const result = await fetchOSRMRoute(coords[0], coords[1], site.latitude, site.longitude, mode);
    setIsRouting(false);
    if (result) {
      setRouteInfo(result);
    } else {
      setRouteErr(`Could not calculate ${mode} route via OSRM.`);
      setRouteInfo(null);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content animate-fade-in" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="modal-close-btn" onClick={onClose} aria-label="Close details">
          <X size={20} color="#2A1E17" />
        </button>

        {/* Modal Hero Banner */}
        <div className="modal-hero">
          <img src={site.image} alt={site.name} className="modal-hero-img" />
          <div className="modal-hero-overlay">
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              {site.unescoStatus && (
                <span className="badge badge-unesco">
                  <Award size={13} /> {tModal.unescoSite} ({site.unescoYear})
                </span>
              )}
              <span className="badge badge-category" style={{ color: '#FFFFFF' }}>{site.category}</span>
            </div>
            <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-serif)', marginBottom: '0.35rem' }}>
              {site.name}
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#D4C7B8', fontSize: '0.95rem' }}>
              <MapPin size={16} color="#D4AF37" />
              <span>{site.location}</span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* Quick Action Bar & Metadata Pills */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justify: 'space-between', 
            paddingBottom: '1.5rem', 
            borderBottom: '1px solid var(--border-light)',
            marginBottom: '2rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{tModal.eraCentury}</div>
                <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Calendar size={14} color="#C85A17" />
                  {site.builtCentury || site.historicalPeriod}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{tModal.rulerDynasty}</div>
                <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Crown size={14} color="#D4AF37" />
                  {site.rulerDynasty || "Historic Kingdom"}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{tModal.architecture}</div>
                <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Landmark size={14} color="#C85A17" />
                  {site.architectureStyle}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                className={`btn ${isWishlisted ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onToggleWishlist(site)}
                style={{ padding: '0.55rem 1.25rem', fontSize: '0.88rem' }}
              >
                <Heart size={16} fill={isWishlisted ? '#FFFFFF' : 'none'} />
                {isWishlisted ? tModal.savedInWishlist : tModal.addToWishlist}
              </button>

              {onOpenReviews && (
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    onOpenReviews(site.id);
                    onClose();
                  }}
                  style={{ padding: '0.55rem 1rem', fontSize: '0.88rem', color: '#C85A17', borderColor: 'rgba(200, 90, 23, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  title="Read Reviews / Share Experience"
                >
                  <MessageSquare size={15} />
                  <span>{tModal.readReviewsBtn || "Read Reviews"}</span>
                </button>
              )}

              <button
                className="btn btn-outline"
                onClick={() => {
                  const el = document.getElementById(`marketplace-section-${site.id}`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                style={{ padding: '0.55rem 1rem', fontSize: '0.88rem', color: '#D97706', borderColor: 'rgba(217, 119, 6, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                title="View Local Markets, Souvenirs & Crafts"
              >
                <ShoppingBag size={15} />
                <span>{tModal.marketplaceBtn || "🛍️ Marketplace"}</span>
              </button>

              <button
                className="btn btn-outline"
                onClick={() => {
                  const el = document.getElementById(`food-section-${site.id}`);
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
                style={{ padding: '0.55rem 1rem', fontSize: '0.88rem', color: '#C85A17', borderColor: 'rgba(200, 90, 23, 0.4)', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                title="View Popular Local Dishes & Cuisine"
              >
                <Utensils size={15} />
                <span>{tModal.foodBtn || "🍛 Food"}</span>
              </button>

              <button
                className="btn btn-outline"
                onClick={() => onShare(site)}
                style={{ padding: '0.55rem 0.9rem' }}
                title={tModal.shareLink}
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>

          {/* Historical Narrative */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '0.75rem' }}>
              {tModal.overview}
            </h3>
            <p style={{ color: '#2A1E17', lineHeight: 1.7, fontSize: '1rem', marginBottom: '1rem' }}>
              {site.fullDescription}
            </p>
            <p style={{ color: '#6B5E55', lineHeight: 1.6, fontSize: '0.95rem', background: 'var(--bg-sand-medium)', padding: '1rem 1.25rem', borderRadius: '12px', borderLeft: '4px solid #C85A17' }}>
              <strong>{tModal.culturalSignificance}</strong> {site.historicalSignificance}
            </p>
          </div>

          {/* Timeline of History */}
          {site.timeline && site.timeline.length > 0 && (
            <div style={{ marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Clock size={20} color="#C85A17" />
                {tModal.timeline}
              </h3>
              <div className="timeline-container">
                {site.timeline.map((step, idx) => (
                  <div key={idx} className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div style={{ fontWeight: 700, color: '#C85A17', fontSize: '0.9rem', marginBottom: '0.2rem' }}>
                      {step.year}
                    </div>
                    <div style={{ color: '#2A1E17', fontSize: '0.92rem' }}>
                      {step.event}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Architectural Highlights */}
          {site.architecturalHighlights && site.architecturalHighlights.length > 0 && (
            <div style={{ marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '1rem' }}>
                {tModal.highlights}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {site.architecturalHighlights.map((hl, idx) => (
                  <div key={idx} style={{ background: 'white', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', gap: '0.75rem' }}>
                    <ShieldCheck size={20} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontSize: '0.9rem', color: '#2A1E17', lineHeight: 1.5 }}>{hl}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Image Gallery */}
          {site.gallery && site.gallery.length > 0 && (
            <div style={{ marginBottom: '2.5rem' }}>
              <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '1rem' }}>
                {tModal.gallery}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                {site.gallery.map((imgUrl, idx) => (
                  <img
                    key={idx}
                    src={encodeURI(imgUrl)}
                    alt={`${site.name} view ${idx + 1}`}
                    style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '12px', cursor: 'pointer', border: '1px solid var(--border-light)', transition: 'transform 0.2s ease' }}
                    onClick={() => setSelectedGalleryImg(imgUrl)}
                    onError={(e) => {
                      e.target.src = site.image || "https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&w=1000&q=80";
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Important Facts List */}
          {site.importantFacts && (
            <div style={{ marginBottom: '2.5rem', background: 'rgba(212, 175, 55, 0.08)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#B45309', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} color="#D97706" />
                {tModal.facts}
              </h3>
              <ul style={{ paddingLeft: '1.25rem', color: '#2A1E17', fontSize: '0.92rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {site.importantFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Local Marketplace & Souvenirs Panel */}
          {site.marketplace && (
            <div id={`marketplace-section-${site.id}`} style={{
              marginBottom: '2.5rem',
              background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.06), rgba(212, 175, 55, 0.08))',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(217, 119, 6, 0.35)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.35rem 0' }}>
                  <ShoppingBag size={22} color="#D97706" />
                  <span>{site.marketplace.title || (tModal.marketplaceTitle || "Local Marketplace & Souvenirs")}</span>
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#6B5E55', margin: 0 }}>
                  Popular local bazaars, authentic handicrafts, traditional art, and souvenirs visitors can buy near this heritage site.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                {/* Popular Souvenirs & Crafts */}
                <div style={{ background: 'white', padding: '1.1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#B45309', textTransform: 'uppercase', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Tag size={15} /> Authentic Items & Souvenirs
                  </div>
                  <ul style={{ paddingLeft: '1.1rem', margin: 0, fontSize: '0.88rem', color: '#2A1E17', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {site.marketplace.souvenirs?.map((item, idx) => (
                      <li key={idx}><strong>{item}</strong></li>
                    ))}
                  </ul>
                </div>

                {/* Local Bazaars & Markets */}
                <div style={{ background: 'white', padding: '1.1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#C85A17', textTransform: 'uppercase', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Store size={15} /> Famous Bazaars & Markets
                  </div>
                  <ul style={{ paddingLeft: '1.1rem', margin: 0, fontSize: '0.88rem', color: '#2A1E17', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {site.marketplace.markets?.map((mkt, idx) => (
                      <li key={idx}>{mkt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {site.marketplace.shoppingNotes && (
                <div style={{ fontSize: '0.88rem', color: '#6B5E55', background: 'white', padding: '0.85rem 1rem', borderRadius: '10px', borderLeft: '4px solid #D97706', lineHeight: 1.5 }}>
                  <strong>💡 Local Shopping Tip:</strong> {site.marketplace.shoppingNotes}
                </div>
              )}
            </div>
          )}

          {/* Local Food & Cuisine Panel */}
          {site.food && (
            <div id={`food-section-${site.id}`} style={{
              marginBottom: '2.5rem',
              background: 'linear-gradient(135deg, rgba(200, 90, 23, 0.06), rgba(217, 119, 6, 0.08))',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(200, 90, 23, 0.35)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.35rem 0' }}>
                  <Utensils size={22} color="#C85A17" />
                  <span>{site.food.title || (tModal.foodTitle || "Popular Local Foods & Cuisine")}</span>
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#6B5E55', margin: 0 }}>
                  Recommended traditional dishes, iconic food specialties, and regional delicacies associated with this heritage location.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                {/* Popular Dishes */}
                <div style={{ background: 'white', padding: '1.1rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#C85A17', textTransform: 'uppercase', marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Utensils size={15} /> Must-Try Regional Dishes
                  </div>
                  <ul style={{ paddingLeft: '1.1rem', margin: 0, fontSize: '0.88rem', color: '#2A1E17', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    {site.food.dishes?.map((dish, idx) => (
                      <li key={idx}><strong>{dish}</strong></li>
                    ))}
                  </ul>
                </div>

                {/* Specialty & Dining Info */}
                <div style={{ background: 'white', padding: '1.1rem', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#B45309', textTransform: 'uppercase', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Coffee size={15} /> Culinary Specialty
                    </div>
                    <div style={{ fontSize: '0.88rem', color: '#2A1E17', lineHeight: 1.5 }}>
                      {site.food.specialty}
                    </div>
                  </div>

                  {site.food.diningSpots && (
                    <div style={{ fontSize: '0.82rem', color: '#6B5E55', background: 'var(--bg-sand-medium)', padding: '0.6rem 0.85rem', borderRadius: '8px' }}>
                      <strong>📍 Recommended Food Spots:</strong> {site.food.diningSpots}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Transportation & Road Route Panel */}
          <div style={{
            marginBottom: '2rem',
            background: 'linear-gradient(135deg, rgba(200, 90, 23, 0.06), rgba(212, 175, 55, 0.08))',
            padding: '1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(212, 175, 55, 0.35)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                <Car size={20} color="#C85A17" />
                {tModal.transportTitle || "Transportation & Route Details"}
              </h3>

              {/* Mode Selection Pills & Action Button */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', background: 'white', border: '1px solid var(--border-light)', borderRadius: '8px', padding: '0.2rem' }}>
                  <button
                    onClick={() => handleModeToggle('driving')}
                    style={{
                      background: travelMode === 'driving' ? 'linear-gradient(135deg, #C85A17, #9A3412)' : 'transparent',
                      color: travelMode === 'driving' ? '#FFFFFF' : '#6B5E55',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.25rem 0.6rem',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <Car size={13} />
                    <span>{tModal.driving || "Driving"}</span>
                  </button>
                  <button
                    onClick={() => handleModeToggle('foot')}
                    style={{
                      background: travelMode === 'foot' ? 'linear-gradient(135deg, #C85A17, #9A3412)' : 'transparent',
                      color: travelMode === 'foot' ? '#FFFFFF' : '#6B5E55',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.25rem 0.6rem',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                  >
                    <Footprints size={13} />
                    <span>{tModal.walking || "Walking"}</span>
                  </button>
                </div>

                {!routeInfo && (
                  <button
                    className="btn"
                    onClick={() => handleCalculateModalRoute(travelMode)}
                    disabled={isRouting}
                    style={{
                      padding: '0.45rem 1rem',
                      fontSize: '0.85rem',
                      background: 'linear-gradient(135deg, #C85A17, #9A3412)',
                      color: '#FAF6EE',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      borderRadius: '8px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    <Route size={15} />
                    {isRouting ? (tModal.calculatingRoute || "Calculating...") : (tModal.showRoute || "Show Route")}
                  </button>
                )}
              </div>
            </div>

            {/* Loading State */}
            {isRouting && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#B45309', padding: '0.85rem 1rem', background: 'white', borderRadius: '10px', fontSize: '0.9rem', border: '1px solid var(--border-light)' }}>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                <span>{tModal.calculatingRoute || `Calculating ${travelMode} directions & travel time via OSRM...`}</span>
              </div>
            )}

            {/* Error State */}
            {routeErr && !isRouting && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#DC2626', padding: '0.85rem 1rem', background: '#FEF2F2', borderRadius: '10px', fontSize: '0.88rem', border: '1px solid #FCA5A5' }}>
                <AlertCircle size={16} />
                <span>{routeErr}</span>
              </div>
            )}

            {/* Calculated Route Info Metrics */}
            {routeInfo && !isRouting && (
              <div style={{ background: 'white', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(200, 90, 23, 0.1)', color: '#C85A17', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {routeInfo.mode === 'foot' ? <Footprints size={20} /> : <Car size={20} />}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>{tModal.roadDistance || "Route Distance"}</div>
                      <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '1.15rem' }}>{routeInfo.distanceKm} km</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.15)', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Clock size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>{tModal.estDrivingTime || "Est. Travel Time"}</div>
                      <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '1.15rem' }}>{routeInfo.durationText}</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(212, 175, 55, 0.15)', color: '#B45309', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Navigation size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>Travel Mode</div>
                      <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '0.92rem', textTransform: 'capitalize' }}>
                        {routeInfo.mode === 'foot' ? 'Walking 🚶' : 'Driving 🚗'}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-outline"
                    onClick={() => { setRouteInfo(null); setRouteErr(null); }}
                    style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
                  >
                    <X size={14} /> Clear Route
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Accessibility & Mobility Information Panel */}
          {site.accessibility && (
            <div style={{
              marginBottom: '2rem',
              background: 'white',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Accessibility size={20} color="#C85A17" />
                {tModal.accessibilityTitle || "Accessibility & Mobility Information"}
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                {/* Wheelchair Access */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', borderRadius: '12px', background: site.accessibility.wheelchairAccess ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.06)', border: site.accessibility.wheelchairAccess ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <Accessibility size={22} color={site.accessibility.wheelchairAccess ? '#059669' : '#DC2626'} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2A1E17' }}>{tModal.wheelchairAccess || "Wheelchair Access"}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: site.accessibility.wheelchairAccess ? '#059669' : '#DC2626' }}>
                      {site.accessibility.wheelchairAccess ? `✓ ${tModal.accessible || "Available"}` : `✗ Not Fully Ramped`}
                    </div>
                  </div>
                </div>

                {/* Step-Free Entrance */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', borderRadius: '12px', background: site.accessibility.stepFreeEntrance ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)', border: site.accessibility.stepFreeEntrance ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)' }}>
                  <Footprints size={22} color={site.accessibility.stepFreeEntrance ? '#059669' : '#D97706'} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2A1E17' }}>{tModal.stepFreeEntrance || "Step-Free Entrance"}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: site.accessibility.stepFreeEntrance ? '#059669' : '#D97706' }}>
                      {site.accessibility.stepFreeEntrance ? `✓ ${tModal.accessible || "Available"}` : `⚠️ ${tModal.partialAccess || "Partial / Steps"}`}
                    </div>
                  </div>
                </div>

                {/* Accessible Restrooms */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', borderRadius: '12px', background: site.accessibility.accessibleToilets ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.06)', border: site.accessibility.accessibleToilets ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <Bath size={22} color={site.accessibility.accessibleToilets ? '#059669' : '#DC2626'} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2A1E17' }}>{tModal.accessibleToilets || "Accessible Restrooms"}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: site.accessibility.accessibleToilets ? '#059669' : '#DC2626' }}>
                      {site.accessibility.accessibleToilets ? `✓ ${tModal.accessible || "Available"}` : `✗ Not Available`}
                    </div>
                  </div>
                </div>

                {/* Accessible Parking */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', borderRadius: '12px', background: site.accessibility.accessibleParking ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.06)', border: site.accessibility.accessibleParking ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <ParkingSquare size={22} color={site.accessibility.accessibleParking ? '#059669' : '#DC2626'} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2A1E17' }}>{tModal.accessibleParking || "Accessible Parking"}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: site.accessibility.accessibleParking ? '#059669' : '#DC2626' }}>
                      {site.accessibility.accessibleParking ? `✓ ${tModal.accessible || "Available"}` : `✗ Limited`}
                    </div>
                  </div>
                </div>

                {/* Seating & Rest Areas */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.85rem', borderRadius: '12px', background: site.accessibility.restSeatingAreas ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.06)', border: site.accessibility.restSeatingAreas ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.2)' }}>
                  <Armchair size={22} color={site.accessibility.restSeatingAreas ? '#059669' : '#DC2626'} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#2A1E17' }}>{tModal.restSeatingAreas || "Rest & Seating Areas"}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: site.accessibility.restSeatingAreas ? '#059669' : '#DC2626' }}>
                      {site.accessibility.restSeatingAreas ? `✓ ${tModal.accessible || "Available"}` : `✗ Limited Benches`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobility & Visitor Notes */}
              {site.accessibility.notes && (
                <div style={{ fontSize: '0.88rem', color: '#6B5E55', background: 'var(--bg-sand-medium)', padding: '0.85rem 1rem', borderRadius: '10px', borderLeft: '4px solid #C85A17', lineHeight: 1.5 }}>
                  <strong>{tModal.mobilityNotes || "Mobility & Visitor Notes"}:</strong> {site.accessibility.notes}
                </div>
              )}
            </div>
          )}

          {/* Site Capacity & Live Crowd Status Panel */}
          {(liveCrowdStatus || site.crowdStatus) && (() => {
            const crowd = liveCrowdStatus || site.crowdStatus;
            const hasReports = crowd.hasUserReports !== false && crowd.totalReports !== 0;
            const isVeryHigh = crowd.level === 'very_high';
            const isHigh = crowd.level === 'high' || isVeryHigh;
            const isMod = crowd.level === 'moderate';
            
            let levelLabel = hasReports ? (crowd.label || "Low Crowd") : "No recent reports";
            if (hasReports && !crowd.label) {
              levelLabel = isHigh ? (tModal.highCrowdLabel || "High Crowd") : isMod ? (tModal.moderateCrowdLabel || "Moderate Crowd") : (tModal.lowCrowdLabel || "Low Crowd");
            }

            const levelBgColor = !hasReports ? '#6B5E55' : isVeryHigh ? '#DC2626' : isHigh ? '#EA580C' : isMod ? '#D97706' : '#059669';

            return (
              <div style={{
                marginBottom: '2rem',
                background: 'white',
                padding: '1.5rem',
                borderRadius: '16px',
                border: '1px solid var(--border-light)',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
                    <Users size={20} color="#C85A17" />
                    {tModal.crowdTitle || "Site Capacity & Live Crowd Status"}
                  </h3>
                  <span style={{ fontSize: '0.78rem', color: '#6B5E55', background: 'var(--bg-sand-medium)', padding: '0.25rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>
                    {hasReports ? crowd.lastUpdated : "No recent reports"}
                  </span>
                </div>

                {/* Occupancy Bar */}
                <div style={{ marginBottom: '1.25rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                    <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#2A1E17', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Activity size={16} color={levelBgColor} />
                      {tModal.occupancyRate || "Occupancy Rate"}: {hasReports ? `${crowd.percentage}%` : "No recent reports"}
                    </span>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      color: 'white',
                      background: levelBgColor
                    }}>
                      {levelLabel}
                    </span>
                  </div>

                  <div style={{ height: '10px', background: 'rgba(200, 90, 23, 0.12)', borderRadius: '9999px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: hasReports ? `${crowd.percentage}%` : '0%',
                      borderRadius: '9999px',
                      background: crowd.percentage > 75 
                        ? 'linear-gradient(90deg, #F59E0B, #DC2626)' 
                        : crowd.percentage > 40 
                        ? 'linear-gradient(90deg, #10B981, #F59E0B)' 
                        : 'linear-gradient(90deg, #34D399, #10B981)',
                      transition: 'width 0.5s ease'
                    }}></div>
                  </div>
                </div>

                {/* Metrics Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                  <div style={{ background: 'var(--bg-sand-medium)', padding: '0.9rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>{tModal.currentVisitors || "Live Visitor Load"}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#2A1E17' }}>{hasReports ? crowd.currentVisitors.toLocaleString() : '0'} <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#6B5E55' }}>visitors</span></div>
                  </div>

                  <div style={{ background: 'var(--bg-sand-medium)', padding: '0.9rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontSize: '0.75rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>{tModal.maxCapacity || "Max Capacity Limit"}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#2A1E17' }}>{crowd.maxCapacity.toLocaleString()} <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#6B5E55' }}>max capacity</span></div>
                  </div>
                </div>

                {/* Timing & Peak Hour Guidelines */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                  <div style={{ background: 'rgba(16, 185, 129, 0.08)', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                    <div style={{ fontSize: '0.78rem', color: '#047857', fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <Clock size={14} /> {tModal.recommendedTime || "Recommended Visit Window"}
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#065F46' }}>
                      {crowd.recommendedVisitingTime || site.crowdStatus?.recommendedVisitingTime}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(239, 68, 68, 0.06)', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                    <div style={{ fontSize: '0.78rem', color: '#B91C1C', fontWeight: 700, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <AlertTriangle size={14} /> {tModal.peakHours || "Peak Busy Hours"}
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#991B1B' }}>
                      {crowd.peakHours || site.crowdStatus?.peakHours}
                    </div>
                  </div>
                </div>

                {/* Crowd Reporting Option */}
                <CrowdReport siteId={site.id} onReportSubmitted={handleReportSubmitted} currentLanguage={currentLanguage} />
              </div>
            );
          })()}

          {/* Plan Your Visit */}
          {site.visitInfo && (
            <div style={{ background: 'var(--bg-sand-medium)', padding: '1.75rem', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
              <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Navigation size={20} color="#C85A17" />
                {tModal.planVisit}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600 }}>{tModal.bestSeason}</div>
                  <div style={{ fontWeight: 600, color: '#2A1E17', fontSize: '0.92rem' }}>{site.visitInfo.bestSeason}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Plane size={13} /> {tModal.nearestAirport}
                  </div>
                  <div style={{ fontWeight: 600, color: '#2A1E17', fontSize: '0.92rem' }}>{site.visitInfo.nearestAirport}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Train size={13} /> {tModal.nearestRailway}
                  </div>
                  <div style={{ fontWeight: 600, color: '#2A1E17', fontSize: '0.92rem' }}>{site.visitInfo.nearestRailway}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: '#6B5E55', textTransform: 'uppercase', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Ticket size={13} /> {tModal.entryFee}
                  </div>
                  <div style={{ fontWeight: 600, color: '#2A1E17', fontSize: '0.92rem' }}>{site.visitInfo.entryFee}</div>
                </div>
              </div>
            </div>
          )}

          {/* Verified Sources & Data Attribution Panel */}
          {site.verifiedSources && site.verifiedSources.length > 0 && (
            <div style={{
              marginTop: '2rem',
              background: 'white',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid var(--border-light)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.3rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0 0 0.35rem 0' }}>
                  <ShieldCheck size={22} color="#059669" />
                  {tModal.verifiedSourcesTitle || "Verified Sources & Data Attribution"}
                </h3>
                <p style={{ fontSize: '0.86rem', color: '#6B5E55', margin: 0 }}>
                  {tModal.verifiedSubtitle || "Cross-referenced with official archaeological survey archives and government heritage portals."}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                {site.verifiedSources.map((source, index) => (
                  <div 
                    key={index}
                    style={{
                      background: 'var(--bg-sand-medium)',
                      padding: '1rem',
                      borderRadius: '12px',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      flexDirection: 'column',
                      justify: 'space-between',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#C85A17', textTransform: 'uppercase' }}>
                          {source.category}
                        </span>
                        <span style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          color: '#047857',
                          background: 'rgba(16, 185, 129, 0.12)',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '9999px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.2rem'
                        }}>
                          <CheckCircle2 size={11} /> {tModal.officialBadge || "Verified Source"}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#2A1E17', marginBottom: '0.2rem' }}>
                        {source.sourceName}
                      </div>

                      <div style={{ fontSize: '0.78rem', color: '#6B5E55' }}>
                        {tModal.verifiedDate || "Verified"}: <strong>{source.verifiedDate}</strong>
                      </div>
                    </div>

                    {source.sourceUrl && (
                      <a 
                        href={source.sourceUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: '#C85A17',
                          textDecoration: 'none',
                          marginTop: '0.25rem'
                        }}
                      >
                        {tModal.visitOfficialSite || "Visit Official Source"}
                        <ExternalLink size={13} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox for Gallery */}
      {selectedGalleryImg && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }} onClick={() => setSelectedGalleryImg(null)}>
          <img src={encodeURI(selectedGalleryImg)} alt="Gallery zoomed" style={{ maxWidth: '90%', maxHeight: '90vh', borderRadius: '12px' }} />
        </div>
      )}
    </div>
  );
}

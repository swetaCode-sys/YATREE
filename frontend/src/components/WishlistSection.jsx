import React, { useState, useEffect } from 'react';
import HeritageCard from './HeritageCard';
import CommunityPreferences from './CommunityPreferences';
import { fetchRecommendationsApi } from '../data/mockRecommendations';
import { Bookmark, Compass, Heart, Edit3, Sparkles, Printer } from 'lucide-react';
import { getTranslation } from '../data/translations';

export default function WishlistSection({ 
  sites, 
  wishlistIds, 
  onToggleWishlist, 
  onSelectSite, 
  onExploreClick,
  currentLanguage = 'en',
  setToast
}) {
  const tW = getTranslation(currentLanguage, 'wishlist');

  const [userNotes, setUserNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('virasat_travel_notes');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });

  const [activeNoteEditId, setActiveNoteEditId] = useState(null);
  const [tempNoteText, setTempNoteText] = useState("");
  const [apiRecommendedSites, setApiRecommendedSites] = useState([]);
  const [isLoadingApiRecs, setIsLoadingApiRecs] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('virasat_travel_notes', JSON.stringify(userNotes));
    } catch (e) {
      console.error(e);
    }
  }, [userNotes]);

  const handleFindRecommendations = async (preferences) => {
    setIsLoadingApiRecs(true);
    try {
      const response = await fetchRecommendationsApi(preferences);
      if (response && response.recommendedSites) {
        const recIds = response.recommendedSites.map(r => r.siteId);
        const matched = sites.filter(s => recIds.includes(s.id));
        setApiRecommendedSites(matched);
        if (setToast) {
          setToast({ message: `Fetched ${matched.length} backend recommendations!`, type: "success" });
        }
      }
    } catch (e) {
      console.error("API recommendations fetch error:", e);
      if (setToast) {
        setToast({ message: "Failed to fetch recommendations from backend", type: "error" });
      }
    } finally {
      setIsLoadingApiRecs(false);
    }
  };

  // Wishlisted Sites List
  const savedSites = sites.filter(s => wishlistIds.includes(s.id));

  // Recommended Sites (Sites not yet wishlisted)
  const recommendedSites = sites.filter(s => !wishlistIds.includes(s.id)).slice(0, 3);

  const handleSaveNote = (siteId) => {
    setUserNotes(prev => ({
      ...prev,
      [siteId]: tempNoteText
    }));
    setActiveNoteEditId(null);
    setTempNoteText("");
  };

  const handleOpenNoteEditor = (siteId, currentNote) => {
    setActiveNoteEditId(siteId);
    setTempNoteText(currentNote || "");
  };

  return (
    <section style={{ padding: '4rem 0', minHeight: '80vh' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">
            <Bookmark size={15} />
            <span>{tW.tag || "MY HERITAGE WISHLIST"}</span>
          </div>
          <h2 className="section-title">{tW.title || "Your Saved Travel Wishlist"}</h2>
          <p className="section-subtitle">
            {tW.subtitle || "Keep track of historical places you dream of visiting, organize custom travel notes, and plan your heritage journey across India."}
          </p>
        </div>

        {/* API Backend Recommendations Display Section */}
        {apiRecommendedSites.length > 0 && (
          <div style={{ marginBottom: '3rem', padding: '1.75rem 2rem', background: 'linear-gradient(135deg, rgba(200, 90, 23, 0.05), rgba(212, 175, 55, 0.08))', borderRadius: '20px', border: '1px solid #F59E0B' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={20} color="#C85A17" />
                <h3 style={{ fontSize: '1.35rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', margin: 0 }}>
                  {tW.apiRecsTitle || "Personalized Recommendations (API Result)"}
                </h3>
              </div>
              <span style={{ fontSize: '0.78rem', background: '#FEF3C7', color: '#92400E', padding: '0.25rem 0.65rem', borderRadius: '9999px', fontWeight: 600, border: '1px solid #FDE68A' }}>
                {tW.apiResponseTag || "API Response"} • {apiRecommendedSites.length} {tW.sitesCount || "Sites"}
              </span>
            </div>
            <div className="heritage-grid">
              {apiRecommendedSites.map((site) => (
                <HeritageCard
                  key={site.id}
                  site={site}
                  onSelect={onSelectSite}
                  isWishlisted={wishlistIds.includes(site.id)}
                  onToggleWishlist={onToggleWishlist}
                  currentLanguage={currentLanguage}
                />
              ))}
            </div>
          </div>
        )}

        {savedSites.length > 0 ? (
          <div>
            {/* Header Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ fontSize: '1.05rem', color: '#2A1E17', fontWeight: 600 }}>
                {tW.savedLocations || "Saved Locations"}: <strong style={{ color: '#C85A17' }}>{savedSites.length} {tW.sitesCount || "Sites"}</strong>
              </div>

              <button 
                className="btn btn-outline" 
                onClick={() => window.print()}
                style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}
              >
                <Printer size={15} />
                {tW.exportChecklist || "Export Wishlist Checklist"}
              </button>
            </div>

            {/* Saved Sites List with Notes Editor */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
              {savedSites.map((site) => (
                <div key={site.id} style={{ display: 'flex', flexDirection: 'column' }}>
                  <HeritageCard
                    site={site}
                    onSelect={onSelectSite}
                    isWishlisted={true}
                    onToggleWishlist={onToggleWishlist}
                    currentLanguage={currentLanguage}
                  />

                  {/* Travel Note Box */}
                  <div style={{
                    background: 'var(--bg-sand-medium)',
                    padding: '1rem 1.25rem',
                    borderRadius: '0 0 14px 14px',
                    border: '1px solid var(--border-light)',
                    borderTop: 'none',
                    marginTop: '-10px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#C85A17', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Edit3 size={13} /> {tW.personalNote || "Personal Travel Note"}
                      </span>
                      {userNotes[site.id] && activeNoteEditId !== site.id && (
                        <button 
                          onClick={() => handleOpenNoteEditor(site.id, userNotes[site.id])}
                          style={{ background: 'none', border: 'none', color: '#B45309', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          {tW.editNote || "Edit Note"}
                        </button>
                      )}
                    </div>

                    {activeNoteEditId === site.id ? (
                      <div>
                        <textarea
                          rows={2}
                          value={tempNoteText}
                          onChange={(e) => setTempNoteText(e.target.value)}
                          placeholder={tW.addNotePlaceholder || "Add travel notes..."}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border-light)',
                            fontFamily: 'var(--font-sans)',
                            fontSize: '0.85rem',
                            outline: 'none',
                            marginBottom: '0.5rem'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                          <button 
                            className="btn btn-outline" 
                            style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                            onClick={() => setActiveNoteEditId(null)}
                          >
                            {tW.cancel || "Cancel"}
                          </button>
                          <button 
                            className="btn btn-primary" 
                            style={{ padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
                            onClick={() => handleSaveNote(site.id)}
                          >
                            {tW.saveNote || "Save Note"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.85rem', color: userNotes[site.id] ? '#2A1E17' : '#9CA3AF', fontStyle: userNotes[site.id] ? 'normal' : 'italic' }}>
                        {userNotes[site.id] || (
                          <span 
                            onClick={() => handleOpenNoteEditor(site.id, "")} 
                            style={{ cursor: 'pointer', textDecoration: 'underline' }}
                          >
                            {tW.addNotePlaceholder || "+ Click to add personal travel note..."}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Empty State */
          <div style={{
            textAlign: 'center',
            padding: '5rem 2rem',
            background: 'white',
            borderRadius: '24px',
            border: '1px dashed var(--border-light)',
            marginBottom: '4rem'
          }}>
            <Heart size={52} color="#DC2626" style={{ marginBottom: '1rem', opacity: 0.7 }} />
            <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', color: '#2A1E17', marginBottom: '0.5rem' }}>
              {tW.emptyTitle || "Your Travel Wishlist is Empty"}
            </h3>
            <p style={{ color: '#6B5E55', maxWidth: '480px', margin: '0 auto 1.5rem auto', fontSize: '0.95rem' }}>
              {tW.emptyDesc || "Save sacred temples, royal forts, and cultural monuments to build your personalized heritage travel itinerary."}
            </p>
            <button className="btn btn-primary" onClick={onExploreClick}>
              <Compass size={18} /> {tW.exploreArchiveBtn || "Explore Heritage Archive"}
            </button>
          </div>
        )}

        {/* Recommended Heritage Sites Section */}
        {recommendedSites.length > 0 && (
          <div style={{ marginTop: '4rem', paddingTop: '3rem', borderTop: '1px solid var(--border-light)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <Sparkles size={20} color="#D97706" />
              <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', color: '#4A1A17' }}>
                {tW.recsTitle || "Recommended Heritage Discoveries"}
              </h3>
            </div>

            <div className="heritage-grid">
              {recommendedSites.map((site) => (
                <HeritageCard
                  key={site.id}
                  site={site}
                  onSelect={onSelectSite}
                  isWishlisted={false}
                  onToggleWishlist={onToggleWishlist}
                  currentLanguage={currentLanguage}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

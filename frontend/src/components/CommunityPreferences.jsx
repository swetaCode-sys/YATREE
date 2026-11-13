import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Save, 
  Landmark, 
  Trees, 
  Utensils, 
  Palette, 
  Camera, 
  Compass, 
  Wallet, 
  Users, 
  Sun,
  ShieldCheck
} from 'lucide-react';
import { getTranslation } from '../data/translations';

const INTEREST_ICONS = {
  heritage: Landmark,
  nature: Trees,
  food: Utensils,
  crafts: Palette,
  religious: Sun,
  photography: Camera
};

export default function CommunityPreferences({ 
  currentLanguage = 'en', 
  setToast, 
  onFindRecommendations,
  isLoadingRecommendations = false 
}) {
  const t = getTranslation(currentLanguage, 'preferences');

  const [preferences, setPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('virasat_community_preferences');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to parse community preferences from localStorage:", e);
    }
    return {
      interests: ['heritage', 'food', 'photography'],
      budget: 'moderate',
      travelStyle: 'cultural',
      lastUpdated: new Date().toISOString()
    };
  });

  const [isSavedRecently, setIsSavedRecently] = useState(false);

  // Auto persist state updates to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('virasat_community_preferences', JSON.stringify(preferences));
    } catch (e) {
      console.error("Failed to save community preferences to localStorage:", e);
    }
  }, [preferences]);

  const toggleInterest = (key) => {
    setPreferences(prev => {
      const exists = prev.interests.includes(key);
      const updatedInterests = exists 
        ? prev.interests.filter(item => item !== key)
        : [...prev.interests, key];
      return {
        ...prev,
        interests: updatedInterests,
        lastUpdated: new Date().toISOString()
      };
    });
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2500);
  };

  const setBudget = (budgetKey) => {
    setPreferences(prev => ({
      ...prev,
      budget: budgetKey,
      lastUpdated: new Date().toISOString()
    }));
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2500);
  };

  const setTravelStyle = (styleKey) => {
    setPreferences(prev => ({
      ...prev,
      travelStyle: styleKey,
      lastUpdated: new Date().toISOString()
    }));
    setIsSavedRecently(true);
    setTimeout(() => setIsSavedRecently(false), 2500);
  };

  const handleManualSave = () => {
    try {
      localStorage.setItem('virasat_community_preferences', JSON.stringify(preferences));
      setIsSavedRecently(true);
      if (setToast) {
        setToast({ message: "Community preferences saved successfully!", type: "success" });
      }
      setTimeout(() => setIsSavedRecently(false), 3000);
    } catch (e) {
      if (setToast) {
        setToast({ message: "Failed to save preferences", type: "error" });
      }
    }
  };

  const handleFindRecsClick = () => {
    handleManualSave();
    if (onFindRecommendations) {
      onFindRecommendations(preferences);
    }
  };

  const interestList = [
    { key: 'heritage', label: t?.interests?.heritage || "Heritage & Architecture" },
    { key: 'nature', label: t?.interests?.nature || "Nature & Wildlife" },
    { key: 'food', label: t?.interests?.food || "Traditional Cuisine" },
    { key: 'crafts', label: t?.interests?.crafts || "Art & Handicrafts" },
    { key: 'religious', label: t?.interests?.religious || "Sacred & Religious" },
    { key: 'photography', label: t?.interests?.photography || "Photography & Scenic" }
  ];

  const budgetList = [
    { key: 'budget', label: t?.budget?.budget || "Budget Friendly", icon: Wallet },
    { key: 'moderate', label: t?.budget?.moderate || "Moderate Comfort", icon: Compass },
    { key: 'luxury', label: t?.budget?.luxury || "Luxury & Heritage Stay", icon: Sparkles }
  ];

  const travelStyleList = [
    { key: 'solo', label: t?.travelStyle?.solo || "Solo Traveler", icon: Compass },
    { key: 'family', label: t?.travelStyle?.family || "Family Trip", icon: Users },
    { key: 'cultural', label: t?.travelStyle?.cultural || "Cultural Deep-Dive", icon: Landmark },
    { key: 'photoNature', label: t?.travelStyle?.photoNature || "Photography Expedition", icon: Camera },
    { key: 'adventure', label: t?.travelStyle?.adventure || "Heritage Exploration", icon: Trees }
  ];

  return (
    <div 
      style={{
        background: 'white',
        borderRadius: '20px',
        border: '1px solid var(--border-light)',
        boxShadow: 'var(--shadow-sm)',
        padding: '2rem',
        marginBottom: '2.5rem',
        transition: 'all 0.3s ease'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
        <div>
          <div className="section-tag" style={{ marginBottom: '0.4rem' }}>
            <Sparkles size={14} color="#C85A17" />
            <span>{t?.tag || "COMMUNITY & TRAVEL PREFERENCES"}</span>
          </div>
          <h3 style={{ fontSize: '1.5rem', fontFamily: 'var(--font-serif)', color: '#2A1E17', margin: 0 }}>
            {t?.title || "Your Travel Preferences"}
          </h3>
          <p style={{ fontSize: '0.88rem', color: '#6B5E55', marginTop: '0.25rem', marginBottom: 0 }}>
            {t?.subtitle || "Select your interests, budget, and travel style to receive customized AI heritage recommendations."}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {isSavedRecently && (
            <span style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: '0.35rem', 
              background: '#ECFDF5', 
              color: '#059669', 
              padding: '0.35rem 0.75rem', 
              borderRadius: '9999px', 
              fontSize: '0.78rem', 
              fontWeight: 600,
              border: '1px solid #A7F3D0'
            }}>
              <CheckCircle2 size={14} />
              {t?.savedBadge || "Saved"}
            </span>
          )}

          <button 
            type="button"
            className="btn btn-outline"
            onClick={handleManualSave}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1.1rem', gap: '0.4rem' }}
          >
            <Save size={15} />
            {t?.saveBtn || "Save Preferences"}
          </button>

          <button 
            type="button"
            className="btn btn-primary"
            onClick={handleFindRecsClick}
            disabled={isLoadingRecommendations}
            style={{ fontSize: '0.85rem', padding: '0.5rem 1.1rem', gap: '0.4rem', background: 'linear-gradient(135deg, #C85A17, #D4AF37)', border: 'none' }}
          >
            <Sparkles size={15} />
            {isLoadingRecommendations ? "Fetching API..." : (t?.findRecsBtn || "Find AI Recommendations")}
          </button>
        </div>
      </div>

      {/* Grid of Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.75rem' }}>
        
        {/* Interests Selection */}
        <div>
          <h4 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '0.25rem' }}>
            {t?.interestsTitle || "Heritage Interests"}
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#6B5E55', marginBottom: '0.85rem' }}>
            {t?.interestsDesc || "Select categories of heritage experiences you enjoy."}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {interestList.map(item => {
              const isSelected = preferences.interests.includes(item.key);
              const Icon = INTEREST_ICONS[item.key] || Landmark;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleInterest(item.key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '9999px',
                    border: isSelected ? '1px solid #C85A17' : '1px solid var(--border-light)',
                    background: isSelected ? 'linear-gradient(135deg, rgba(200, 90, 23, 0.12), rgba(212, 175, 55, 0.15))' : '#F9FAFB',
                    color: isSelected ? '#C85A17' : '#4B5563',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 2px 6px rgba(200, 90, 23, 0.15)' : 'none'
                  }}
                >
                  <Icon size={14} color={isSelected ? '#C85A17' : '#6B7280'} />
                  {item.label}
                  {isSelected && <CheckCircle2 size={13} color="#C85A17" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Budget Selection */}
        <div>
          <h4 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '0.25rem' }}>
            {t?.budgetTitle || "Travel Budget"}
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#6B5E55', marginBottom: '0.85rem' }}>
            {t?.budgetDesc || "Choose your preferred expenditure level for travel planning."}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {budgetList.map(b => {
              const isSelected = preferences.budget === b.key;
              const Icon = b.icon;
              return (
                <div
                  key={b.key}
                  onClick={() => setBudget(b.key)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justify: 'space-between',
                    padding: '0.6rem 0.9rem',
                    borderRadius: '12px',
                    border: isSelected ? '1px solid #C85A17' : '1px solid var(--border-light)',
                    background: isSelected ? 'rgba(200, 90, 23, 0.06)' : '#FAFAFA',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '8px', 
                      background: isSelected ? '#C85A17' : '#E5E7EB',
                      color: isSelected ? 'white' : '#4B5563',
                      display: 'flex',
                      alignItems: 'center',
                      justify: 'center'
                    }}>
                      <Icon size={15} />
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? '#2A1E17' : '#4B5563' }}>
                      {b.label}
                    </span>
                  </div>
                  {isSelected && <CheckCircle2 size={16} color="#C85A17" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Travel Style Selection */}
        <div>
          <h4 style={{ fontSize: '1.05rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '0.25rem' }}>
            {t?.styleTitle || "Travel Style"}
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#6B5E55', marginBottom: '0.85rem' }}>
            {t?.styleDesc || "Select how you prefer to explore historical destinations."}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {travelStyleList.map(s => {
              const isSelected = preferences.travelStyle === s.key;
              const Icon = s.icon;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setTravelStyle(s.key)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    borderRadius: '10px',
                    border: isSelected ? '1px solid #D4AF37' : '1px solid var(--border-light)',
                    background: isSelected ? 'linear-gradient(135deg, #FEF3C7, #FDE68A)' : '#F9FAFB',
                    color: isSelected ? '#92400E' : '#4B5563',
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Icon size={14} color={isSelected ? '#B45309' : '#6B7280'} />
                  {s.label}
                  {isSelected && <CheckCircle2 size={13} color="#B45309" />}
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* Backend Sync Indicator Footnote */}
      <div style={{ marginTop: '1.5rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: '#78350F' }}>
        <ShieldCheck size={15} color="#D97706" />
        <span>{t?.syncStatus || "Profile Synced"}</span>
      </div>
    </div>
  );
}

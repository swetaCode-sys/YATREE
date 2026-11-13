import React, { useState, useEffect, useMemo } from 'react';
import HeritageCard from './HeritageCard';
import { Search, Filter, RotateCcw, Compass, Flame, Castle, Columns, Mountain, Landmark, Accessibility, Users } from 'lucide-react';
import { INDIAN_STATES, HISTORICAL_PERIODS, ARCHITECTURE_STYLES, ACCESSIBILITY_OPTIONS, CROWD_FILTER_OPTIONS } from '../data/heritageData';
import { getTranslation } from '../data/translations';

export default function HeritageGrid({ 
  sites, 
  onSelectSite, 
  wishlistIds, 
  onToggleWishlist,
  initialCategory = "all",
  currentLanguage = 'en'
}) {
  const tExp = getTranslation(currentLanguage, 'explore');

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All States");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedPeriod, setSelectedPeriod] = useState("All Periods");
  const [selectedStyle, setSelectedStyle] = useState("All Styles");
  const [selectedAccessibility, setSelectedAccessibility] = useState("all");
  const [selectedCrowd, setSelectedCrowd] = useState("all");

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const categories = [
    { id: "all", label: tExp.allHeritage || "All Heritage", icon: Landmark },
    { id: "Temples & Sacred Sites", label: tExp.templesSacred || "Temples & Sacred", icon: Flame },
    { id: "Forts & Palaces", label: tExp.fortsPalaces || "Forts & Palaces", icon: Castle },
    { id: "Cave Architecture", label: tExp.cavesTitle || "Cave Architecture", icon: Mountain },
    { id: "Classical Monuments", label: tExp.classicalMonuments || "Classical Monuments", icon: Columns }
  ];

  // Filtering Logic
  const filteredSites = useMemo(() => {
    return sites.filter((site) => {
      // Search query filter (matches name, location, state, dynasty, or description)
      const matchesSearch = 
        !searchQuery ||
        site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (site.rulerDynasty && site.rulerDynasty.toLowerCase().includes(searchQuery.toLowerCase()));

      // State filter
      const matchesState = selectedState === "All States" || site.state === selectedState;

      // Category filter
      const matchesCategory = 
        selectedCategory === "all" || 
        site.category === selectedCategory ||
        (selectedCategory === "Cave Architecture" && site.category?.toLowerCase().includes("cave")) ||
        (selectedCategory === "Classical Monuments" && (site.category?.toLowerCase().includes("classical") || site.category?.toLowerCase().includes("monument")));

      // Period filter
      const matchesPeriod = selectedPeriod === "All Periods" || site.historicalPeriod.includes(selectedPeriod.replace(" Period", "").replace(" Dynasty", ""));

      // Style filter
      const matchesStyle = selectedStyle === "All Styles" || site.architectureStyle.includes(selectedStyle.replace(" Style", "").replace(" Architecture", ""));

      // Accessibility filter
      const matchesAccessibility = 
        selectedAccessibility === "all" ||
        (selectedAccessibility === "wheelchairAccess" && site.accessibility?.wheelchairAccess) ||
        (selectedAccessibility === "stepFreeEntrance" && site.accessibility?.stepFreeEntrance) ||
        (selectedAccessibility === "accessibleToilets" && site.accessibility?.accessibleToilets) ||
        (selectedAccessibility === "accessibleParking" && site.accessibility?.accessibleParking) ||
        (selectedAccessibility === "restSeatingAreas" && site.accessibility?.restSeatingAreas);

      // Crowd Level filter
      const matchesCrowd = 
        selectedCrowd === "all" ||
        site.crowdStatus?.level === selectedCrowd;

      return matchesSearch && matchesState && matchesCategory && matchesPeriod && matchesStyle && matchesAccessibility && matchesCrowd;
    });
  }, [sites, searchQuery, selectedState, selectedCategory, selectedPeriod, selectedStyle, selectedAccessibility, selectedCrowd]);

  const handleReset = () => {
    setSearchQuery("");
    setSelectedState("All States");
    setSelectedCategory("all");
    setSelectedPeriod("All Periods");
    setSelectedStyle("All Styles");
    setSelectedAccessibility("all");
    setSelectedCrowd("all");
  };

  const isFiltered = searchQuery || selectedState !== "All States" || selectedCategory !== "all" || selectedPeriod !== "All Periods" || selectedStyle !== "All Styles" || selectedAccessibility !== "all" || selectedCrowd !== "all";

  return (
    <section style={{ padding: '3rem 0' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">
            <Compass size={15} />
            <span>{tExp.tag || "EXPLORE ARCHIVE"}</span>
          </div>
          <h2 className="section-title">{tExp.title1 || "Discover India’s Cultural"} {tExp.title2 || "Treasures & Wonders"}</h2>
          <p className="section-subtitle">
            {tExp.subtitle || "Filter by state, era, architectural tradition, accessibility preferences, or real-time crowd levels to plan comfortable heritage visits."}
          </p>
        </div>

        {/* Filter Panel */}
        <div className="filter-container">
          {/* Search Input */}
          <div className="search-bar-wrapper">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              placeholder={tExp.searchPlaceholder || "Search by site name, state, dynasty, or keyword..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Quick Category Tabs */}
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.5rem 1.1rem',
                    borderRadius: '9999px',
                    border: isActive ? '1px solid #D97706' : '1px solid rgba(200, 90, 23, 0.15)',
                    background: isActive ? 'linear-gradient(135deg, #C85A17, #D97706)' : 'white',
                    color: isActive ? 'white' : '#2A1E17',
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <Icon size={15} />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Dropdown Filters Grid */}
          <div className="filter-selects-grid">
            <div className="filter-select-group">
              <label>{tExp.filterState || "Filter by State"}</label>
              <select 
                className="filter-select"
                value={selectedState} 
                onChange={(e) => setSelectedState(e.target.value)}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="filter-select-group">
              <label>{tExp.filterPeriod || "Historical Period"}</label>
              <select 
                className="filter-select"
                value={selectedPeriod} 
                onChange={(e) => setSelectedPeriod(e.target.value)}
              >
                {HISTORICAL_PERIODS.map((period) => (
                  <option key={period} value={period}>{period}</option>
                ))}
              </select>
            </div>

            <div className="filter-select-group">
              <label>{tExp.filterStyle || "Architecture Style"}</label>
              <select 
                className="filter-select"
                value={selectedStyle} 
                onChange={(e) => setSelectedStyle(e.target.value)}
              >
                {ARCHITECTURE_STYLES.map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
            </div>

            <div className="filter-select-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Accessibility size={14} color="#C85A17" />
                {tExp.filterAccessibility || "Accessibility Needs"}
              </label>
              <select 
                className="filter-select"
                value={selectedAccessibility} 
                onChange={(e) => setSelectedAccessibility(e.target.value)}
              >
                {ACCESSIBILITY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="filter-select-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Users size={14} color="#C85A17" />
                {tExp.filterCrowd || "Crowd Level"}
              </label>
              <select 
                className="filter-select"
                value={selectedCrowd} 
                onChange={(e) => setSelectedCrowd(e.target.value)}
              >
                {CROWD_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Result Stats & Reset Action */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid rgba(200, 90, 23, 0.1)' }}>
            <div style={{ fontSize: '0.9rem', color: '#6B5E55' }}>
              {tExp.showingText || "Showing"} <strong style={{ color: '#C85A17' }}>{filteredSites.length}</strong> {tExp.ofText || "of"} {sites.length} {tExp.sitesText || "heritage sites"}
            </div>

            {isFiltered && (
              <button 
                onClick={handleReset} 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  background: 'none',
                  border: 'none',
                  color: '#C85A17',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                <RotateCcw size={14} />
                {tExp.resetFilters || "Reset Filters"}
              </button>
            )}
          </div>
        </div>

        {/* Heritage Cards Grid */}
        {filteredSites.length > 0 ? (
          <div className="heritage-grid" style={{ marginTop: '2.5rem' }}>
            {filteredSites.map((site) => (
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
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'white', borderRadius: '20px', marginTop: '2rem', border: '1px solid var(--border-light)' }}>
            <Filter size={40} color="#D4AF37" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', color: '#2A1E17', marginBottom: '0.5rem' }}>
              {tExp.noMatchTitle || "No Heritage Sites Match Your Filter"}
            </h3>
            <p style={{ color: '#6B5E55', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
              {tExp.noMatchDesc || "Try adjusting your search query, state filter, accessibility preferences, or crowd level."}
            </p>
            <button className="btn btn-primary" onClick={handleReset}>
              {tExp.resetAllBtn || "Reset All Filters"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

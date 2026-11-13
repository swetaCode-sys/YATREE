import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Compass,
  Search,
  MapPin,
  Navigation,
  X,
  Store,
  Hotel,
  Utensils,
  Coffee,
  Trees,
  Landmark,
  ShoppingBag,
  Hospital,
  Fuel,
  Bus,
  Flame,
  SlidersHorizontal,
  PlusCircle,
  Car,
  Footprints,
  Bike,
  ArrowLeft,
  ArrowUpDown,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Star,
  Route as RouteIcon,
} from "lucide-react";
import { searchLocation } from "../api/osmService";
import { formatDistance, formatDuration } from "../utils/distanceUtils";

const CATEGORIES = [
  { id: "local_shops", label: "Local Shops", icon: Store },
  { id: "hotels", label: "Hotels", icon: Hotel },
  { id: "restaurants", label: "Restaurants", icon: Utensils },
  { id: "food", label: "Food", icon: Flame },
  { id: "cafes", label: "Cafes", icon: Coffee },
  { id: "parks", label: "Parks", icon: Trees },
  { id: "heritage", label: "Heritage", icon: Landmark },
  { id: "attractions", label: "Attractions", icon: Landmark },
  { id: "shopping", label: "Shopping", icon: ShoppingBag },
  { id: "hospitals", label: "Hospitals", icon: Hospital },
  { id: "fuel", label: "Fuel", icon: Fuel },
  { id: "transport", label: "Transport", icon: Bus },
];

const LOCAL_SHOP_SUB_CATEGORIES = [
  { id: "all", label: "🛍️ All Local Shops" },
  { id: "handicrafts", label: "🎨 Handicrafts" },
  { id: "textiles", label: "👗 Textiles & Sarees" },
  { id: "pottery", label: "🏺 Pottery & Terracotta" },
  { id: "jewellery", label: "💎 Jewellery" },
  { id: "souvenirs", label: "🎁 Souvenirs" },
  { id: "markets", label: "🧺 Local Markets" },
];

export default function PathExplorerPanel({
  // Search & Location
  onSelectLocation,
  onUseMyLocation,
  isLocating,
  userLocation,
  accuracy,
  speed,

  // Places & Filters
  places,
  isLoadingPlaces,
  selectedCategory,
  onSelectCategory,
  radiusKm,
  onChangeRadius,
  ratingFilter,
  onChangeRating,
  sortBy,
  onChangeSort,
  selectedPlace,
  onSelectPlace,
  onOpenAddVendorModal,
  onOpenPlaceModal,

  // Directions & Navigation
  showDirectionsView,
  setShowDirectionsView,
  origin,
  destination,
  onChangeOrigin,
  onChangeDestination,
  onSwapLocations,
  travelMode,
  onChangeTravelMode,
  alternativeRoutes,
  selectedRouteId,
  onSelectRoute,
  activeRoute,
  isNavigating,
  onStartNavigation,
  onStopNavigation,
  onClearRoute,
  hasArrived,

  // UI Drawer State
  isCollapsed,
  onToggleCollapse,
}) {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [selectedSubCategory, setSelectedSubCategory] = useState("all");

  const [originQuery, setOriginQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [originResults, setOriginResults] = useState([]);
  const [destResults, setDestResults] = useState([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestDropdown, setShowDestDropdown] = useState(false);

  const searchRef = useRef(null);
  const originRef = useRef(null);
  const destRef = useRef(null);

  // Cancellation and search generation refs to prevent late debounced API responses from repopulating
  const searchGenRef = useRef(0);
  const abortControllerRef = useRef(null);

  // Clear Search Input Handler
  const handleClearSearch = useCallback(() => {
    searchGenRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    setQuery("");
    setSearchResults([]);
    setShowSearchDropdown(false);
    setIsSearching(false);

    // If selected place came from search and route is not committed, clear selected place
    if (!activeRoute && selectedPlace && selectedPlace.source === "search") {
      onSelectPlace(null);
    }
  }, [activeRoute, selectedPlace, onSelectPlace]);

  // Debounced search effect with AbortController & generation check
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentGen = ++searchGenRef.current;
    setIsSearching(true);

    const timer = setTimeout(async () => {
      const results = await searchLocation(query, controller.signal);
      if (searchGenRef.current === currentGen) {
        setSearchResults(results);
        setIsSearching(false);
        setShowSearchDropdown(true);
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
      if (originRef.current && !originRef.current.contains(e.target)) {
        setShowOriginDropdown(false);
      }
      if (destRef.current && !destRef.current.contains(e.target)) {
        setShowDestDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync origin & dest text
  useEffect(() => {
    if (origin) {
      setOriginQuery(origin.name || origin.shortName || "Your Location");
    } else {
      setOriginQuery("📍 Your Live Location");
    }
  }, [origin]);

  useEffect(() => {
    if (destination) {
      setDestQuery(destination.name || destination.shortName || "");
    }
  }, [destination]);

  // Debounced Origin & Destination Search
  useEffect(() => {
    if (!originQuery || originQuery === "📍 Your Live Location" || originQuery.length < 2) {
      setOriginResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const results = await searchLocation(originQuery);
      setOriginResults(results);
      setShowOriginDropdown(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [originQuery]);

  useEffect(() => {
    if (!destQuery || (destination && destQuery === destination.name) || destQuery.length < 2) {
      setDestResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const results = await searchLocation(destQuery);
      setDestResults(results);
      setShowDestDropdown(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [destQuery, destination]);

  // Process & Filter Places
  const processedPlaces = useMemo(() => {
    let result = [...places];

    if (selectedCategory === "local_shops" && selectedSubCategory !== "all") {
      result = result.filter((p) => {
        const sub = (p.subCategory || "").toLowerCase();
        const name = (p.name || "").toLowerCase();
        const target = selectedSubCategory.toLowerCase();
        return sub.includes(target) || name.includes(target);
      });
    }

    if (ratingFilter > 0) {
      result = result.filter((p) => (p.rating || 4.5) >= ratingFilter);
    }

    if (sortBy === "nearest") {
      result.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    } else if (sortBy === "farthest") {
      result.sort((a, b) => (b.distance || 0) - (a.distance || 0));
    } else if (sortBy === "highest_rated") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [places, selectedCategory, selectedSubCategory, ratingFilter, sortBy]);

  return (
    <div
      className={`path-explorer-drawer ${isCollapsed ? "collapsed" : ""}`}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "#1A0C0B",
        borderRight: "1px solid rgba(212, 175, 55, 0.3)",
        color: "#FAF6EE",
        boxShadow: "4px 0 24px rgba(0,0,0,0.5)",
        zIndex: 100,
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        overflow: "hidden",
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          padding: "14px 18px",
          background: "linear-gradient(135deg, rgba(212, 175, 55, 0.15), rgba(200, 90, 23, 0.25))",
          borderBottom: "1px solid rgba(212, 175, 55, 0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "8px",
              background: "linear-gradient(135deg, #D4AF37, #F59E0B)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#1A0C0B",
            }}
          >
            <Compass size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800, color: "#FAF6EE", letterSpacing: "0.03em" }}>
              YATREE PATH EXPLORER
            </h3>
            <div style={{ fontSize: "0.72rem", color: "#D4C7B8" }}>Smart Real-time POI & Navigation</div>
          </div>
        </div>

        <button
          onClick={onToggleCollapse}
          className="drawer-toggle-btn"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            border: "1px solid rgba(212, 175, 55, 0.3)",
            borderRadius: "8px",
            color: "#FAF6EE",
            padding: "4px 8px",
            fontSize: "0.75rem",
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
          title={isCollapsed ? "Expand Panel" : "Collapse Panel"}
        >
          {isCollapsed ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {/* Main Content Area */}
      {!isCollapsed && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {showDirectionsView ? (
            /* DIRECTIONS & ROUTE SUMMARY VIEW */
            <div style={{ padding: "16px", display: "flex", flexDirection: "column", gap: 14, overflowY: "auto", flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button
                  onClick={() => setShowDirectionsView(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#D4C7B8",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: "0.85rem",
                    fontWeight: 700,
                  }}
                >
                  <ArrowLeft size={18} />
                  <span>Back to Places</span>
                </button>

                {/* Travel Mode Selector */}
                <div style={{ display: "flex", gap: 4, background: "rgba(255, 255, 255, 0.06)", padding: 3, borderRadius: 8, border: "1px solid rgba(212, 175, 55, 0.2)" }}>
                  <button
                    onClick={() => onChangeTravelMode("driving")}
                    style={{
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: 6,
                      background: travelMode === "driving" ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent",
                      color: travelMode === "driving" ? "#1A0C0B" : "#D4C7B8",
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Car size={14} />
                    <span>Drive</span>
                  </button>

                  <button
                    onClick={() => onChangeTravelMode("walking")}
                    style={{
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: 6,
                      background: travelMode === "walking" ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent",
                      color: travelMode === "walking" ? "#1A0C0B" : "#D4C7B8",
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Footprints size={14} />
                    <span>Walk</span>
                  </button>

                  <button
                    onClick={() => onChangeTravelMode("cycling")}
                    style={{
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: 6,
                      background: travelMode === "cycling" ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent",
                      color: travelMode === "cycling" ? "#1A0C0B" : "#D4C7B8",
                      fontWeight: 800,
                      fontSize: "0.78rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Bike size={14} />
                    <span>Cycle</span>
                  </button>
                </div>
              </div>

              {/* Dual Search Box (Origin & Destination) */}
              <div style={{ background: "rgba(255, 255, 255, 0.05)", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 12, padding: 12, position: "relative" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {/* Origin Input */}
                  <div style={{ position: "relative" }} ref={originRef}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 8, padding: "8px 12px", paddingRight: "36px" }}>
                      <span style={{ fontSize: "0.9rem" }}>🟢</span>
                      <input
                        type="text"
                        value={originQuery}
                        onChange={(e) => setOriginQuery(e.target.value)}
                        placeholder="Starting point..."
                        style={{ border: "none", outline: "none", background: "transparent", width: "100%", fontSize: "0.85rem", color: "#FAF6EE", fontWeight: 600 }}
                      />
                      {originQuery && originQuery !== "📍 Your Live Location" && (
                        <button
                          type="button"
                          aria-label="Clear origin"
                          onClick={() => {
                            setOriginQuery("📍 Your Live Location");
                            onChangeOrigin(null);
                            setOriginResults([]);
                            setShowOriginDropdown(false);
                          }}
                          style={{
                            position: "absolute",
                            right: "10px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "rgba(255, 255, 255, 0.1)",
                            border: "none",
                            borderRadius: "50%",
                            width: "22px",
                            height: "22px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#D4C7B8",
                            cursor: "pointer",
                          }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                    {showOriginDropdown && originResults.length > 0 && (
                      <div className="search-dropdown-yatree">
                        {originResults.map((res, idx) => (
                          <div key={idx} className="search-dropdown-item-yatree" onClick={() => { onChangeOrigin(res); setShowOriginDropdown(false); }}>
                            <MapPin size={15} color="#22c55e" />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: "0.825rem", color: "#FAF6EE" }}>{res.shortName}</div>
                              <div style={{ fontSize: "0.72rem", color: "#D4C7B8" }}>{res.name}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Destination Input */}
                  <div style={{ position: "relative" }} ref={destRef}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 8, padding: "8px 12px", paddingRight: "36px" }}>
                      <span style={{ fontSize: "0.9rem" }}>🔴</span>
                      <input
                        type="text"
                        value={destQuery}
                        onChange={(e) => setDestQuery(e.target.value)}
                        placeholder="Destination..."
                        style={{ border: "none", outline: "none", background: "transparent", width: "100%", fontSize: "0.85rem", color: "#FAF6EE", fontWeight: 600 }}
                      />
                      {destQuery.trim().length > 0 && (
                        <button
                          type="button"
                          aria-label="Clear destination search"
                          onClick={() => {
                            setDestQuery("");
                            setDestResults([]);
                            setShowDestDropdown(false);
                            if (!activeRoute) {
                              onChangeDestination(null);
                            }
                          }}
                          style={{
                            position: "absolute",
                            right: "10px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "rgba(255, 255, 255, 0.1)",
                            border: "none",
                            borderRadius: "50%",
                            width: "22px",
                            height: "22px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#D4C7B8",
                            cursor: "pointer",
                          }}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                    {showDestDropdown && destResults.length > 0 && (
                      <div className="search-dropdown-yatree">
                        {destResults.map((res, idx) => (
                          <div key={idx} className="search-dropdown-item-yatree" onClick={() => { onChangeDestination(res); setShowDestDropdown(false); }}>
                            <MapPin size={15} color="#ef4444" />
                            <div>
                              <div style={{ fontWeight: 700, fontSize: "0.825rem", color: "#FAF6EE" }}>{res.shortName}</div>
                              <div style={{ fontSize: "0.72rem", color: "#D4C7B8" }}>{res.name}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Swap Origin / Destination Button */}
                <button
                  onClick={onSwapLocations}
                  style={{
                    position: "absolute",
                    right: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "linear-gradient(135deg, #D4AF37, #F59E0B)",
                    border: "none",
                    borderRadius: "50%",
                    width: 32,
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    color: "#1A0C0B",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                  }}
                  title="Swap Origin & Destination (⇅)"
                >
                  <ArrowUpDown size={15} />
                </button>
              </div>

              {/* Arrival Banner */}
              {hasArrived && (
                <div style={{ background: "rgba(34, 197, 94, 0.15)", border: "1px solid #22c55e", padding: 12, borderRadius: 10, display: "flex", alignItems: "center", gap: 10, color: "#4ade80", fontWeight: 700 }}>
                  <CheckCircle2 size={22} />
                  <div>
                    <div style={{ fontSize: "0.95rem" }}>🎉 You have arrived!</div>
                    <div style={{ fontSize: "0.78rem", color: "#D4C7B8", fontWeight: 400 }}>
                      You reached {destination?.name || "your destination"}.
                    </div>
                  </div>
                </div>
              )}

              {/* Route Summary Card & Clear Route Button */}
              {activeRoute && (
                <div
                  style={{
                    background: "linear-gradient(135deg, rgba(200, 90, 23, 0.2), rgba(212, 175, 55, 0.15))",
                    border: "1px solid #D4AF37",
                    borderRadius: 12,
                    padding: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", color: "#D4C7B8", textTransform: "uppercase", fontWeight: 700 }}>ESTIMATED TRAVEL</span>
                      <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#FFD700" }}>
                        {formatDuration(activeRoute.durationMins)}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "0.72rem", color: "#D4C7B8", textTransform: "uppercase", fontWeight: 700 }}>ROAD DISTANCE</span>
                      <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#FAF6EE" }}>
                        {formatDistance(activeRoute.roadDistanceMeters)}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 8 }}>
                    {!isNavigating ? (
                      <button
                        onClick={onStartNavigation}
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "8px",
                          border: "none",
                          background: "linear-gradient(135deg, #C85A17, #9A3412)",
                          color: "#FAF6EE",
                          fontWeight: 800,
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                        }}
                      >
                        <Navigation size={15} />
                        <span>Start Navigation</span>
                      </button>
                    ) : (
                      <button
                        onClick={onStopNavigation}
                        style={{
                          flex: 1,
                          padding: "10px",
                          borderRadius: "8px",
                          border: "1px solid #fecaca",
                          background: "rgba(239, 68, 68, 0.15)",
                          color: "#f87171",
                          fontWeight: 800,
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                        }}
                      >
                        <X size={15} />
                        <span>Stop Navigation</span>
                      </button>
                    )}

                    {/* Separate Clear Route Control */}
                    {onClearRoute && (
                      <button
                        onClick={onClearRoute}
                        style={{
                          padding: "10px 14px",
                          borderRadius: "8px",
                          border: "1px solid rgba(212, 175, 55, 0.4)",
                          background: "rgba(255, 255, 255, 0.08)",
                          color: "#FAF6EE",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          transition: "all 0.2s ease",
                        }}
                        title="Clear active route"
                      >
                        <X size={15} />
                        <span>Clear Route</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Turn-by-Turn Steps */}
              {activeRoute && activeRoute.steps && activeRoute.steps.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#D4AF37", textTransform: "uppercase", marginBottom: 8, letterSpacing: "0.05em" }}>
                    TURN-BY-TURN INSTRUCTIONS
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {activeRoute.steps.map((step, idx) => (
                      <div key={idx} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                        <span style={{ fontSize: "1rem" }}>{step.icon}</span>
                        <div style={{ flex: 1, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 6 }}>
                          <div style={{ fontSize: "0.85rem", fontWeight: 700, color: "#FAF6EE" }}>{step.instruction}</div>
                          <div style={{ fontSize: "0.75rem", color: "#D4C7B8", marginTop: 2 }}>{step.distanceText}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* PLACES & SEARCH VIEW */
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {/* Top Search Bar with Clear Button (✕) */}
              <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(212, 175, 55, 0.2)", display: "flex", flexDirection: "column", gap: 10, flexShrink: 0 }}>
                <div style={{ position: "relative" }} ref={searchRef}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(212, 175, 55, 0.3)",
                      borderRadius: "10px",
                      padding: "8px 12px",
                      paddingRight: "40px",
                      position: "relative",
                    }}
                  >
                    <Search size={16} color="#D4AF37" style={{ flexShrink: 0 }} />
                    <input
                      type="text"
                      placeholder="Search places, cities, or destinations across India..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onFocus={() => query.length >= 2 && setShowSearchDropdown(true)}
                      style={{
                        border: "none",
                        outline: "none",
                        background: "transparent",
                        width: "100%",
                        color: "#FAF6EE",
                        fontSize: "0.85rem",
                      }}
                    />
                    {query.trim().length > 0 && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={handleClearSearch}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleClearSearch();
                          }
                        }}
                        style={{
                          position: "absolute",
                          right: "10px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "rgba(255, 255, 255, 0.1)",
                          border: "none",
                          borderRadius: "50%",
                          width: "22px",
                          height: "22px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#D4C7B8",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "rgba(212, 175, 55, 0.3)";
                          e.currentTarget.style.color = "#FAF6EE";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(255, 255, 255, 0.1)";
                          e.currentTarget.style.color = "#D4C7B8";
                        }}
                      >
                        <X size={13} />
                      </button>
                    )}
                  </div>

                  {showSearchDropdown && searchResults.length > 0 && (
                    <div className="search-dropdown-yatree">
                      {searchResults.map((res, idx) => (
                        <div
                          key={idx}
                          className="search-dropdown-item-yatree"
                          onClick={() => {
                            setQuery(res.shortName);
                            setShowSearchDropdown(false);
                            onSelectLocation({
                              lat: res.lat,
                              lng: res.lng,
                              name: res.name,
                              shortName: res.shortName,
                              source: "search",
                            });
                          }}
                        >
                          <MapPin size={16} color="#D4AF37" />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#FAF6EE" }}>{res.shortName}</div>
                            <div style={{ fontSize: "0.72rem", color: "#D4C7B8" }}>{res.name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <button
                    onClick={onUseMyLocation}
                    disabled={isLocating}
                    style={{
                      background: "linear-gradient(135deg, #D4AF37, #F59E0B)",
                      border: "none",
                      borderRadius: "8px",
                      color: "#1A0C0B",
                      padding: "6px 12px",
                      fontSize: "0.8rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Navigation size={14} className={isLocating ? "animate-spin" : ""} />
                    <span>{isLocating ? "Locating..." : "📍 Use My Location"}</span>
                  </button>

                  {/* Live GPS Info Status Card */}
                  {userLocation && (
                    <div style={{ fontSize: "0.72rem", color: "#D4C7B8", textAlign: "right" }}>
                      <div>📍 <strong>You are here</strong></div>
                      <div>Accuracy: {accuracy ? `${accuracy} m` : "12 m"} • Speed: {speed !== null ? `${speed} km/h` : "unavailable"}</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Category Pills Horizontal Scroll */}
              <div style={{ padding: "10px 16px", borderBottom: "1px solid rgba(212, 175, 55, 0.15)", flexShrink: 0 }}>
                <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isActive = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => { onSelectCategory(cat.id); setSelectedSubCategory("all"); }}
                        style={{
                          border: isActive ? "1px solid #D4AF37" : "1px solid rgba(212, 175, 55, 0.2)",
                          background: isActive ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "rgba(255, 255, 255, 0.05)",
                          color: isActive ? "#1A0C0B" : "#FAF6EE",
                          padding: "5px 10px",
                          borderRadius: 9999,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        <Icon size={13} />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sub-category pills for Local Shops */}
                {selectedCategory === "local_shops" && (
                  <div style={{ display: "flex", gap: 6, overflowX: "auto", marginTop: 8 }}>
                    {LOCAL_SHOP_SUB_CATEGORIES.map((subCat) => (
                      <button
                        key={subCat.id}
                        onClick={() => setSelectedSubCategory(subCat.id)}
                        style={{
                          padding: "3px 8px",
                          borderRadius: 9999,
                          fontSize: "0.72rem",
                          fontWeight: 700,
                          border: selectedSubCategory === subCat.id ? "1px solid #D4AF37" : "1px solid rgba(212, 175, 55, 0.2)",
                          background: selectedSubCategory === subCat.id ? "rgba(212, 175, 55, 0.2)" : "transparent",
                          color: selectedSubCategory === subCat.id ? "#FFD700" : "#D4C7B8",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {subCat.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Filters Header Bar */}
              <div
                style={{
                  padding: "8px 16px",
                  background: "rgba(0, 0, 0, 0.3)",
                  borderBottom: "1px solid rgba(212, 175, 55, 0.15)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "0.75rem",
                  flexShrink: 0,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#D4AF37", fontWeight: 700 }}>
                  <SlidersHorizontal size={13} />
                  <span>FILTERS</span>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <select
                    value={radiusKm}
                    onChange={(e) => onChangeRadius(Number(e.target.value))}
                    style={{ background: "#2A1E17", color: "#FAF6EE", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 6, padding: "2px 6px", fontSize: "0.75rem" }}
                  >
                    <option value={1}>1 km</option>
                    <option value={2}>2 km</option>
                    <option value={5}>5 km</option>
                    <option value={10}>10 km</option>
                  </select>

                  <select
                    value={ratingFilter}
                    onChange={(e) => onChangeRating(Number(e.target.value))}
                    style={{ background: "#2A1E17", color: "#FAF6EE", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 6, padding: "2px 6px", fontSize: "0.75rem" }}
                  >
                    <option value={0}>Any rating</option>
                    <option value={3}>3.0+ ★</option>
                    <option value={4}>4.0+ ★</option>
                    <option value={4.5}>4.5+ ★</option>
                  </select>

                  <select
                    value={sortBy}
                    onChange={(e) => onChangeSort(e.target.value)}
                    style={{ background: "#2A1E17", color: "#FAF6EE", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 6, padding: "2px 6px", fontSize: "0.75rem" }}
                  >
                    <option value="recommended">Recommended</option>
                    <option value="nearest">Nearest</option>
                    <option value="highest_rated">Top Rated</option>
                  </select>
                </div>
              </div>

              {/* Results Summary Bar */}
              <div
                style={{
                  padding: "6px 16px",
                  background: "rgba(212, 175, 55, 0.08)",
                  fontSize: "0.75rem",
                  color: "#D4C7B8",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexShrink: 0,
                }}
              >
                <span>
                  Showing <strong style={{ color: "#FFD700" }}>{processedPlaces.length}</strong> {selectedCategory} places
                </span>

                {selectedCategory === "local_shops" && onOpenAddVendorModal && (
                  <button
                    onClick={onOpenAddVendorModal}
                    style={{
                      background: "rgba(34, 197, 94, 0.15)",
                      color: "#4ade80",
                      border: "1px solid #22c55e",
                      padding: "2px 8px",
                      borderRadius: 6,
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <PlusCircle size={12} />
                    <span>+ Add Vendor</span>
                  </button>
                )}
              </div>

              {/* Scrollable Places Cards List */}
              <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
                {isLoadingPlaces ? (
                  <div style={{ padding: 20, textAlign: "center", color: "#D4C7B8", fontSize: "0.85rem" }}>
                    Loading nearby places...
                  </div>
                ) : processedPlaces.length === 0 ? (
                  <div style={{ padding: 20, textAlign: "center", color: "#D4C7B8", fontSize: "0.85rem" }}>
                    No places found within {radiusKm} km radius.
                  </div>
                ) : (
                  processedPlaces.map((place) => {
                    const isSelected = selectedPlace && selectedPlace.id === place.id;
                    return (
                      <div
                        key={place.id}
                        onClick={() => onSelectPlace(place)}
                        style={{
                          background: isSelected ? "rgba(212, 175, 55, 0.18)" : "rgba(255, 255, 255, 0.04)",
                          border: isSelected ? "1.5px solid #D4AF37" : "1px solid rgba(212, 175, 55, 0.15)",
                          borderRadius: "12px",
                          padding: "12px",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          display: "flex",
                          gap: 12,
                        }}
                      >
                        <img
                          src={place.image || "https://images.unsplash.com/photo-1548013146-72479768bada?w=500&auto=format&fit=crop&q=80"}
                          alt={place.name}
                          style={{ width: "70px", height: "70px", borderRadius: "8px", objectFit: "cover", flexShrink: 0 }}
                        />
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                          <div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                              <h4 style={{ margin: 0, fontSize: "0.92rem", fontWeight: 700, color: "#FAF6EE" }}>{place.name}</h4>
                              <span style={{ fontSize: "0.72rem", color: "#FFD700", fontWeight: 800, display: "flex", alignItems: "center", gap: 2 }}>
                                <Star size={11} fill="#FFD700" color="#FFD700" />
                                {place.rating || "4.8"}
                              </span>
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "#D4C7B8", marginTop: 2 }}>{place.address || "Local Address"}</div>
                          </div>

                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                            <span style={{ fontSize: "0.72rem", color: "#D4AF37", fontWeight: 700 }}>
                              📍 {place.distance ? `${place.distance} km away` : "Nearby"}
                            </span>

                            <div style={{ display: "flex", gap: 6 }}>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onOpenPlaceModal(place);
                                }}
                                style={{
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  border: "1px solid rgba(212, 175, 55, 0.4)",
                                  background: "transparent",
                                  color: "#FAF6EE",
                                  fontSize: "0.72rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                }}
                              >
                                Details
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onChangeDestination(place);
                                  setShowDirectionsView(true);
                                }}
                                style={{
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  border: "none",
                                  background: "linear-gradient(135deg, #C85A17, #9A3412)",
                                  color: "#FAF6EE",
                                  fontSize: "0.72rem",
                                  fontWeight: 800,
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 3,
                                }}
                              >
                                <RouteIcon size={12} />
                                Directions
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

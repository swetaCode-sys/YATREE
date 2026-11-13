import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  MapPin,
  ArrowRight,
  Award,
  Navigation,
  LocateFixed,
  Sun,
  CloudSun,
  Wind,
  Thermometer,
  Route as RouteIcon,
  X,
  Car,
  Clock,
  Loader2,
  Footprints,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  Search,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../App.css";

import { fetchLiveWeather } from "../utils/weatherApi";
import { translations } from "../data/translations";
import { getTranslatedSite } from "../utils/translateSite";

// Path Explorer Feature Imports
import { useLiveLocation } from "../features/path-explorer/hooks/useLiveLocation";
import { fetchNearbyPlaces, calculateDistance } from "../features/path-explorer/api/osmService";
import { fetchRoadRoute } from "../features/path-explorer/services/mapplsRoutingService";
import { getCommunityVendors, addCommunityVendor } from "../features/path-explorer/services/communityVendorService";
import PathExplorerPanel from "../features/path-explorer/components/PathExplorerPanel";
import AddVendorModal from "../features/path-explorer/components/AddVendorModal";
import PlaceModal from "../features/path-explorer/components/PlaceModal";

function MapCenterHandler({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.flyTo([center.lat, center.lng], map.getZoom() < 12 ? 14 : map.getZoom(), { duration: 1.2 });
    }
  }, [map, center]);
  return null;
}

function MapPanListener({ onPanEnd }) {
  const map = useMap();
  useEffect(() => {
    const handleMoveEnd = () => {
      const c = map.getCenter();
      onPanEnd({ lat: c.lat, lng: c.lng });
    };
    map.on("moveend", handleMoveEnd);
    return () => map.off("moveend", handleMoveEnd);
  }, [map, onPanEnd]);
  return null;
}

function MapFitRouteBounds({ bounds }) {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [map, bounds]);
  return null;
}

// Recalculate Leaflet map size on maximize/restore toggle without reloading map tiles
function MapResizeHandler({ isMaximized }) {
  const map = useMap();
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 50);
    const t2 = setTimeout(() => map.invalidateSize(), 350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map, isMaximized]);
  return null;
}

const DEFAULT_CENTER = { lat: 20.2961, lng: 85.8245, name: "Bhubaneswar, Odisha" };

const categoryEmojis = {
  local_shops: "🛍️",
  hotels: "🏨",
  restaurants: "🍽️",
  food: "🥘",
  cafes: "☕",
  parks: "🌳",
  attractions: "🏛️",
  heritage: "🕌",
  shopping: "🛍️",
  hospitals: "🏥",
  fuel: "⛽",
  transport: "🚉",
};

const createCustomIcon = (site, isActive) => {
  const markerColor = site.category?.toLowerCase().includes("temple") ? "#FF7A45" : "#FFD700";
  const size = isActive ? 28 : 22;

  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: ${size}px;
        height: ${size}px;
        background: ${markerColor};
        border: ${isActive ? "3px solid white" : "2px solid #1A0C0B"};
        border-radius: 50%;
        box-shadow: 0 0 ${isActive ? "18px" : "8px"} ${markerColor};
        cursor: pointer;
        box-sizing: border-box;
      "></div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
};

const createPoiIcon = (category, name) => {
  const emoji = categoryEmojis[category] || "📍";
  return L.divIcon({
    className: "",
    html: `
      <div style="
        background: #1A0C0B;
        color: #FAF6EE;
        border: 1px solid #D4AF37;
        padding: 3px 6px;
        border-radius: 10px;
        font-size: 11px;
        font-weight: 800;
        box-shadow: 0 2px 8px rgba(0,0,0,0.5);
        white-space: nowrap;
        display: flex;
        align-items: center;
        gap: 3px;
      ">
        <span>${emoji}</span>
        <span>${name.substring(0, 12)}${name.length > 12 ? "..." : ""}</span>
      </div>
    `,
    iconSize: [110, 24],
    iconAnchor: [55, 12],
  });
};

const createUserLocationIcon = () =>
  L.divIcon({
    className: "",
    html: `<div class="custom-user-location-dot"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

export default function InteractiveMap({ sites = [], onSelectSite, currentLanguage = "en" }) {
  const t = translations[currentLanguage]?.map || translations.en.map;

  // Single authoritative GPS tracking hook
  const {
    location: liveLocation,
    accuracy,
    speed,
    isTracking,
    isLocating,
    error: gpsError,
    requestSingleLocation,
    startTracking,
    stopTracking,
  } = useLiveLocation();

  const [currentCenter, setCurrentCenter] = useState(DEFAULT_CENTER);
  const [pannedCenter, setPannedCenter] = useState(null);
  const [showSearchThisArea, setShowSearchThisArea] = useState(false);

  // Authoritative Maximize State
  const [isMaximized, setIsMaximized] = useState(false);

  // Active Site & Category States
  const [activeSiteId, setActiveSiteId] = useState(sites[0]?.id || "konark-sun-temple");
  const [selectedCategory, setSelectedCategory] = useState("local_shops");
  const [radiusKm, setRadiusKm] = useState(10);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [sortBy, setSortBy] = useState("recommended");

  // Places state
  const [places, setPlaces] = useState([]);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [modalPlace, setModalPlace] = useState(null);
  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);

  // Directions & Navigation View State
  const [showDirectionsView, setShowDirectionsView] = useState(false);
  const [customOrigin, setCustomOrigin] = useState(null);
  const [travelMode, setTravelMode] = useState("driving");
  const [routesData, setRoutesData] = useState(null);
  const [selectedRouteId, setSelectedRouteId] = useState("route_0");
  const [isNavigating, setIsNavigating] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Weather state
  const [weatherData, setWeatherData] = useState(null);

  const initialCenterSetRef = useRef(false);
  const lastFetchedRef = useRef(null);

  const effectiveOrigin = customOrigin || liveLocation || currentCenter;

  // ESC Key listener to restore map view when maximized
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isMaximized) {
        setIsMaximized(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMaximized]);

  // Auto-center map when GPS fix is acquired
  useEffect(() => {
    if (liveLocation && !initialCenterSetRef.current) {
      initialCenterSetRef.current = true;
      setCurrentCenter(liveLocation);
    }
  }, [liveLocation]);

  // Load Nearby Places (with smart 500m movement guard)
  const loadPlaces = useCallback((lat, lng, category, radius, signal) => {
    setIsLoadingPlaces(true);
    fetchNearbyPlaces(lat, lng, category, radius, signal)
      .then((mapplsData) => {
        let combined = [...mapplsData];
        if (category === "local_shops") {
          const communityVendors = getCommunityVendors(lat, lng, radius);
          combined = [...communityVendors, ...combined];
        }
        setPlaces(combined);
        setIsLoadingPlaces(false);
        lastFetchedRef.current = { lat, lng, category, radiusKm: radius };
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("Error loading places:", err);
          setIsLoadingPlaces(false);
        }
      });
  }, []);

  useEffect(() => {
    if (!currentCenter || !currentCenter.lat || !currentCenter.lng) return;

    const last = lastFetchedRef.current;
    if (last) {
      const movedKm = calculateDistance(last.lat, last.lng, currentCenter.lat, currentCenter.lng);
      if (movedKm < 0.5 && last.category === selectedCategory && last.radiusKm === radiusKm) {
        return;
      }
    }

    const controller = new AbortController();
    loadPlaces(currentCenter.lat, currentCenter.lng, selectedCategory, radiusKm, controller.signal);

    return () => controller.abort();
  }, [currentCenter, selectedCategory, radiusKm, loadPlaces]);

  // Handle single location trigger
  const handleUseMyLocation = useCallback(() => {
    requestSingleLocation((coords) => {
      setCurrentCenter(coords);
    });
    startTracking((coords) => {
      setCurrentCenter(coords);
    });
  }, [requestSingleLocation, startTracking]);

  // Route calculation
  const updateRoute = useCallback(async (originLoc, destLoc, mode) => {
    if (!originLoc || !destLoc) return;
    setHasArrived(false);

    const res = await fetchRoadRoute(originLoc.lat, originLoc.lng, destLoc.lat, destLoc.lng, mode);
    if (res && res.primaryRoute) {
      setRoutesData(res);
      setSelectedRouteId(res.primaryRoute.id);
    }
  }, []);

  useEffect(() => {
    if (selectedPlace) {
      updateRoute(effectiveOrigin, selectedPlace, travelMode);
    } else {
      setRoutesData(null);
    }
  }, [selectedPlace, customOrigin, travelMode, effectiveOrigin, updateRoute]);

  const activeRoute = useMemo(() => {
    if (!routesData || !routesData.alternativeRoutes) return null;
    return routesData.alternativeRoutes.find((r) => r.id === selectedRouteId) || routesData.primaryRoute;
  }, [routesData, selectedRouteId]);

  // Clear Route Handler (Removes polyline, destination & route info while keeping GPS active)
  const handleClearRoute = useCallback(() => {
    setRoutesData(null);
    setSelectedPlace(null);
    setCustomOrigin(null);
    setIsNavigating(false);
    setHasArrived(false);
    setShowDirectionsView(false);
  }, []);

  // Handle pan end to trigger "Search this area"
  const handlePanEnd = useCallback((newCenter) => {
    if (currentCenter) {
      const dist = calculateDistance(currentCenter.lat, currentCenter.lng, newCenter.lat, newCenter.lng);
      if (dist > 0.3) {
        setPannedCenter(newCenter);
        setShowSearchThisArea(true);
      } else {
        setShowSearchThisArea(false);
      }
    }
  }, [currentCenter]);

  const handleSearchAreaClick = () => {
    if (pannedCenter) {
      setCurrentCenter(pannedCenter);
      setShowSearchThisArea(false);
    }
  };

  const handleVendorAdded = useCallback((vendorData) => {
    const created = addCommunityVendor(vendorData);
    if (created) {
      setPlaces((prev) => [created, ...prev]);
    }
  }, []);

  const handleSwapLocations = useCallback(() => {
    if (!selectedPlace) return;
    const oldOrigin = customOrigin || liveLocation || currentCenter;
    const oldDest = selectedPlace;
    setCustomOrigin(oldDest);
    setSelectedPlace(oldOrigin);
  }, [customOrigin, liveLocation, currentCenter, selectedPlace]);

  const rawActiveSite = sites.find((s) => s.id === activeSiteId) || sites[0];
  const activeSite = getTranslatedSite(rawActiveSite, currentLanguage) || rawActiveSite;

  useEffect(() => {
    if (activeSite?.latitude && activeSite?.longitude) {
      fetchLiveWeather(activeSite.latitude, activeSite.longitude).then((data) => {
        setWeatherData(data);
      });
    }
  }, [activeSiteId, activeSite]);

  return (
    <section className="map-section-wrapper" style={{ padding: "1rem 0" }}>
      <div className="container">
        {/* Header Title Section */}
        <div className="section-header" style={{ marginBottom: "1.5rem" }}>
          <div className="section-tag" style={{ background: "rgba(212, 175, 55, 0.2)", color: "#D4AF37" }}>
            <Compass size={15} />
            <span>YATREE PATH EXPLORER</span>
          </div>
          <h2 className="section-title" style={{ color: "#FAF6EE" }}>
            Interactive Map <span className="text-gradient-gold">& Path Explorer</span>
          </h2>
          <p className="section-subtitle" style={{ color: "#D4C7B8" }}>
            Discover real-time local businesses, heritage monuments, live GPS navigation & distance calculations.
          </p>
        </div>

        {/* Integrated Path Explorer Layout Container */}
        <div className={`path-explorer-map-wrapper ${isMaximized ? "maximized-mode" : ""}`}>
          {/* Collapsible Left Side Panel */}
          <PathExplorerPanel
            onSelectLocation={(loc) => {
              setCurrentCenter(loc);
              setSelectedPlace(null);
              setShowDirectionsView(false);
            }}
            onUseMyLocation={handleUseMyLocation}
            isLocating={isLocating}
            userLocation={liveLocation}
            accuracy={accuracy}
            speed={speed}
            places={places}
            isLoadingPlaces={isLoadingPlaces}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            radiusKm={radiusKm}
            onChangeRadius={setRadiusKm}
            ratingFilter={ratingFilter}
            onChangeRating={setRatingFilter}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            selectedPlace={selectedPlace}
            onSelectPlace={(place) => {
              setSelectedPlace(place);
              if (place?.lat && place?.lng) {
                setCurrentCenter({ lat: place.lat, lng: place.lng });
              }
            }}
            onOpenAddVendorModal={() => setIsAddVendorModalOpen(true)}
            onOpenPlaceModal={(place) => setModalPlace(place)}
            showDirectionsView={showDirectionsView}
            setShowDirectionsView={setShowDirectionsView}
            origin={effectiveOrigin}
            destination={selectedPlace}
            onChangeOrigin={setCustomOrigin}
            onChangeDestination={(dest) => {
              setSelectedPlace(dest);
              if (dest?.lat && dest?.lng) {
                setCurrentCenter({ lat: dest.lat, lng: dest.lng });
              }
            }}
            onSwapLocations={handleSwapLocations}
            travelMode={travelMode}
            onChangeTravelMode={setTravelMode}
            alternativeRoutes={routesData?.alternativeRoutes}
            selectedRouteId={selectedRouteId}
            onSelectRoute={setSelectedRouteId}
            activeRoute={activeRoute}
            isNavigating={isNavigating}
            onStartNavigation={() => setIsNavigating(true)}
            onStopNavigation={() => setIsNavigating(false)}
            onClearRoute={handleClearRoute}
            hasArrived={hasArrived}
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed((prev) => !prev)}
          />

          {/* Right Side Map Workspace (Single Map Instance) */}
          <div style={{ flex: 1, position: "relative", width: "100%", height: "100%" }}>
            {/* Prominent High-Contrast Maximize ↔ Restore Toggle Button */}
            <button
              type="button"
              aria-label={isMaximized ? "Restore map" : "Maximize map"}
              title={isMaximized ? "Restore map (Esc)" : "Maximize map"}
              onClick={() => setIsMaximized((prev) => !prev)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                zIndex: 20000,
                background: "#1A0C0B",
                color: "#FFD700",
                border: "1.5px solid #D4AF37",
                padding: "8px 14px",
                borderRadius: "10px",
                fontWeight: 800,
                fontSize: "0.85rem",
                display: "flex",
                alignItems: "center",
                gap: 6,
                boxShadow: "0 4px 16px rgba(0, 0, 0, 0.75)",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              <span>{isMaximized ? "Restore" : "Maximize"}</span>
            </button>

            {/* Floating "Search This Area" Button */}
            {showSearchThisArea && (
              <button
                onClick={handleSearchAreaClick}
                style={{
                  position: "absolute",
                  top: 16,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 1000,
                  background: "#1A0C0B",
                  color: "#FFD700",
                  border: "1.5px solid #D4AF37",
                  padding: "8px 18px",
                  borderRadius: 9999,
                  fontWeight: 800,
                  fontSize: "0.85rem",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.6)",
                  cursor: "pointer",
                }}
              >
                <Search size={15} />
                <span>Search this area</span>
              </button>
            )}

            {/* Floating Fit Route & Clear Route Controls on Map */}
            {activeRoute?.polyline && (
              <div style={{ position: "absolute", bottom: 20, right: 20, zIndex: 1000, display: "flex", gap: 8 }}>
                <button
                  onClick={() => {
                    setSelectedRouteId((prev) => prev);
                  }}
                  style={{
                    background: "linear-gradient(135deg, #C85A17, #9A3412)",
                    color: "#FAF6EE",
                    border: "1px solid #D4AF37",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    fontWeight: 800,
                    fontSize: "0.8rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  }}
                >
                  <Maximize2 size={14} />
                  <span>Fit Route</span>
                </button>

                <button
                  onClick={handleClearRoute}
                  style={{
                    background: "#1A0C0B",
                    color: "#FAF6EE",
                    border: "1px solid rgba(212, 175, 55, 0.5)",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
                  }}
                  title="Clear active route"
                >
                  <X size={14} />
                  <span>Clear Route</span>
                </button>
              </div>
            )}

            {/* Primary Leaflet Map Container */}
            <MapContainer
              center={[currentCenter.lat, currentCenter.lng]}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={true}
            >
              <MapResizeHandler isMaximized={isMaximized} />
              <MapCenterHandler center={currentCenter} />
              <MapPanListener onPanEnd={handlePanEnd} />

              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />

              {/* User Live Location Marker & Accuracy Circle */}
              {liveLocation && liveLocation.lat && liveLocation.lng && (
                <>
                  <Marker position={[liveLocation.lat, liveLocation.lng]} icon={createUserLocationIcon()}>
                    <Popup>
                      <div style={{ fontFamily: "sans-serif", textAlign: "center" }}>
                        <strong style={{ color: "#0284c7" }}>📍 You are here</strong>
                        {accuracy && <div style={{ fontSize: "11px", color: "#64748b" }}>Accuracy: {accuracy}m</div>}
                      </div>
                    </Popup>
                  </Marker>

                  {accuracy && (
                    <Circle
                      center={[liveLocation.lat, liveLocation.lng]}
                      radius={accuracy}
                      pathOptions={{ color: "#0284c7", fillColor: "#0284c7", fillOpacity: 0.15, weight: 1 }}
                    />
                  )}
                </>
              )}

              {/* Heritage Site Markers */}
              {sites.map((site) => {
                if (!site.latitude || !site.longitude) return null;
                const isSelected = activeSiteId === site.id;
                return (
                  <Marker
                    key={`site_${site.id}`}
                    position={[site.latitude, site.longitude]}
                    icon={createCustomIcon(site, isSelected)}
                    eventHandlers={{
                      click: () => {
                        setActiveSiteId(site.id);
                        setSelectedPlace({
                          id: site.id,
                          name: site.name,
                          lat: site.latitude,
                          lng: site.longitude,
                          category: "heritage",
                          address: site.location,
                          image: site.image,
                          rating: 4.9,
                        });
                      },
                    }}
                  >
                    <Popup>
                      <div style={{ textAlign: "center", fontFamily: "sans-serif" }}>
                        <strong style={{ color: "#C85A17", fontSize: "0.95rem" }}>{site.name}</strong>
                        <div style={{ fontSize: "0.78rem", color: "#6B5E55", marginTop: "2px" }}>{site.location}</div>
                        <button
                          onClick={() => {
                            setSelectedPlace({
                              id: site.id,
                              name: site.name,
                              lat: site.latitude,
                              lng: site.longitude,
                              category: "heritage",
                              address: site.location,
                            });
                            setShowDirectionsView(true);
                          }}
                          style={{
                            marginTop: "6px",
                            padding: "4px 8px",
                            background: "#C85A17",
                            color: "#fff",
                            border: "none",
                            borderRadius: "6px",
                            fontSize: "11px",
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          Directions
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Nearby POI Markers */}
              {places.slice(0, 40).map((place) => {
                if (!place.lat || !place.lng) return null;
                return (
                  <Marker
                    key={`poi_${place.id}`}
                    position={[place.lat, place.lng]}
                    icon={createPoiIcon(place.category, place.name)}
                    eventHandlers={{
                      click: () => {
                        setSelectedPlace(place);
                        setModalPlace(place);
                      },
                    }}
                  >
                    <Popup>
                      <div style={{ fontFamily: "sans-serif" }}>
                        <h4 style={{ margin: "0 0 4px 0", color: "#0f172a", fontSize: "14px" }}>{place.name}</h4>
                        <p style={{ margin: 0, fontSize: "12px", color: "#64748b" }}>
                          ⭐ {place.rating} • {place.category?.toUpperCase()}
                        </p>
                        <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "#0284c7", fontWeight: "bold" }}>
                          📍 {place.distance} km away
                        </p>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}

              {/* Calculated Route Polyline & Step Labels */}
              {activeRoute && activeRoute.polyline && (
                <>
                  <Polyline
                    positions={activeRoute.polyline}
                    pathOptions={{ color: "#0284c7", weight: 6, opacity: 0.9, lineCap: "round" }}
                  />
                  <MapFitRouteBounds bounds={activeRoute.polyline} />

                  {/* Step Distance Markers */}
                  {activeRoute.stepMarkers &&
                    activeRoute.stepMarkers.map((sm, idx) => (
                      <Marker
                        key={`sm_${idx}`}
                        position={[sm.lat, sm.lng]}
                        icon={L.divIcon({
                          className: "",
                          html: `<div style="background:#ffffff; border:1px solid #0284c7; color:#0284c7; padding:2px 6px; borderRadius:10px; fontWeight:800; fontSize:10px; boxShadow:0 2px 4px rgba(0,0,0,0.2);">📍 ${sm.label}</div>`,
                          iconSize: [60, 20],
                          iconAnchor: [30, 10],
                        })}
                      />
                    ))}
                </>
              )}
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Community Vendor Add Modal */}
      <AddVendorModal
        isOpen={isAddVendorModalOpen}
        onClose={() => setIsAddVendorModalOpen(false)}
        userLocation={liveLocation || currentCenter}
        onVendorAdded={handleVendorAdded}
      />

      {/* Place Details Modal */}
      {modalPlace && (
        <PlaceModal
          place={modalPlace}
          onClose={() => setModalPlace(null)}
          onGetDirections={(place) => {
            setModalPlace(null);
            setSelectedPlace(place);
            setShowDirectionsView(true);
          }}
        />
      )}
    </section>
  );
}

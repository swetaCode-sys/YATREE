import React, { useEffect, useRef, useState } from 'react';
import { createMapInstance, createCustomMarkerElement } from '../services/maplibreEngine';
import { useLocationContext } from '../context/LocationContext';
import { CloudSun, Layers, Navigation, Compass, Search, Filter, X } from 'lucide-react';
import PlaceDetailCard from './PlaceDetailCard';
import LocationPermissionModal from './LocationPermissionModal';
import PathExplorerPanel from './PathExplorerPanel';
import { geocodeSearch } from '../services/geocodingService';
import * as maplibregl from 'maplibre-gl';

export default function PanIndiaLiveMap({ items = [], onBookCategory }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);

  const {
    userLocation,
    isNearMeActive,
    requestGPSLocation,
    confirmGPSPermission,
    showPermissionModal,
    setShowPermissionModal,
    selectedCity,
    setSelectedCity,
    nearMeCategory,
    setNearMeCategory,
    weatherData,
    selectedPlaceForCard,
    setSelectedPlaceForCard,
    pathExplorerStops,
    addPathStop,
    routeDetails
  } = useLocationContext();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showPathExplorer, setShowPathExplorer] = useState(false);

  // Categories for Near Me Filter Chips
  const nearMeCategories = [
    { id: 'all', label: 'All Places', emoji: '📍' },
    { id: 'monuments', label: 'Heritage', emoji: '🏛️' },
    { id: 'food', label: 'Food & Cafes', emoji: '🍛' },
    { id: 'stays', label: 'Stays & Hotels', emoji: '🏨' },
    { id: 'experiences', label: 'Experiences', emoji: '🎢' },
    { id: 'healthcare', label: 'Healthcare', emoji: '🏥' },
    { id: 'transport', label: 'Transport', emoji: '🚆' },
    { id: 'services', label: 'Local Services', emoji: '🛍️' },
    { id: 'ev', label: 'EV Charging', emoji: '🔌' }
  ];

  // 1. Initialize MapLibre GL JS Instance
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialCenter = [78.9629, 20.5937]; // India center
    const { map } = createMapInstance(mapContainerRef.current, initialCenter, 5);
    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // 2. Center map when city or GPS location updates
  useEffect(() => {
    if (!mapRef.current) return;
    if (userLocation && isNearMeActive) {
      mapRef.current.flyTo({
        center: [userLocation.lng, userLocation.lat],
        zoom: 13,
        essential: true
      });
    } else if (selectedCity && selectedCity !== 'All') {
      const firstCityItem = items.find((i) => i.city === selectedCity);
      if (firstCityItem && firstCityItem.coordinates) {
        mapRef.current.flyTo({
          center: [firstCityItem.coordinates.lng, firstCityItem.coordinates.lat],
          zoom: 12,
          essential: true
        });
      }
    }
  }, [userLocation, isNearMeActive, selectedCity, items]);

  // 3. Render Custom Markers for Items
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const filtered = items.filter((item) => {
      if (nearMeCategory !== 'all' && item.category !== nearMeCategory) return false;
      return true;
    });

    filtered.forEach((item) => {
      if (!item.coordinates) return;
      const el = createCustomMarkerElement(item.category, item.title);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([item.coordinates.lng, item.coordinates.lat])
        .addTo(mapRef.current);

      el.addEventListener('click', () => {
        setSelectedPlaceForCard(item);
      });

      markersRef.current.push(marker);
    });
  }, [items, nearMeCategory, setSelectedPlaceForCard]);

  // 4. Render Route Polyline for Path-Explorer
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const sourceId = 'path-explorer-route';

    if (map.getSource(sourceId)) {
      map.removeLayer(sourceId);
      map.removeSource(sourceId);
    }

    if (routeDetails && routeDetails.polylineCoordinates.length >= 2) {
      if (!map.isStyleLoaded()) return;

      map.addSource(sourceId, {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: routeDetails.polylineCoordinates
          }
        }
      });

      map.addLayer({
        id: sourceId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#ea580c',
          'line-width': 5,
          'line-opacity': 0.85
        }
      });
    }
  }, [routeDetails]);

  // Debounced Universal Geocoding Search
  const handleSearchChange = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.length > 2) {
      const results = await geocodeSearch(val);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectSearchResult = (res) => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({ center: [res.lng, res.lat], zoom: 13 });
    setSelectedCity(res.city || res.name);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 shadow-2xl overflow-hidden mb-12 relative flex flex-col h-[650px] text-[#2b1103]">
      
      {/* Top Map Control Bar Overlay */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        
        {/* Left Search & GPS Controls */}
        <div className="flex items-center gap-2 pointer-events-auto bg-[#3a1805]/90 backdrop-blur-md p-2 rounded-2xl border border-orange-500/30 text-white shadow-xl max-w-md w-full">
          <Search className="w-4 h-4 text-orange-400 shrink-0 ml-1" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search Pan-India monuments, cities, hotels, doctors..."
            className="w-full bg-transparent text-xs text-white placeholder-amber-200/70 outline-none font-medium"
          />

          {/* Search Dropdown Results */}
          {searchResults.length > 0 && (
            <div className="absolute top-12 left-0 right-0 bg-[#fffdf5] text-[#2b1103] rounded-2xl shadow-2xl border border-amber-200 p-2 z-50">
              {searchResults.map((res, idx) => (
                <div
                  key={idx}
                  onClick={() => handleSelectSearchResult(res)}
                  className="p-2 text-xs hover:bg-amber-100 rounded-xl cursor-pointer font-medium border-b border-amber-100 last:border-0"
                >
                  <strong className="text-[#3a1805] block">{res.name}</strong>
                  <span className="text-amber-900/70 text-[11px]">{res.formatted}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Live Weather & Path Explorer Badges */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {weatherData && (
            <div className="bg-[#3a1805]/90 backdrop-blur-md px-3 py-2 rounded-2xl border border-orange-500/30 text-amber-200 text-xs font-bold flex items-center gap-2 shadow-xl">
              <CloudSun className="w-4 h-4 text-orange-400" />
              <span>{weatherData.tempC}°C • {weatherData.description}</span>
            </div>
          )}

          <button
            onClick={() => setShowPathExplorer(!showPathExplorer)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xl ${
              showPathExplorer ? 'bg-orange-600 text-white' : 'bg-[#3a1805]/90 text-amber-200 hover:bg-[#3a1805]'
            }`}
          >
            <Navigation className="w-4 h-4 text-orange-400" />
            <span>Path-Explorer ({pathExplorerStops.length})</span>
          </button>
        </div>

      </div>

      {/* Near Me Category Filter Chips Overlay */}
      <div className="absolute bottom-4 left-4 right-4 z-20 pointer-events-auto overflow-x-auto scrollbar-none flex items-center gap-1.5 bg-[#3a1805]/90 backdrop-blur-md p-2 rounded-2xl border border-orange-500/30 shadow-xl max-w-fit mx-auto">
        <button
          onClick={requestGPSLocation}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
            isNearMeActive ? 'bg-orange-600 text-white' : 'bg-[#250f02] text-amber-300'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>📍 GPS Near Me</span>
        </button>

        {nearMeCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setNearMeCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              nearMeCategory === cat.id
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-[#250f02] text-amber-200 hover:bg-amber-900/60'
            }`}
          >
            <span>{cat.emoji}</span> {cat.label}
          </button>
        ))}
      </div>

      {/* Primary MapLibre Container */}
      <div ref={mapContainerRef} className="w-full h-full relative z-10"></div>

      {/* Slide-over Place Detail Card / Mobile Bottom Sheet */}
      {selectedPlaceForCard && (
        <div className="absolute bottom-16 sm:bottom-6 right-4 left-4 sm:left-auto z-30 max-w-md w-full pointer-events-auto">
          <PlaceDetailCard
            rawItem={selectedPlaceForCard}
            onClose={() => setSelectedPlaceForCard(null)}
            onBookCategory={onBookCategory}
            onAddPathStop={addPathStop}
            isPathStopAdded={pathExplorerStops.some((p) => p.id === selectedPlaceForCard.id)}
          />
        </div>
      )}

      {/* Slide-over Path-Explorer Panel */}
      {showPathExplorer && (
        <div className="absolute top-16 right-4 z-30 max-w-md w-full pointer-events-auto">
          <PathExplorerPanel onClose={() => setShowPathExplorer(false)} />
        </div>
      )}

      {/* Pre-Permission Location Modal */}
      <LocationPermissionModal
        isOpen={showPermissionModal}
        onConfirm={confirmGPSPermission}
        onCancel={() => setShowPermissionModal(false)}
      />

    </div>
  );
}

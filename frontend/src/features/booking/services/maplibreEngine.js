import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

/**
 * MapLibre GL JS Core Engine Wrapper
 * Manages MapTiler vector styles, keyless OSM fallbacks, geolocate control, and markers.
 */

export function getMapStyleUrl() {
  const mapTilerKey = import.meta.env.VITE_MAPTILER_API_KEY;

  if (mapTilerKey && mapTilerKey !== 'your_maptiler_key') {
    return `https://api.maptiler.com/maps/streets-v2/style.json?key=${mapTilerKey}`;
  }

  // Keyless OpenStreetMap Raster/Vector fallback style
  return {
    version: 8,
    sources: {
      'osm-tiles': {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }
    },
    layers: [
      {
        id: 'osm-tiles-layer',
        type: 'raster',
        source: 'osm-tiles',
        minzoom: 0,
        maxzoom: 19
      }
    ]
  };
}

export function createMapInstance(containerElement, center = [78.9629, 20.5937], zoom = 5) {
  const style = getMapStyleUrl();

  const map = new maplibregl.Map({
    container: containerElement,
    style,
    center,
    zoom,
    pitchWithRotate: true,
    dragRotate: true
  });

  // Navigation Controls
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.FullscreenControl(), 'top-right');

  // Geolocate Control with enableHighAccuracy & trackUserLocation
  const geolocate = new maplibregl.GeolocateControl({
    positionOptions: {
      enableHighAccuracy: true
    },
    trackUserLocation: true,
    showAccuracyCircle: true,
    showUserLocation: true
  });
  map.addControl(geolocate, 'top-right');

  return { map, geolocate };
}

// Marker Emoji / Icon Lookup
export const CATEGORY_MARKER_EMOJIS = {
  user: '📍',
  monuments: '🏛️',
  food: '🍛',
  stays: '🏨',
  experiences: '🎢',
  healthcare: '🏥',
  transport: '🚆',
  services: '🛍️',
  ev: '🔌',
  fuel: '⛽',
  parking: '🅿️',
  atms: '🏧',
  cafes: '☕'
};

export function createCustomMarkerElement(category = 'stays', title = '') {
  const el = document.createElement('div');
  el.className = 'veda-maplibre-marker';
  const emoji = CATEGORY_MARKER_EMOJIS[category] || '📍';
  
  el.innerHTML = `
    <div style="
      background: #3a1805;
      color: #ffffff;
      border: 2px solid #ea580c;
      border-radius: 9999px;
      padding: 6px 10px;
      font-size: 14px;
      font-weight: bold;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: transform 0.2s;
    " onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'">
      <span>${emoji}</span>
    </div>
  `;
  return el;
}

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Helper component to center map on selected location
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.flyTo([center.lat, center.lng], 13, { duration: 1.2 });
    }
  }, [map, center]);
  return null;
}

// Helper to fit map bounds around markers & polyline
function MapFitBounds({ markers, userLocation }) {
  const map = useMap();
  useEffect(() => {
    const allCoords = [];
    if (userLocation) {
      allCoords.push([userLocation.latitude, userLocation.longitude]);
    }
    (markers || []).forEach(m => {
      if (m.coordinates) allCoords.push([m.coordinates.lat, m.coordinates.lng]);
    });

    if (allCoords.length > 0) {
      map.fitBounds(allCoords, { padding: [40, 40], maxZoom: 14 });
    }
  }, [map, markers, userLocation]);
  return null;
}

// Create custom numbered Leaflet marker icon
const createNumberedIcon = (number, isSelected) => L.divIcon({
  className: 'custom-veda-leaflet-marker',
  html: `
    <div style="
      width: ${isSelected ? '32px' : '26px'};
      height: ${isSelected ? '32px' : '26px'};
      background: ${isSelected ? 'linear-gradient(135deg, #FFD700, #F59E0B)' : 'linear-gradient(135deg, #C85A17, #D97706)'};
      border: ${isSelected ? '3px solid #FFFFFF' : '2px solid #FFFFFF'};
      border-radius: 50%;
      color: #FFFFFF;
      font-weight: 800;
      font-size: ${isSelected ? '0.85rem' : '0.75rem'};
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
      cursor: pointer;
      transition: all 0.25s ease;
    ">
      ${number}
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

// Create blue user location marker icon
const createUserLocationIcon = () => L.divIcon({
  className: 'user-location-marker',
  html: `
    <div style="
      width: 20px;
      height: 20px;
      background: #3B82F6;
      border: 3px solid #FFFFFF;
      border-radius: 50%;
      box-shadow: 0 0 14px rgba(59, 130, 246, 0.8);
    "></div>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

export default function VedaMap({ places = [], selectedPlace, onSelectPlace, userLocation }) {
  const defaultCenter = userLocation 
    ? [userLocation.latitude, userLocation.longitude]
    : (places.length > 0 && places[0].coordinates 
        ? [places[0].coordinates.lat, places[0].coordinates.lng]
        : [19.8876, 86.0945]);

  const polylineCoords = [];
  if (userLocation) {
    polylineCoords.push([userLocation.latitude, userLocation.longitude]);
  }
  places.filter(p => p.coordinates).forEach(p => {
    polylineCoords.push([p.coordinates.lat, p.coordinates.lng]);
  });

  return (
    <div className="veda-map-container" style={{ width: '100%', height: '320px', borderRadius: '12px', overflow: 'hidden', border: '1.5px solid rgba(200, 90, 23, 0.25)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
      <MapContainer 
        center={defaultCenter} 
        zoom={12} 
        scrollWheelZoom={false}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User Location Blue Marker & Accuracy Circle */}
        {userLocation && (
          <>
            <Marker 
              position={[userLocation.latitude, userLocation.longitude]}
              icon={createUserLocationIcon()}
            >
              <Popup>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1E40AF' }}>
                  🔵 YOU ARE HERE
                </div>
                <div style={{ fontSize: '0.72rem', color: '#4B5563' }}>
                  Accuracy: ±{userLocation.accuracy}m
                </div>
              </Popup>
            </Marker>
            {userLocation.accuracy && (
              <Circle
                center={[userLocation.latitude, userLocation.longitude]}
                radius={userLocation.accuracy}
                pathOptions={{ color: '#3B82F6', fillColor: '#3B82F6', fillOpacity: 0.15, weight: 1 }}
              />
            )}
          </>
        )}

        {/* Route Polyline */}
        {polylineCoords.length > 1 && (
          <Polyline 
            positions={polylineCoords} 
            color="#C85A17" 
            weight={4} 
            dashArray="6, 8" 
          />
        )}

        {/* Numbered Itinerary Markers */}
        {places.map((place, idx) => {
          if (!place.coordinates) return null;
          const isSelected = selectedPlace?.placeId === place.placeId;
          return (
            <Marker
              key={place.placeId || idx}
              position={[place.coordinates.lat, place.coordinates.lng]}
              icon={createNumberedIcon(idx + 1, isSelected)}
              eventHandlers={{
                click: () => onSelectPlace && onSelectPlace(place)
              }}
            >
              <Popup>
                <div style={{ padding: '0.2rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#2A1E17' }}>
                    {idx + 1}. {place.name}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#C85A17', fontWeight: 600 }}>
                    {place.category || 'Attraction'}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#6B5E55', marginTop: '0.2rem' }}>
                    {place.address}
                  </div>
                  <a 
                    href={place.osmUrl || `https://www.openstreetmap.org/#map=15/${place.coordinates.lat}/${place.coordinates.lng}`}
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.72rem', color: '#D97706', fontWeight: 700, display: 'inline-block', marginTop: '0.3rem' }}
                  >
                    View on OpenStreetMap ↗
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {selectedPlace && selectedPlace.coordinates && (
          <MapRecenter center={selectedPlace.coordinates} />
        )}

        {places.length > 0 && (
          <MapFitBounds markers={places} userLocation={userLocation} />
        )}
      </MapContainer>
    </div>
  );
}

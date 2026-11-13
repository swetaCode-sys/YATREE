import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Star, ArrowRight, X } from 'lucide-react';
import { normalizeBookingItem } from '../services/providerAdapter';

// Fix Leaflet Default Marker Icon Issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

// Helper component to center map smoothly on location changes
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.lat && center.lng) {
      map.setView([center.lat, center.lng], 12, { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function MapViewSplit({ items = [], selectedItem, onSelectItem, onBookItem, onCloseMap }) {
  const normalizedItems = items.map(normalizeBookingItem);
  const defaultCenter = selectedItem?.coordinates || (normalizedItems[0]?.coordinates) || { lat: 20.2961, lng: 85.8245 };

  return (
    <div className="bg-[#fffdf5] rounded-3xl border border-amber-200 overflow-hidden shadow-xl mb-8 relative flex flex-col md:flex-row h-[500px]">
      
      {/* Map Container */}
      <div className="w-full md:w-2/3 h-full relative z-10">
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={12}
          scrollWheelZoom={false}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapRecenter center={selectedItem?.coordinates || defaultCenter} />

          {normalizedItems.map((item) => {
            const isSelected = selectedItem?.id === item.id;
            return (
              <Marker
                key={item.id}
                position={[item.coordinates.lat, item.coordinates.lng]}
                eventHandlers={{
                  click: () => onSelectItem(item)
                }}
              >
                <Popup>
                  <div className="text-xs font-sans space-y-1 p-1 max-w-[200px]">
                    <div className="font-bold text-[#3a1805] text-sm line-clamp-1">{item.title}</div>
                    <div className="text-orange-700 font-semibold">{item.subCategory} • ₹{item.price.amount}</div>
                    <div className="text-gray-600 truncate">{item.city}, {item.state}</div>
                    <button
                      onClick={() => onBookItem(item)}
                      className="mt-2 w-full py-1 bg-orange-600 text-white rounded font-bold text-[11px]"
                    >
                      Book / Select
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {onCloseMap && (
          <button
            onClick={onCloseMap}
            className="absolute top-4 right-4 z-20 p-2 bg-[#3a1805] text-amber-200 rounded-full shadow-lg hover:bg-[#250f02]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Selected Item Details Sidebar */}
      <div className="w-full md:w-1/3 bg-[#fdfbf7] border-t md:border-t-0 md:border-l border-amber-200 p-5 overflow-y-auto flex flex-col justify-between">
        {selectedItem ? (
          <div className="space-y-4">
            <div className="relative h-36 rounded-2xl overflow-hidden bg-amber-100">
              <img src={selectedItem.image} alt={selectedItem.title} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase">
                {selectedItem.subCategory}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-1 text-xs text-orange-700 font-bold">
                <MapPin className="w-3.5 h-3.5" />
                {selectedItem.city}, {selectedItem.state}
              </div>
              <h3 className="font-serif text-lg font-bold text-[#3a1805] mt-1">{selectedItem.title}</h3>
              <p className="text-xs text-amber-950/75 mt-1 line-clamp-3">{selectedItem.description}</p>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-amber-200 text-xs space-y-1 font-medium">
              <div className="flex justify-between">
                <span className="text-amber-900/70">Provider:</span>
                <strong className="text-[#3a1805]">{selectedItem.providerInfo.providerName}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-900/70">Rating:</span>
                <strong className="text-orange-700 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {selectedItem.rating}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-900/70">Rate:</span>
                <strong className="text-[#3a1805]">₹{selectedItem.price.amount} {selectedItem.price.unit}</strong>
              </div>
            </div>

            <button
              onClick={() => onBookItem(selectedItem)}
              className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
            >
              <span>{selectedItem.providerInfo.officialUrl ? 'Official Booking Site' : 'Book Selected Service'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="text-center py-12 my-auto text-amber-900/70">
            <Navigation className="w-10 h-10 text-orange-600 mx-auto mb-2 animate-bounce" />
            <h4 className="font-bold text-sm text-[#3a1805]">Interactive Map View</h4>
            <p className="text-xs mt-1">Click any pin marker on the map to inspect details, directions, and rates.</p>
          </div>
        )}
      </div>

    </div>
  );
}

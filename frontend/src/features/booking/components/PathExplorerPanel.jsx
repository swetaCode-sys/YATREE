import React from 'react';
import { Navigation, Clock, MapPin, Trash2, Car, Footprints, Bike, Sparkles, X } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';

export default function PathExplorerPanel({ onClose }) {
  const {
    pathExplorerStops,
    travelMode,
    setTravelMode,
    routeDetails,
    removePathStop,
    clearPathRoute
  } = useLocationContext();

  return (
    <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 shadow-2xl p-5 sm:p-6 text-[#2b1103] relative space-y-4">
      
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#3a1805]/80 hover:bg-[#3a1805] text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="p-2.5 rounded-2xl bg-orange-600 text-white shadow-md">
          <Navigation className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-serif text-lg font-bold text-[#3a1805]">Path-Explorer Route Planner</h3>
          <p className="text-xs text-amber-950/70">Build multi-stop itineraries and calculate live routes across India.</p>
        </div>
      </div>

      {/* Travel Mode Selector */}
      <div className="bg-amber-100/60 p-1.5 rounded-2xl border border-amber-200 flex items-center justify-around text-xs font-bold">
        <button
          onClick={() => setTravelMode('driving')}
          className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            travelMode === 'driving' ? 'bg-[#3a1805] text-white shadow-md' : 'text-[#3a1805] hover:bg-amber-200/50'
          }`}
        >
          <Car className="w-4 h-4 text-orange-400" />
          <span>Driving</span>
        </button>

        <button
          onClick={() => setTravelMode('walking')}
          className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            travelMode === 'walking' ? 'bg-[#3a1805] text-white shadow-md' : 'text-[#3a1805] hover:bg-amber-200/50'
          }`}
        >
          <Footprints className="w-4 h-4 text-orange-400" />
          <span>Walking</span>
        </button>

        <button
          onClick={() => setTravelMode('cycling')}
          className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            travelMode === 'cycling' ? 'bg-[#3a1805] text-white shadow-md' : 'text-[#3a1805] hover:bg-amber-200/50'
          }`}
        >
          <Bike className="w-4 h-4 text-orange-400" />
          <span>Cycling</span>
        </button>
      </div>

      {/* Stops List */}
      {pathExplorerStops.length > 0 ? (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-amber-900 uppercase">Ordered Stops ({pathExplorerStops.length})</div>
          {pathExplorerStops.map((stop, idx) => (
            <div key={stop.id} className="bg-white p-3 rounded-2xl border border-amber-200 flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px] font-extrabold">
                  {idx + 1}
                </span>
                <span className="text-[#3a1805] truncate max-w-[180px]">{stop.title || stop.name}</span>
              </div>

              <button
                onClick={() => removePathStop(stop.id)}
                className="p-1 rounded text-red-600 hover:bg-red-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white p-6 rounded-2xl text-center border border-amber-200 text-xs text-amber-900/70">
          <MapPin className="w-8 h-8 text-orange-600 mx-auto mb-2" />
          Click any map marker and select "Add to Path" to build your custom multi-stop route.
        </div>
      )}

      {/* Route Details Summary */}
      {routeDetails && (
        <div className="bg-[#3a1805] text-white p-4 rounded-2xl space-y-2 border border-orange-500/30 text-xs">
          <div className="flex justify-between border-b border-orange-500/20 pb-1.5 font-bold">
            <span>Total Route Distance:</span>
            <span className="text-orange-400 text-sm">{routeDetails.totalDistanceKm} km</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>Estimated Travel Time:</span>
            <span className="text-orange-400 text-sm">{routeDetails.estimatedTimeMins} Mins</span>
          </div>
        </div>
      )}

      {pathExplorerStops.length > 0 && (
        <button
          onClick={clearPathRoute}
          className="w-full py-2.5 rounded-xl border border-amber-300 text-red-700 font-bold text-xs hover:bg-red-50"
        >
          Clear Path Route
        </button>
      )}

    </div>
  );
}

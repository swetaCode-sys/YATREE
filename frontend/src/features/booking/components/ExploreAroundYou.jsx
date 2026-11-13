import React from 'react';
import { MapPin, Navigation, Compass, ArrowRight, ShieldCheck } from 'lucide-react';
import UniversalCard from './UniversalCard';

export default function ExploreAroundYou({
  isNearMeActive,
  currentCity,
  nearbyItems = [],
  onToggleNearMe,
  onSelectCity,
  onViewDetails,
  onBook,
  onSelectOnMap
}) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
      
      <div className="bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-xl text-[#2b1103]">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-200 pb-5 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-bold mb-2">
              <Navigation className="w-4 h-4 text-orange-600 animate-pulse" />
              {isNearMeActive ? 'GPS Live Location Active' : 'Location Discovery Engine'}
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3a1805]">
              Explore Around You
            </h2>
            <p className="text-xs text-amber-950/75 mt-1">
              {isNearMeActive
                ? `Based on your current GPS location • Showing closest verified services, stays, & heritage spots.`
                : currentCity !== 'All'
                ? `Exploring services, attractions & stays around ${currentCity}.`
                : `Choose a destination or turn on 'Near Me' to explore nearby places.`}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onToggleNearMe}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                isNearMeActive
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-[#3a1805] text-amber-200 hover:bg-[#250f02]'
              }`}
            >
              <Navigation className="w-4 h-4 text-orange-400" />
              <span>{isNearMeActive ? 'GPS Active (Click to Reset)' : 'Enable Near Me GPS'}</span>
            </button>
          </div>
        </div>

        {/* Nearby Cards Row */}
        {nearbyItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {nearbyItems.slice(0, 3).map((item) => (
              <UniversalCard
                key={item.id}
                rawItem={item}
                onViewDetails={onViewDetails}
                onBook={onBook}
                onSelectOnMap={onSelectOnMap}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#fffdf5] rounded-2xl p-8 text-center border border-amber-200 max-w-md mx-auto my-4">
            <Compass className="w-10 h-10 text-orange-600 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-[#3a1805]">Select a Destination to Explore Around You</h4>
            <p className="text-xs text-amber-900/70 mt-1">
              Click 'Enable Near Me GPS' or pick any Indian city in the header location selector.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}

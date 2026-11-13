import React from 'react';
import { DESTINATIONS } from '../data/hotels';
import { SlidersHorizontal, MapPin } from 'lucide-react';

export default function FilterSort({
  selectedDestination,
  onDestinationChange,
  sortBy,
  onSortChange,
  totalResultsCount
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-3xl p-4 border border-amber-200 shadow-sm">
        
        {/* Destination Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          <span className="text-xs font-bold text-[#3a1805] uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-orange-600" />
            Location:
          </span>
          {DESTINATIONS.map((dest) => {
            const isActive = selectedDestination.toLowerCase() === dest.toLowerCase();
            return (
              <button
                key={dest}
                onClick={() => onDestinationChange(dest)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#3a1805] text-white shadow-md shadow-[#3a1805]/20 ring-2 ring-orange-500'
                    : 'bg-[#fffdf5] text-[#3a1805] border border-amber-200 hover:bg-amber-100/60'
                }`}
              >
                {dest === 'All' ? 'All Odisha' : dest}
              </button>
            );
          })}
        </div>

        {/* Sort Controls & Counter */}
        <div className="flex items-center justify-between md:justify-end gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-amber-100">
          <span className="text-xs font-semibold text-amber-900/80">
            Found <strong className="text-[#3a1805] font-bold">{totalResultsCount}</strong> stays
          </span>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-orange-600" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-[#fffdf5] border border-amber-300 text-[#2b1103] text-xs rounded-xl p-2 font-bold outline-none cursor-pointer focus:ring-2 focus:ring-orange-500"
            >
              <option value="recommended">Sort by: Recommended</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating-high">Rating: Highest First</option>
            </select>
          </div>
        </div>

      </div>
    </div>
  );
}

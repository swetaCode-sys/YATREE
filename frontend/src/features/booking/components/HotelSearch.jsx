import React, { useState } from 'react';
import { Search, MapPin, Calendar, Users, RotateCcw } from 'lucide-react';
import { DESTINATIONS } from '../data/hotels';

export default function HotelSearch({ onSearch, currentSearch }) {
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const [destination, setDestination] = useState(currentSearch.destination || 'All');
  const [checkIn, setCheckIn] = useState(currentSearch.checkIn || today);
  const [checkOut, setCheckOut] = useState(currentSearch.checkOut || tomorrow);
  const [guests, setGuests] = useState(currentSearch.guests || 2);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch({
      destination,
      checkIn,
      checkOut,
      guests: Number(guests)
    });
  };

  const handleReset = () => {
    const resetValues = {
      destination: 'All',
      checkIn: today,
      checkOut: tomorrow,
      guests: 2
    };
    setDestination('All');
    setCheckIn(today);
    setCheckOut(tomorrow);
    setGuests(2);
    onSearch(resetValues);
  };

  return (
    <div className="relative -mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20 mb-8">
      <form 
        onSubmit={handleSubmit}
        className="bg-[#fffdf5] rounded-3xl shadow-xl shadow-[#3a1805]/10 border border-amber-200 p-4 md:p-6 transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          
          {/* Destination Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#3a1805] uppercase tracking-wider flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-orange-600" />
              Destination
            </label>
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full bg-white border border-amber-300 text-[#2b1103] text-sm rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 p-3 outline-none font-medium cursor-pointer transition-colors shadow-sm"
            >
              {DESTINATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc === 'All' ? '📍 All Destinations in Odisha' : `📍 ${loc}`}
                </option>
              ))}
            </select>
          </div>

          {/* Check-in Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#3a1805] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-orange-600" />
              Check-in Date
            </label>
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-white border border-amber-300 text-[#2b1103] text-sm rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 p-3 outline-none font-medium transition-colors shadow-sm"
              required
            />
          </div>

          {/* Check-out Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#3a1805] uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-orange-600" />
              Check-out Date
            </label>
            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full bg-white border border-amber-300 text-[#2b1103] text-sm rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 p-3 outline-none font-medium transition-colors shadow-sm"
              required
            />
          </div>

          {/* Guests Count */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#3a1805] uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-4 h-4 text-orange-600" />
              Guests
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full bg-white border border-amber-300 text-[#2b1103] text-sm rounded-2xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 p-3 outline-none font-medium cursor-pointer transition-colors shadow-sm"
            >
              <option value={1}>1 Guest (Solo)</option>
              <option value={2}>2 Guests (Couple / Pair)</option>
              <option value={3}>3 Guests (Family)</option>
              <option value={4}>4 Guests (Family / Group)</option>
              <option value={5}>5+ Guests (Large Group)</option>
            </select>
          </div>

        </div>

        {/* Buttons Action Bar */}
        <div className="mt-4 pt-4 border-t border-amber-200/60 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-amber-900/80 font-medium">
            Showing verified Odisha stays with immediate instant booking preview
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3 rounded-2xl border border-amber-300 text-[#3a1805] hover:bg-amber-100/60 text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
              title="Reset search criteria"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer transform active:scale-95"
            >
              <Search className="w-4 h-4 stroke-[2.5]" />
              <span>Search Hotels</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

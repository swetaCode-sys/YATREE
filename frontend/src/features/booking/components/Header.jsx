import React, { useState } from 'react';
import { Building2, MapPin, Settings, Radio, Navigation, BookmarkCheck, PackageCheck, Map } from 'lucide-react';
import { INDIA_LOCATIONS } from '../data/indiaLocations';

export default function Header({
  selectedCity,
  onSelectCity,
  isNearMeActive,
  onToggleNearMe,
  selectedLang,
  onSelectLang,
  onToggleLiveMap,
  isLiveMapOpen,
  onOpenMyBookings,
  onOpenBundle,
  onOpenAdmin,
  myBookingsCount = 0
}) {
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-[#3a1805] text-amber-50 shadow-xl border-b border-orange-500/20">
      
      {/* Top Engine Banner */}
      <div className="bg-[#2b1103] py-1.5 px-4 text-center border-b border-amber-900/40 text-[11px] font-medium text-amber-200/90 flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
            <span>VEDA AI ENGINE • Pan-India Live Travel Map, Heritage & Services Marketplace</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center shadow-lg shadow-orange-600/30 ring-2 ring-orange-400/40">
              <Building2 className="w-6 h-6 text-white stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-serif text-2xl font-bold tracking-tight text-white">
                  Veda AI
                </span>
                <span className="px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-extrabold bg-orange-500/20 text-orange-300 border border-orange-500/40 rounded-full shadow-sm">
                  LIVE TRAVEL MAP
                </span>
              </div>
              <p className="text-xs text-amber-200/80 font-medium flex items-center gap-1">
                <MapPin className="w-3 h-3 text-orange-400" />
                All India Live Map & Discovery
              </p>
            </div>
          </div>

          {/* Location Selector & Near Me Mode */}
          <div className="hidden lg:flex items-center space-x-2 bg-[#2b1103] p-1.5 rounded-2xl border border-amber-900/60">
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                className="px-3.5 py-1.5 rounded-xl bg-[#3a1805] text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-amber-800/60"
              >
                <MapPin className="w-3.5 h-3.5 text-orange-400" />
                <span>📍 {selectedCity}</span>
              </button>

              {showLocationDropdown && (
                <div className="absolute top-10 left-0 w-64 bg-[#fffdf5] text-[#2b1103] rounded-2xl shadow-2xl border border-amber-200 p-2 z-50 max-h-72 overflow-y-auto">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-amber-900/70 border-b border-amber-200">
                    Select Indian City / Region
                  </div>
                  <button
                    onClick={() => {
                      onSelectCity('All');
                      setShowLocationDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-amber-100/60"
                  >
                    📍 All of India
                  </button>
                  {INDIA_LOCATIONS.map((loc) => (
                    <div key={loc.state} className="py-1">
                      <div className="px-3 text-[11px] font-bold text-orange-800 bg-amber-50 rounded">{loc.state}</div>
                      {loc.cities.map((c) => (
                        <button
                          key={c.name}
                          onClick={() => {
                            onSelectCity(c.name);
                            setShowLocationDropdown(false);
                          }}
                          className={`w-full text-left px-3 py-1 rounded-xl text-xs font-medium hover:bg-amber-100 ${
                            selectedCity === c.name ? 'font-bold text-orange-700' : ''
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Near Me Toggle */}
            <button
              type="button"
              onClick={onToggleNearMe}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                isNearMeActive
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-[#3a1805] text-amber-200 hover:bg-amber-900 border border-amber-800/60'
              }`}
            >
              <Navigation className="w-3.5 h-3.5 text-orange-400" />
              <span>Near Me</span>
            </button>
          </div>

          {/* Navigation Action Buttons */}
          <div className="flex items-center space-x-2">
            <button
              onClick={onToggleLiveMap}
              className={`flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isLiveMapOpen ? 'bg-orange-600 text-white shadow-md' : 'bg-amber-900/60 text-amber-200 border border-amber-700/50 hover:bg-amber-900'
              }`}
            >
              <Map className="w-4 h-4 text-orange-400" />
              <span className="hidden sm:inline">Live Map</span>
            </button>

            <button
              onClick={onOpenBundle}
              className="hidden sm:flex items-center space-x-1 px-3 py-2 rounded-xl bg-amber-900/60 hover:bg-amber-900 text-amber-200 border border-amber-700/50 text-xs font-bold transition-all cursor-pointer"
            >
              <PackageCheck className="w-4 h-4 text-orange-400" />
              <span>Bundle</span>
            </button>

            <button
              onClick={onOpenMyBookings}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-amber-900/60 hover:bg-amber-900 text-amber-200 border border-amber-700/50 text-xs font-bold transition-all cursor-pointer relative"
            >
              <BookmarkCheck className="w-4 h-4 text-orange-400" />
              <span className="hidden sm:inline">Bookings</span>
              {myBookingsCount > 0 && (
                <span className="bg-orange-500 text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
                  {myBookingsCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenAdmin}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white text-xs font-bold shadow-lg shadow-orange-600/25 border border-orange-400/40 transition-all cursor-pointer transform active:scale-95"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

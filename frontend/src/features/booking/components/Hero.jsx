import React from 'react';
import { Sparkles, Compass, Navigation, ShieldCheck, Award, MapPin } from 'lucide-react';

export default function Hero({ onExploreNearMe, onExploreIndia }) {
  return (
    <div className="relative bg-[#3a1805] text-white overflow-hidden py-14 md:py-18 border-b border-orange-500/20">
      {/* Background Glow Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(#ea580c_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-10">
        
        {/* Main Text Content */}
        <div className="max-w-2xl text-center lg:text-left space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-extrabold shadow-sm tracking-wider uppercase">
            <Compass className="w-4 h-4 text-orange-400" />
            EXPLORE INDIA • BOOK EXPERIENCES • DISCOVER LOCALLY
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
            Everything You Need for Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-orange-200">Journey Across India</span>
          </h1>

          <div className="text-orange-300 text-sm sm:text-base font-bold font-serif tracking-wide">
            Stay. Travel. Explore. Experience.
          </div>

          <p className="text-sm sm:text-base text-amber-100/90 font-normal leading-relaxed">
            Discover stays, transport, heritage experiences, local food, activities, healthcare and essential services wherever your journey takes you.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <button
              onClick={onExploreNearMe}
              className="px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-lg shadow-orange-600/30 flex items-center gap-2 transition-all cursor-pointer transform active:scale-95"
            >
              <Navigation className="w-4 h-4" />
              <span>Explore Near Me</span>
            </button>

            <button
              onClick={onExploreIndia}
              className="px-6 py-3.5 rounded-2xl bg-[#2b1103] hover:bg-[#200c02] text-amber-200 border border-orange-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              <span>Explore India</span>
            </button>
          </div>
        </div>

        {/* Dynamic Feature Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 w-full lg:w-80 shrink-0">
          
          <div className="bg-[#250f02]/85 backdrop-blur border border-orange-500/30 p-5 rounded-3xl flex items-start gap-3 shadow-xl">
            <div className="p-3 rounded-2xl bg-orange-600/20 text-orange-400 shrink-0">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Explore Popular Destinations</h4>
              <p className="text-xs text-amber-200/70 mt-0.5">Jaipur, Mumbai, Delhi, Goa, Varanasi, Puri, Bengaluru & Agra</p>
            </div>
          </div>

          <div className="bg-[#250f02]/85 backdrop-blur border border-orange-500/30 p-5 rounded-3xl flex items-start gap-3 shadow-xl">
            <div className="p-3 rounded-2xl bg-orange-600/20 text-orange-400 shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Travel Essentials</h4>
              <p className="text-xs text-amber-200/70 mt-0.5">Everything you need before, during & after your journey across India</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

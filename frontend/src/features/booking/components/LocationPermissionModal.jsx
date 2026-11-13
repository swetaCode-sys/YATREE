import React from 'react';
import { MapPin, Navigation, ShieldCheck, X } from 'lucide-react';

export default function LocationPermissionModal({ isOpen, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 max-w-md w-full p-6 text-[#2b1103] shadow-2xl relative">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 rounded-xl text-amber-800 hover:bg-amber-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-4 pt-2">
          <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto shadow-md">
            <Navigation className="w-8 h-8 animate-pulse" />
          </div>

          <h3 className="font-serif text-xl font-bold text-[#3a1805]">
            Enable Live GPS Location
          </h3>

          <p className="text-xs text-amber-950/80 leading-relaxed">
            Allow Veda AI to access your location to discover places, services and experiences near you across India.
          </p>

          <div className="bg-amber-100/60 p-3 rounded-2xl border border-amber-200 text-left text-[11px] text-amber-950 space-y-1 font-medium">
            <div className="flex items-center gap-1.5 font-bold text-[#3a1805]">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Privacy Protection
            </div>
            <p>Your location is stored strictly in memory for live map distance calculation and is never shared.</p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl border border-amber-300 text-[#3a1805] text-xs font-bold hover:bg-amber-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-lg shadow-orange-600/30 flex items-center justify-center gap-1 cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              <span>Allow Location</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

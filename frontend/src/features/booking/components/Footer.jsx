import React from 'react';
import { Building2, Heart, ShieldAlert } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#250f02] text-amber-200/80 text-xs border-t border-amber-900/60 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Brand Col */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-orange-600 flex items-center justify-center text-white font-bold">
                <Building2 className="w-5 h-5 stroke-[2.5]" />
              </div>
              <span className="font-serif text-xl font-bold text-white tracking-tight">Yatree</span>
            </div>
            <p className="text-amber-200/70 text-xs leading-relaxed">
              Elevating tourism with handcrafted heritage hotel stays and location marketplace experiences across destinations.
            </p>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Popular Destinations</h4>
            <ul className="space-y-2">
              <li><span className="hover:text-orange-400 transition-colors">Bhubaneswar Temple Stays</span></li>
              <li><span className="hover:text-orange-400 transition-colors">Puri Beachfront Resorts</span></li>
              <li><span className="hover:text-orange-400 transition-colors">Konark Sun Heritage Lodges</span></li>
              <li><span className="hover:text-orange-400 transition-colors">Cuttack Riverfront Mansions</span></li>
            </ul>
          </div>

          {/* Hotel Features */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Location Marketplace</h4>
            <ul className="space-y-2">
              <li><span>Guided Heritage Trails</span></li>
              <li><span>Jet Ski & Water Sports</span></li>
              <li><span>Silver Wire Filigree Art</span></li>
              <li><span>Culinary & Food Safaris</span></li>
            </ul>
          </div>

          {/* Demo Notice */}
          <div className="bg-[#3a1805] border border-amber-900/60 p-4 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5 text-orange-400 font-bold text-xs">
              <ShieldAlert className="w-4 h-4" />
              <span>Interactive Travel Platform</span>
            </div>
            <p className="text-[11px] text-amber-200/70 leading-normal">
              Standalone live application built for Yatree Hotel Booking with dynamic LocalStorage persistence and Location Marketplace support.
            </p>
          </div>

        </div>

        <div className="pt-6 border-t border-amber-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p>© {new Date().getFullYear()} Yatree Odisha Stays & Location Marketplace. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500" /> for Odisha & Global Tourism
          </p>
        </div>
      </div>
    </footer>
  );
}

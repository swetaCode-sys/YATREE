import React, { useState } from 'react';
import { PackageCheck, MapPin, Calendar, CheckCircle2, ArrowRight, Sparkles, Trash2, Plus } from 'lucide-react';
import { PAN_INDIA_DATASET } from '../data/panIndiaDataset';
import { normalizeBookingItem } from '../services/providerAdapter';

export default function TravelBundleBuilder({ selectedCity = 'Jaipur', onBookBundle }) {
  const allNormalized = PAN_INDIA_DATASET.map(normalizeBookingItem);
  const cityItems = allNormalized.filter((item) => item.city.toLowerCase() === selectedCity.toLowerCase() || selectedCity === 'All');
  
  // Suggested bundle items
  const defaultStay = cityItems.find((i) => i.category === 'stays') || allNormalized.find((i) => i.category === 'stays');
  const defaultTransport = cityItems.find((i) => i.category === 'transport') || allNormalized.find((i) => i.category === 'transport');
  const defaultMonument = cityItems.find((i) => i.category === 'monuments') || allNormalized.find((i) => i.category === 'monuments');
  const defaultFood = cityItems.find((i) => i.category === 'food') || allNormalized.find((i) => i.category === 'food');

  const [bundleItems, setBundleItems] = useState([defaultStay, defaultTransport, defaultMonument, defaultFood].filter(Boolean));
  const [bundleTitle, setBundleTitle] = useState(`${selectedCity} Ultimate Heritage & Travel Package`);

  const totalBundlePrice = bundleItems.reduce((acc, curr) => acc + (curr.price?.amount || 0), 0);

  const removeItem = (id) => {
    setBundleItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleConfirmBundle = () => {
    onBookBundle({
      title: bundleTitle,
      city: selectedCity,
      items: bundleItems,
      totalPrice: totalBundlePrice
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      <div className="bg-[#3a1805] text-white rounded-3xl p-6 sm:p-8 border border-orange-500/30 shadow-2xl relative overflow-hidden">
        
        {/* Subtle Glow Background */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-orange-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-orange-500/20 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-2">
                <PackageCheck className="w-4 h-4 text-orange-400" />
                Veda Travel Bundle Architect
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Bundle Your Entire {selectedCity} Journey
              </h2>
              <p className="text-xs text-amber-200/80 mt-1">
                Package Hotel + Transport + Monument Pass + Authentic Food + Local Services into one seamless itinerary.
              </p>
            </div>

            <div className="text-left md:text-right bg-[#250f02] p-4 rounded-2xl border border-orange-500/30">
              <span className="text-xs text-amber-200 block uppercase font-bold">Combined Package Value</span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-orange-400">
                ₹{totalBundlePrice.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Bundle Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {bundleItems.map((item, idx) => (
              <div key={item.id} className="bg-[#2b1103] p-4 rounded-2xl border border-amber-900/60 flex flex-col justify-between space-y-3 relative group">
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-red-950/80 hover:bg-red-800 text-red-200 transition-colors"
                  title="Remove from bundle"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-600 text-white">
                    Step {idx + 1}: {item.subCategory}
                  </span>
                  <h4 className="font-bold text-sm text-white mt-2 line-clamp-1">{item.title}</h4>
                  <p className="text-xs text-amber-200/70 mt-1 truncate">{item.city}, {item.state}</p>
                </div>

                <div className="pt-2 border-t border-amber-900/60 flex items-center justify-between text-xs">
                  <span className="text-amber-200/80 font-medium">Rate:</span>
                  <strong className="text-orange-300">₹{item.price.amount}</strong>
                </div>
              </div>
            ))}
          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <span className="text-xs text-amber-200/80 font-medium">
              ✨ Bundling multiple services grants instant Veda Concierge assistance upon arrival.
            </span>

            <button
              onClick={handleConfirmBundle}
              className="w-full sm:w-auto px-8 py-3 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Reserve Whole Travel Bundle</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

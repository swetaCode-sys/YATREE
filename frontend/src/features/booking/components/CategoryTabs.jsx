import React from 'react';
import { Hotel, Landmark, Bus, Ticket, UtensilsCrossed, Stethoscope, Wrench, PackageCheck, BookmarkCheck } from 'lucide-react';

export default function CategoryTabs({ activeCategory, onSelectCategory, counts = {} }) {
  const categories = [
    { id: 'all', label: 'All Categories', icon: BookmarkCheck, count: counts.all },
    { id: 'stays', label: 'Stays & Hotels', icon: Hotel, count: counts.stays },
    { id: 'monuments', label: 'Monuments & Heritage', icon: Landmark, count: counts.monuments },
    { id: 'transport', label: 'Transport (Train/Bus)', icon: Bus, count: counts.transport },
    { id: 'experiences', label: 'Experiences & Fun', icon: Ticket, count: counts.experiences },
    { id: 'food', label: 'Food & Dining', icon: UtensilsCrossed, count: counts.food },
    { id: 'healthcare', label: 'Healthcare & Doctors', icon: Stethoscope, count: counts.healthcare },
    { id: 'services', label: 'Local Services', icon: Wrench, count: counts.services },
    { id: 'bundle', label: 'Veda Travel Bundle', icon: PackageCheck, highlight: true }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer shadow-sm ${
                isActive
                  ? 'bg-[#3a1805] text-white shadow-md ring-2 ring-orange-500 scale-[1.02]'
                  : cat.highlight
                  ? 'bg-orange-100 text-orange-900 border border-orange-300 hover:bg-orange-200'
                  : 'bg-white text-[#3a1805] border border-amber-200 hover:bg-amber-100/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-orange-400' : 'text-orange-600'}`} />
              <span>{cat.label}</span>
              {typeof cat.count === 'number' && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-orange-500 text-white' : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { Hotel, Bus, Landmark, Ticket, UtensilsCrossed, Stethoscope, Wrench, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

export default function BookingCategoryGrid({
  onSelectCategory,
  activeCategory,
  activeSubcategory = '',
  expandedCategory,
  onToggleExpandCategory
}) {
  const categories = [
    {
      id: 'stays',
      title: 'STAYS',
      subtitle: 'Hotels, Resorts & Heritage Stays',
      icon: Hotel,
      chips: ['Hotels', 'Resorts', 'Hostels', 'Homestays', 'Heritage stays', 'Villas', 'Camps']
    },
    {
      id: 'transport',
      title: 'TRANSPORT',
      subtitle: 'Trains, Buses, Flights & Rentals',
      icon: Bus,
      chips: ['Trains', 'Buses', 'Flights', 'Cabs', 'Car rentals', 'Bike rentals', 'Airport transfers']
    },
    {
      id: 'monuments',
      title: 'HERITAGE & CULTURE',
      subtitle: 'Monuments, Museums & Forts',
      icon: Landmark,
      chips: ['Monument tickets', 'Museum tickets', 'Forts', 'Palaces', 'Heritage walks', 'Guided tours', 'Light & Sound']
    },
    {
      id: 'experiences',
      title: 'EXPERIENCES',
      subtitle: 'Water Parks, Safaris & Adventure',
      icon: Ticket,
      chips: ['Water parks', 'Theme parks', 'Adventure parks', 'Wildlife safaris', 'Boat rides', 'Trekking', 'Scuba diving', 'Rafting']
    },
    {
      id: 'food',
      title: 'FOOD & DINING',
      subtitle: 'Regional Cuisine & Street Food',
      icon: UtensilsCrossed,
      chips: ['Restaurants', 'Cafes', 'Local food', 'Street food', 'Fine dining', 'Food tours', 'Table reservations']
    },
    {
      id: 'healthcare',
      title: 'HEALTHCARE',
      subtitle: 'Doctors, Hospitals & Labs',
      icon: Stethoscope,
      chips: ['Doctors', 'Hospitals', 'Clinics', 'Dentists', 'Diagnostic labs', 'Physiotherapy', 'Emergency 108']
    },
    {
      id: 'services',
      title: 'LOCAL SERVICES',
      subtitle: 'Luggage, EV Chargers & Guides',
      icon: Wrench,
      chips: ['Laundry', 'Luggage storage', 'Tourist guides', 'Photographers', 'SIM/eSIM', 'EV charging', 'ATMs']
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
      
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-orange-600 block">
            Category Command Center
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#3a1805]">
            What Would You Like to Book?
          </h2>
        </div>
        <p className="text-xs text-amber-950/75 max-w-md">
          Select a bookable category or subcategory to instantly view verified Pan-India listings and official provider availability.
        </p>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;
          const isExpanded = expandedCategory === cat.id;

          return (
            <div
              key={cat.id}
              className={`rounded-3xl border transition-all duration-300 p-5 flex flex-col justify-between cursor-pointer ${
                isActive
                  ? 'bg-[#3a1805] text-white border-orange-500 shadow-xl ring-2 ring-orange-500'
                  : 'bg-white text-[#3a1805] border-amber-200 hover:border-orange-400 shadow-sm hover:shadow-md'
              }`}
              onClick={() => onSelectCategory(cat.id, '')}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                    isActive ? 'bg-orange-600 text-white' : 'bg-amber-100 text-orange-700'
                  }`}>
                    <Icon className="w-5 h-5 stroke-[2.5]" />
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (onToggleExpandCategory) {
                        onToggleExpandCategory(cat.id);
                      }
                    }}
                    className={`p-1.5 rounded-lg text-xs font-bold transition-colors ${
                      isActive ? 'hover:bg-amber-900 text-amber-200' : 'hover:bg-amber-100 text-amber-800'
                    }`}
                    title="Toggle Subcategories"
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                <h3 className="font-serif text-lg font-bold tracking-tight">{cat.title}</h3>
                <p className={`text-xs mt-0.5 ${isActive ? 'text-amber-200/80' : 'text-amber-950/70'}`}>
                  {cat.subtitle}
                </p>

                {/* Subcategory chips */}
                <div className="flex flex-wrap gap-1 mt-3">
                  {cat.chips.slice(0, isExpanded ? cat.chips.length : 3).map((chip, idx) => {
                    const isChipActive = isActive && activeSubcategory === chip;
                    return (
                      <span
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCategory(cat.id, chip);
                        }}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                          isChipActive
                            ? 'bg-orange-500 text-white font-extrabold border-orange-400 shadow-md ring-2 ring-orange-300 scale-105'
                            : isActive
                            ? 'bg-amber-900/60 text-amber-200 border-amber-700/50 hover:bg-orange-600 hover:text-white'
                            : 'bg-[#fffdf5] text-[#3a1805] border-amber-200 hover:bg-orange-100 hover:border-orange-300'
                        }`}
                      >
                        {chip}
                      </span>
                    );
                  })}
                  {!isExpanded && cat.chips.length > 3 && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onToggleExpandCategory) {
                          onToggleExpandCategory(cat.id);
                        }
                      }}
                      className={`text-[10px] font-bold self-center cursor-pointer hover:underline ${
                        isActive ? 'text-orange-400' : 'text-amber-800'
                      }`}
                    >
                      +{cat.chips.length - 3} more
                    </span>
                  )}
                </div>
              </div>

            </div>
          );
        })}
      </div>

    </section>
  );
}

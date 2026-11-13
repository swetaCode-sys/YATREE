import React, { useState } from 'react';
import { Compass, MapPin, ArrowRight, Sparkles, Building2 } from 'lucide-react';

export default function DiscoverIndiaRegions({ onSelectCity }) {
  const [activeRegion, setActiveRegion] = useState('North');

  const regions = [
    {
      id: 'North',
      label: 'North India',
      tagline: 'Imperial Forts, Himalayas & Mughlai Cuisine',
      cities: [
        { name: 'New Delhi', state: 'Delhi NCR', highlight: 'Red Fort & Qutub Minar', img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80' },
        { name: 'Agra', state: 'Uttar Pradesh', highlight: 'Taj Mahal & Agra Fort', img: 'https://images.unsplash.com/photo-1564507004663-b6dfb3c824d5?auto=format&fit=crop&w=600&q=80' },
        { name: 'Jaipur', state: 'Rajasthan', highlight: 'Amer Fort & Hawa Mahal', img: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=600&q=80' },
        { name: 'Manali', state: 'Himachal Pradesh', highlight: 'Snow Peaks & Paragliding', img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80' }
      ]
    },
    {
      id: 'South',
      label: 'South India',
      tagline: 'Dravidian Temples, IT Hubs & Backwaters',
      cities: [
        { name: 'Bengaluru', state: 'Karnataka', highlight: 'Wonderla & Garden City', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80' },
        { name: 'Mysuru', state: 'Karnataka', highlight: 'Royal Palace & Silk Heritage', img: 'https://images.unsplash.com/photo-1600100397608-f010e423b971?auto=format&fit=crop&w=600&q=80' },
        { name: 'Chennai', state: 'Tamil Nadu', highlight: 'Marina Beach & Carnatic Music', img: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80' },
        { name: 'Kochi', state: 'Kerala', highlight: 'Fort Kochi & Backwaters', img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80' }
      ]
    },
    {
      id: 'East',
      label: 'East India',
      tagline: 'Heritage Culture, Temples & Coastal Bliss',
      cities: [
        { name: 'Kolkata', state: 'West Bengal', highlight: 'Park Street & Victoria Memorial', img: 'https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=600&q=80' },
        { name: 'Bhubaneswar', state: 'Odisha', highlight: 'Lingaraj & Ekamra Kshetra', img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=600&q=80' },
        { name: 'Puri', state: 'Odisha', highlight: 'Golden Beach & Jagannath Temple', img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80' },
        { name: 'Darjeeling', state: 'West Bengal', highlight: 'Tea Gardens & Tiger Hill', img: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=600&q=80' }
      ]
    },
    {
      id: 'West',
      label: 'West India',
      tagline: 'Coastal Metropolis, Scuba & Desert Safari',
      cities: [
        { name: 'Mumbai', state: 'Maharashtra', highlight: 'Gateway of India & Colaba', img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80' },
        { name: 'Panaji', state: 'Goa', highlight: 'Scuba Diving & River Cruises', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80' },
        { name: 'Ahmedabad', state: 'Gujarat', highlight: 'UNESCO Heritage Old City', img: 'https://images.unsplash.com/photo-1609946727110-332924151743?auto=format&fit=crop&w=600&q=80' },
        { name: 'Udaipur', state: 'Rajasthan', highlight: 'Lake Pichola & City Palace', img: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=600&q=80' }
      ]
    }
  ];

  const currentRegionData = regions.find((r) => r.id === activeRegion) || regions[0];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-12">
      <div className="bg-[#3a1805] text-white rounded-3xl p-6 sm:p-8 border border-orange-500/30 shadow-2xl space-y-6">
        
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-orange-500/20 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-2">
              <Compass className="w-4 h-4 text-orange-400" />
              Regional Exploration Portal
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold">Discover India</h2>
            <p className="text-xs text-amber-200/80 mt-1">
              From ancient heritage to modern experiences, explore what every destination has to offer.
            </p>
          </div>

          {/* Region Tabs */}
          <div className="flex items-center gap-1.5 bg-[#250f02] p-1.5 rounded-2xl border border-orange-500/30 overflow-x-auto">
            {regions.map((reg) => (
              <button
                key={reg.id}
                onClick={() => setActiveRegion(reg.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeRegion === reg.id
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'text-amber-200 hover:bg-amber-900/50'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>
        </div>

        {/* Region Cities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {currentRegionData.cities.map((c) => (
            <div
              key={c.name}
              onClick={() => onSelectCity(c.name)}
              className="bg-[#250f02] rounded-2xl border border-amber-900/60 overflow-hidden shadow-lg hover:border-orange-500 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative h-40 overflow-hidden bg-amber-900">
                <img
                  src={c.img}
                  alt={c.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#250f02] via-transparent to-transparent"></div>
                
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-[#3a1805]/90 text-amber-300 text-[10px] font-bold">
                  {c.state}
                </span>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="font-serif text-base font-bold text-white group-hover:text-orange-400 transition-colors">
                  {c.name}
                </h3>
                <p className="text-xs text-amber-200/70 truncate">{c.highlight}</p>

                <div className="pt-2 border-t border-amber-900/60 flex items-center justify-between text-xs text-orange-400 font-bold">
                  <span>Explore Destination</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

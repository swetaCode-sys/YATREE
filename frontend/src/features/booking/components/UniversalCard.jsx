import React from 'react';
import { Star, MapPin, CheckCircle2, ArrowRight, ExternalLink, Navigation, ShieldCheck, Box, Eye } from 'lucide-react';
import { normalizeBookingItem } from '../services/providerAdapter';

export default function UniversalCard({ rawItem, onViewDetails, onBook, onSelectOnMap }) {
  const item = normalizeBookingItem(rawItem);

  const isMonument = item.category === 'monuments';
  const has3DModel = isMonument || item.extraDetails?.has3D;

  const getCategoryBadgeColor = (cat) => {
    switch (cat) {
      case 'stays': return 'bg-orange-600 text-white';
      case 'monuments': return 'bg-amber-700 text-white';
      case 'transport': return 'bg-blue-700 text-white';
      case 'experiences': return 'bg-emerald-700 text-white';
      case 'food': return 'bg-red-700 text-white';
      case 'healthcare': return 'bg-purple-700 text-white';
      case 'services': return 'bg-teal-700 text-white';
      default: return 'bg-orange-600 text-white';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-amber-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Thumbnail Header */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-amber-100">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#250f02]/85 via-transparent to-black/20"></div>

        {/* Category & Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeColor(item.category)}`}>
            {item.subCategory}
          </span>
          {item.badge && (
            <span className="px-2.5 py-1 rounded-full bg-[#3a1805]/90 backdrop-blur text-amber-200 text-[10px] font-bold">
              {item.badge}
            </span>
          )}
        </div>

        {/* Rating Pill */}
        <div className="absolute top-3 right-3 bg-[#3a1805]/85 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-500/30">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{item.rating}</span>
          <span className="text-amber-200/70 font-normal">({item.reviewsCount})</span>
        </div>

        {/* Location & Title */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-center gap-1 text-orange-300 text-xs font-semibold mb-0.5">
            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span className="truncate">{item.city}, {item.state}</span>
          </div>
          <h3 className="font-serif text-base sm:text-lg font-bold text-white line-clamp-1 group-hover:text-orange-300 transition-colors">
            {item.title}
          </h3>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3 text-[#2b1103]">
        
        {/* Crisp Fact Line */}
        <div className="text-[11px] font-semibold text-orange-800 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200/60 truncate">
          {item.badge ? `${item.badge} • ` : ''}{item.city}, {item.state}
        </div>

        {/* Description */}
        <p className="text-xs text-amber-950/75 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        {/* 3D / AR Buttons for Monuments */}
        {has3DModel && (
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => alert(`Opening 3D Interactive Model for ${item.title}`)}
              className="px-2.5 py-1 rounded-lg bg-[#3a1805] text-amber-200 text-[10px] font-bold flex items-center gap-1 shadow-sm hover:bg-[#250f02]"
            >
              <Box className="w-3 h-3 text-orange-400" />
              <span>Explore in 3D</span>
            </button>
            <button
              type="button"
              onClick={() => alert(`Launching AR View for ${item.title}`)}
              className="px-2.5 py-1 rounded-lg bg-orange-100 text-orange-900 border border-orange-300 text-[10px] font-bold flex items-center gap-1 hover:bg-orange-200"
            >
              <Eye className="w-3 h-3 text-orange-600" />
              <span>View in AR</span>
            </button>
          </div>
        )}

        {/* Key Features Chips */}
        {item.amenities && item.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.amenities.slice(0, 3).map((feat, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 bg-[#fffdf5] text-[#3a1805] text-[11px] font-medium px-2.5 py-1 rounded-lg border border-amber-200/80"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate max-w-[120px]">{feat}</span>
              </span>
            ))}
          </div>
        )}

        {/* Provider Trust Info */}
        <div className="text-[11px] text-amber-900/80 font-medium flex items-center gap-1 bg-amber-50 p-2 rounded-xl border border-amber-200/60">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">
            Provider: <strong>{item.providerInfo.providerName}</strong>
          </span>
        </div>

        {/* Pricing & Actions Footer */}
        <div className="pt-3 border-t border-amber-100 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-amber-900/60 block uppercase font-semibold">
              {item.price.unit}
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-lg sm:text-xl font-bold text-[#3a1805]">
                {item.price.amount === 0 ? 'Free / Enquiry' : `₹${item.price.amount.toLocaleString('en-IN')}`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onSelectOnMap && (
              <button
                type="button"
                onClick={() => onSelectOnMap(item)}
                className="p-2 rounded-xl border border-amber-300 text-[#3a1805] hover:bg-amber-100/60 text-xs font-bold transition-all cursor-pointer"
                title="Directions / Map"
              >
                <Navigation className="w-3.5 h-3.5 text-orange-600" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onViewDetails(item)}
              className="px-3 py-2 rounded-xl border border-amber-300 text-[#3a1805] hover:bg-amber-100/60 text-xs font-bold transition-all cursor-pointer"
            >
              Details
            </button>

            <button
              type="button"
              onClick={() => onBook(item)}
              className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center gap-1 transition-all cursor-pointer"
            >
              <span>{item.providerInfo.officialUrl ? 'Official Link' : 'Book Now'}</span>
              {item.providerInfo.officialUrl ? (
                <ExternalLink className="w-3 h-3" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

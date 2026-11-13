import React, { useState } from 'react';
import { Star, MapPin, Check, Eye, CalendarCheck } from 'lucide-react';

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";

export default function HotelCard({ hotel, onViewDetails, onBookNow }) {
  const [imgSrc, setImgSrc] = useState(hotel.image || FALLBACK_IMAGE);

  const handleImageError = () => {
    setImgSrc(FALLBACK_IMAGE);
  };

  return (
    <div className="bg-white rounded-3xl border border-amber-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
      
      {/* Image Header with Badge and Rating */}
      <div className="relative h-52 sm:h-56 w-full overflow-hidden bg-amber-100">
        <img
          src={imgSrc}
          alt={hotel.name}
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#250f02]/80 via-transparent to-black/20"></div>

        {/* Badge */}
        {hotel.badge && (
          <div className="absolute top-3 left-3 bg-orange-600 text-white text-[11px] font-bold px-3 py-1 rounded-full tracking-wide shadow-md">
            {hotel.badge}
          </div>
        )}

        {/* Rating Pill */}
        <div className="absolute top-3 right-3 bg-[#3a1805]/85 backdrop-blur-md text-amber-300 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 border border-amber-500/30">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{hotel.rating}</span>
          <span className="text-amber-200/70 font-normal">({hotel.reviewsCount})</span>
        </div>

        {/* Location overlay */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-center gap-1 text-orange-400 text-xs font-semibold mb-0.5">
            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span>{hotel.location}, Odisha</span>
          </div>
          <h3 className="font-serif text-lg font-bold text-white line-clamp-1 group-hover:text-orange-300 transition-colors">
            {hotel.name}
          </h3>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        {/* Description */}
        <p className="text-xs text-amber-950/70 line-clamp-2 leading-relaxed font-normal">
          {hotel.description}
        </p>

        {/* Top Amenities Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {(hotel.amenities || []).slice(0, 4).map((amenity, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 bg-[#fffdf5] text-[#3a1805] text-[11px] font-medium px-2.5 py-1 rounded-lg border border-amber-200/80"
            >
              <Check className="w-3 h-3 text-emerald-600" />
              {amenity}
            </span>
          ))}
          {(hotel.amenities || []).length > 4 && (
            <span className="text-[11px] text-amber-800/60 font-medium self-center pl-1">
              +{hotel.amenities.length - 4} more
            </span>
          )}
        </div>

        {/* Pricing & Actions Footer */}
        <div className="pt-3 border-t border-amber-100 flex items-center justify-between gap-3">
          <div>
            <span className="text-[10px] text-amber-900/60 block uppercase font-semibold">Starting from</span>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-xl font-bold text-[#3a1805]">
                ₹{Number(hotel.price).toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-amber-900/70 font-normal">/ night</span>
            </div>
            {hotel.originalPrice && (
              <span className="text-xs text-amber-900/50 line-through">
                ₹{Number(hotel.originalPrice).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onViewDetails(hotel)}
              className="px-3 py-2 rounded-xl border border-amber-300 text-[#3a1805] hover:bg-amber-100/60 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-orange-600" />
              <span>Details</span>
            </button>

            <button
              onClick={() => onBookNow(hotel)}
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center gap-1 transition-all cursor-pointer transform active:scale-95"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>Book Now</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

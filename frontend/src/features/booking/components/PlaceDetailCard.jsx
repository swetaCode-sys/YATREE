import React from 'react';
import { MapPin, Star, Clock, Navigation, ExternalLink, Box, Eye, X, ArrowRight, ShieldCheck, Plus, Check } from 'lucide-react';
import { normalizeBookingItem } from '../services/providerAdapter';

export default function PlaceDetailCard({ rawItem, onClose, onBookCategory, onAddPathStop, isPathStopAdded }) {
  if (!rawItem) return null;
  const item = normalizeBookingItem(rawItem);

  const isMonument = item.category === 'monuments';
  const has3DModel = isMonument || item.extraDetails?.has3D;

  return (
    <div className="bg-[#fffdf5] rounded-3xl border border-amber-900/20 shadow-2xl p-5 sm:p-6 text-[#2b1103] relative space-y-4">
      
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-[#3a1805]/80 hover:bg-[#3a1805] text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Place Header Image */}
      <div className="relative h-44 rounded-2xl overflow-hidden bg-amber-100">
        <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#250f02]/90 via-transparent to-transparent"></div>

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold uppercase">
          {item.subCategory}
        </span>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="flex items-center gap-1 text-orange-400 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5" /> {item.city}, {item.state}
          </div>
          <h3 className="font-serif text-lg font-bold text-white leading-tight mt-0.5">{item.title}</h3>
        </div>
      </div>

      {/* Facts & Rating */}
      <div className="flex items-center justify-between text-xs bg-white p-3 rounded-2xl border border-amber-200">
        <div className="flex items-center gap-1 font-bold text-[#3a1805]">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span>{item.rating}</span>
          <span className="text-amber-900/60 font-normal">({item.reviewsCount} reviews)</span>
        </div>
        <div className="font-bold text-orange-700">
          {item.price.amount === 0 ? 'Free Entry' : `₹${item.price.amount} ${item.price.unit}`}
        </div>
      </div>

      {/* Description / Historical Summary */}
      <p className="text-xs text-amber-950/80 leading-relaxed font-normal">
        {item.description}
      </p>

      {/* 3D & AR Buttons */}
      {has3DModel && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => alert(`Opening 3D Asset Model for ${item.title}`)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#3a1805] text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#250f02]"
          >
            <Box className="w-4 h-4 text-orange-400" />
            <span>Explore 3D</span>
          </button>
          <button
            onClick={() => alert(`Launching AR View for ${item.title}`)}
            className="flex-1 py-2 px-3 rounded-xl bg-orange-100 text-orange-900 border border-orange-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-orange-200"
          >
            <Eye className="w-4 h-4 text-orange-600" />
            <span>View in AR</span>
          </button>
        </div>
      )}

      {/* Contextual Nearby Action Connection */}
      <div className="bg-amber-100/60 p-3.5 rounded-2xl border border-amber-200 space-y-2">
        <span className="text-[11px] font-bold text-amber-900 block uppercase">Contextual Travel Actions</span>
        <div className="grid grid-cols-2 gap-2 text-xs font-bold">
          <button
            onClick={() => onBookCategory && onBookCategory(item, 'stays')}
            className="p-2 bg-white rounded-xl border border-amber-300 text-[#3a1805] hover:bg-amber-100"
          >
            🏨 Nearby Hotels
          </button>
          <button
            onClick={() => onBookCategory && onBookCategory(item, 'food')}
            className="p-2 bg-white rounded-xl border border-amber-300 text-[#3a1805] hover:bg-amber-100"
          >
            🍛 Nearby Food
          </button>
        </div>
      </div>

      {/* Main Buttons */}
      <div className="flex items-center gap-2 pt-1">
        {onAddPathStop && (
          <button
            onClick={() => onAddPathStop(item)}
            className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer ${
              isPathStopAdded
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-amber-300 text-[#3a1805] hover:bg-amber-100'
            }`}
          >
            {isPathStopAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4 text-orange-600" />}
            <span>{isPathStopAdded ? 'Stop Added' : 'Add to Path'}</span>
          </button>
        )}

        <button
          onClick={() => onBookCategory && onBookCategory(item, item.category)}
          className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/30 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>{item.providerInfo.officialUrl ? 'Official Website' : 'Book / Reserve'}</span>
          {item.providerInfo.officialUrl ? <ExternalLink className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
        </button>
      </div>

    </div>
  );
}

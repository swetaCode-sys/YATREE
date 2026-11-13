import React, { useState } from 'react';
import { X, Star, MapPin, CheckCircle, Clock, CalendarCheck, BedDouble, Users } from 'lucide-react';

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80";

export default function HotelDetails({ hotel, onClose, onBookNow }) {
  if (!hotel) return null;

  const [activeImage, setActiveImage] = useState(hotel.image || FALLBACK_IMAGE);
  const images = hotel.gallery && hotel.gallery.length > 0 ? hotel.gallery : [hotel.image];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="bg-[#fffdf5] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-amber-900/20 relative flex flex-col text-[#2b1103]">
        
        {/* Close Button Header */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#3a1805]/80 hover:bg-[#3a1805] text-white flex items-center justify-center transition-all shadow-md cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Gallery Header */}
        <div className="relative bg-[#3a1805] text-white">
          <div className="h-64 sm:h-80 md:h-96 w-full relative">
            <img
              src={activeImage}
              alt={hotel.name}
              onError={() => setActiveImage(FALLBACK_IMAGE)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#250f02]/95 via-[#250f02]/30 to-transparent"></div>

            {/* Title & Badge Overlay */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="bg-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {hotel.badge || 'Heritage Hotel'}
                </span>
                <span className="bg-[#3a1805]/80 backdrop-blur text-amber-300 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 border border-amber-500/30">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {hotel.rating} ({hotel.reviewsCount} verified reviews)
                </span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
                {hotel.name}
              </h2>
              <p className="text-orange-300 text-xs sm:text-sm mt-1 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                {hotel.address}
              </p>
            </div>
          </div>

          {/* Thumbnail Strip */}
          {images.length > 1 && (
            <div className="flex items-center gap-2 p-3 bg-[#250f02] overflow-x-auto border-t border-amber-900/50">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-16 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    activeImage === img ? 'border-orange-500 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 space-y-8">
          
          {/* Description */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#3a1805] mb-2">About the Property</h3>
            <p className="text-sm text-amber-950/80 leading-relaxed">
              {hotel.description}
            </p>
          </div>

          {/* Check-in / Check-out Bar */}
          <div className="bg-amber-100/60 border border-amber-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-amber-900/70 font-semibold block">Check-in Time</span>
                <span className="text-sm font-bold text-[#3a1805]">{hotel.checkIn || '02:00 PM'} onwards</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shrink-0 shadow-md">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-amber-900/70 font-semibold block">Check-out Time</span>
                <span className="text-sm font-bold text-[#3a1805]">Until {hotel.checkOut || '11:00 AM'}</span>
              </div>
            </div>
          </div>

          {/* Amenities Grid */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#3a1805] mb-3">Featured Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {(hotel.amenities || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-amber-200 text-xs font-semibold text-[#3a1805]">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Available Room Types */}
          <div>
            <h3 className="font-serif text-lg font-bold text-[#3a1805] mb-3">Available Room Types</h3>
            <div className="space-y-3">
              {(hotel.roomTypes || []).map((room) => (
                <div key={room.id} className="p-4 rounded-2xl border border-amber-200 bg-white hover:border-orange-500 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <BedDouble className="w-4 h-4 text-orange-600" />
                      <h4 className="font-bold text-[#3a1805] text-base">{room.name}</h4>
                      <span className="text-xs text-amber-900 font-medium flex items-center gap-1 bg-amber-100 px-2 py-0.5 rounded-md">
                        <Users className="w-3 h-3 text-amber-700" /> Max {room.maxGuests} Guests
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {room.features.map((feat, fIdx) => (
                        <span key={fIdx} className="text-[11px] bg-amber-50 text-amber-900 font-medium px-2 py-0.5 rounded border border-amber-200">
                          ✓ {feat}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-amber-100">
                    <div className="text-right">
                      <span className="text-xs text-amber-900/60 block font-medium">Price per night</span>
                      <span className="font-serif text-xl font-bold text-[#3a1805]">
                        ₹{Number(room.price).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        onClose();
                        onBookNow(hotel, room);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md shadow-orange-600/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      Select & Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-6 bg-[#fdfbf7] border-t border-amber-200/80 rounded-b-3xl flex items-center justify-between gap-4">
          <div>
            <span className="text-xs text-amber-900/60 block">Starting Rate</span>
            <span className="font-serif text-2xl font-bold text-[#3a1805]">
              ₹{Number(hotel.price).toLocaleString('en-IN')} <span className="text-xs text-amber-900/60 font-normal">/ night</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-amber-300 hover:bg-amber-100 text-[#3a1805] text-xs font-bold cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onBookNow(hotel);
              }}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer transform active:scale-95"
            >
              <CalendarCheck className="w-4 h-4" />
              Book Now
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function BookingConfirmation({ bookingData, onDone }) {
  if (!bookingData) return null;

  const { hotel, room, guestDetails, bookingDetails } = bookingData;
  const bookingRef = `YATREE-HTL-${Math.floor(100000 + Math.random() * 900000)}`;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="bg-[#fffdf5] rounded-3xl shadow-2xl max-w-2xl w-full border border-amber-900/20 overflow-hidden relative text-[#2b1103]">
        
        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-800 p-6 sm:p-8 text-center text-white relative">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-3 border border-white/40 shadow-inner">
            <CheckCircle2 className="w-10 h-10 text-white" />
          </div>
          <span className="bg-emerald-950/40 text-emerald-100 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-emerald-400/30">
            Booking Simulated
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-2">
            Booking Successful!
          </h2>
          <p className="text-xs sm:text-sm text-emerald-100 mt-1">
            Reference ID: <span className="font-mono font-bold tracking-wider">{bookingRef}</span>
          </p>
        </div>

        {/* Notice Banner */}
        <div className="bg-amber-100/70 border-b border-amber-200 px-6 py-3 text-amber-950 flex items-start gap-3 text-xs">
          <AlertTriangle className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-[#3a1805]">Demonstration Notice:</span>
            This is a frontend demo booking simulation. No real hotel room reservation or payment transaction has taken place.
          </div>
        </div>

        {/* Booking Details Card */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Hotel & Room Summary */}
          <div className="bg-white border border-amber-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-orange-700 uppercase tracking-wider block">Property</span>
              <h3 className="font-serif text-lg font-bold text-[#3a1805]">{hotel.name}</h3>
              <p className="text-xs text-amber-950/70">{hotel.address}</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-amber-900/70 block">Room Category</span>
              <span className="bg-orange-100 text-orange-900 text-xs font-bold px-2.5 py-1 rounded-lg inline-block mt-1">
                {room.name}
              </span>
            </div>
          </div>

          {/* Key Facts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fffdf5] border border-amber-200 rounded-2xl p-4">
            <div>
              <span className="text-[11px] text-amber-900/60 font-semibold block uppercase">Guest Name</span>
              <span className="text-xs font-bold text-[#3a1805]">{guestDetails.fullName}</span>
            </div>
            <div>
              <span className="text-[11px] text-amber-900/60 font-semibold block uppercase">Check-in</span>
              <span className="text-xs font-bold text-[#3a1805]">{formatDate(bookingDetails.checkIn)}</span>
            </div>
            <div>
              <span className="text-[11px] text-amber-900/60 font-semibold block uppercase">Check-out</span>
              <span className="text-xs font-bold text-[#3a1805]">{formatDate(bookingDetails.checkOut)}</span>
            </div>
            <div>
              <span className="text-[11px] text-amber-900/60 font-semibold block uppercase">Guests</span>
              <span className="text-xs font-bold text-[#3a1805]">{bookingDetails.guestsCount} Guests</span>
            </div>
          </div>

          {/* Pricing Calculation Summary */}
          <div className="border-t border-amber-200/80 pt-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-amber-900/70 font-medium block">Total Price Calculation</span>
              <span className="text-xs text-[#3a1805] font-bold">
                ₹{Number(bookingDetails.pricePerNight).toLocaleString('en-IN')} × {bookingDetails.nightsCount} {bookingDetails.nightsCount === 1 ? 'night' : 'nights'}
              </span>
            </div>
            <div className="text-right">
              <span className="text-xs text-amber-900/70 block font-semibold">Estimated Total</span>
              <span className="font-serif text-2xl font-bold text-[#3a1805]">
                ₹{Number(bookingDetails.estimatedTotal).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Action Done */}
          <div className="pt-2 text-center">
            <button
              onClick={onDone}
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#3a1805] hover:bg-[#250f02] text-amber-200 text-sm font-bold shadow-lg flex items-center justify-center gap-2 mx-auto cursor-pointer transition-all transform active:scale-95"
            >
              <span>Done (Return to Stays)</span>
              <ArrowRight className="w-4 h-4 text-orange-400" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}

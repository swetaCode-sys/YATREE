import React, { useState, useMemo } from 'react';
import { X, Calendar, Users, Mail, Phone, User, Building2, AlertCircle, Sparkles, CheckCircle2 } from 'lucide-react';

export default function BookingForm({
  hotel,
  selectedRoom: initialSelectedRoom,
  initialSearch,
  onClose,
  onSubmitSuccess
}) {
  if (!hotel) return null;

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  // Selected Room State
  const defaultRoom = initialSelectedRoom || (hotel.roomTypes && hotel.roomTypes[0]) || { id: 'r1', name: 'Standard Room', price: hotel.price, maxGuests: 2, features: [] };
  const [selectedRoomId, setSelectedRoomId] = useState(defaultRoom.id);

  // Form Fields State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [checkIn, setCheckIn] = useState(initialSearch?.checkIn || today);
  const [checkOut, setCheckOut] = useState(initialSearch?.checkOut || tomorrow);
  const [guestsCount, setGuestsCount] = useState(initialSearch?.guests || 2);
  const [specialRequests, setSpecialRequests] = useState('');

  // Error Messages State
  const [errors, setErrors] = useState({});

  // Active Selected Room Object
  const currentRoom = useMemo(() => {
    if (!hotel.roomTypes || hotel.roomTypes.length === 0) {
      return { id: 'r1', name: 'Standard Heritage Room', price: hotel.price, maxGuests: 2, features: ['Free WiFi'] };
    }
    return hotel.roomTypes.find((r) => r.id === selectedRoomId) || hotel.roomTypes[0];
  }, [hotel, selectedRoomId]);

  // Calculate Nights & Pricing
  const nightsCount = useMemo(() => {
    if (!checkIn || !checkOut) return 1;
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  }, [checkIn, checkOut]);

  const pricePerNight = currentRoom.price;
  const estimatedTotal = useMemo(() => {
    return pricePerNight * (nightsCount > 0 ? nightsCount : 1);
  }, [pricePerNight, nightsCount]);

  // Validation Logic
  const validateForm = () => {
    const newErrors = {};

    if (!fullName.trim()) {
      newErrors.fullName = "Full name is required.";
    }

    if (!email.trim()) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!phone.trim()) {
      newErrors.phone = "Phone number is required.";
    } else if (phone.trim().length < 10) {
      newErrors.phone = "Please enter a valid 10-digit phone number.";
    }

    if (!checkIn) {
      newErrors.checkIn = "Check-in date is required.";
    }

    if (!checkOut) {
      newErrors.checkOut = "Check-out date is required.";
    } else if (nightsCount <= 0) {
      newErrors.checkOut = "Check-out date must be after check-in date.";
    }

    if (!guestsCount || guestsCount < 1) {
      newErrors.guestsCount = "Please select at least 1 guest.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmitSuccess({
        hotel,
        room: currentRoom,
        guestDetails: {
          fullName,
          email,
          phone,
          specialRequests
        },
        bookingDetails: {
          checkIn,
          checkOut,
          nightsCount,
          guestsCount,
          pricePerNight,
          estimatedTotal
        }
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="bg-[#fffdf5] rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto border border-amber-900/20 relative flex flex-col text-[#2b1103]">
        
        {/* Header Bar */}
        <div className="sticky top-0 z-20 bg-[#3a1805] text-white p-5 sm:p-6 rounded-t-3xl flex items-center justify-between border-b border-orange-500/20">
          <div>
            <span className="text-xs uppercase tracking-wider font-bold text-orange-400 block">Instant Reservation Simulation</span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">
              Reserve Your Stay
            </h2>
            <p className="text-xs text-amber-200 font-medium">
              {hotel.name} • {hotel.location}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#250f02] hover:bg-[#1a0a01] text-amber-200 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          
          {/* Selected Hotel & Room Selector */}
          <div className="bg-amber-100/60 border border-amber-200 p-4 sm:p-5 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3a1805] uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-orange-600" />
                Select Room Type
              </span>
              <span className="text-xs text-orange-800 font-bold bg-orange-100 px-2.5 py-0.5 rounded-md">
                {currentRoom.name}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(hotel.roomTypes || [currentRoom]).map((room) => {
                const isSelected = room.id === selectedRoomId;
                return (
                  <div
                    key={room.id}
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-orange-600 bg-white shadow-sm'
                        : 'border-amber-200 bg-[#fffdf5] hover:border-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-[#3a1805]">{room.name}</span>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-orange-600" />}
                    </div>
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="text-amber-900/70">Up to {room.maxGuests} guests</span>
                      <span className="font-bold text-[#3a1805]">₹{Number(room.price).toLocaleString('en-IN')}/night</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 1: Booking Dates & Guests */}
          <div className="space-y-4">
            <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
              1. Stay Schedule & Guests
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Check-in */}
              <div>
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-orange-600" /> Check-in Date *
                </label>
                <input
                  type="date"
                  value={checkIn}
                  min={today}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.checkIn ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                />
                {errors.checkIn && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.checkIn}
                  </p>
                )}
              </div>

              {/* Check-out */}
              <div>
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-orange-600" /> Check-out Date *
                </label>
                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || today}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.checkOut ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                />
                {errors.checkOut && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.checkOut}
                  </p>
                )}
              </div>

              {/* Number of Guests */}
              <div>
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-orange-600" /> Guests *
                </label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.guestsCount ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                >
                  <option value={1}>1 Guest</option>
                  <option value={2}>2 Guests</option>
                  <option value={3}>3 Guests</option>
                  <option value={4}>4 Guests</option>
                  <option value={5}>5 Guests</option>
                </select>
                {errors.guestsCount && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.guestsCount}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Guest Contact Details */}
          <div className="space-y-4">
            <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
              2. Guest Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-orange-600" /> Full Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Priyanshu Das"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.fullName ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                />
                {errors.fullName && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-orange-600" /> Email Address *
                </label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.email ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                />
                {errors.email && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-[#3a1805] mb-1.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-orange-600" /> Mobile / Phone Number *
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`w-full bg-white border text-sm rounded-xl p-3 outline-none focus:ring-2 ${
                    errors.phone ? 'border-red-500 focus:ring-red-500' : 'border-amber-300 focus:ring-orange-500'
                  }`}
                />
                {errors.phone && (
                  <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3 h-3" /> {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-xs font-semibold text-[#3a1805] mb-1.5">
                Special Requests (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Late check-in, ground floor room, quiet corner..."
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                className="w-full bg-white border border-amber-300 text-sm rounded-xl p-3 outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          </div>

          {/* Dynamic Price Summary Card */}
          <div className="bg-[#3a1805] text-white rounded-2xl p-5 shadow-lg border border-orange-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs text-amber-200 border-b border-orange-500/20 pb-2">
              <span>Pricing Breakdown ({currentRoom.name})</span>
              <span className="font-semibold">{nightsCount} {nightsCount === 1 ? 'Night' : 'Nights'}</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-amber-100">
                ₹{pricePerNight.toLocaleString('en-IN')} × {nightsCount} {nightsCount === 1 ? 'night' : 'nights'}
              </span>
              <span className="font-bold text-orange-300">
                ₹{(pricePerNight * nightsCount).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-orange-500/30">
              <div>
                <span className="text-xs uppercase font-bold tracking-wider text-orange-400 block">Estimated Total</span>
                <span className="text-[10px] text-amber-200/70">Taxes & mock booking fees included</span>
              </div>
              <div className="text-right">
                <span className="font-serif text-2xl sm:text-3xl font-bold text-white">
                  ₹{estimatedTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-amber-300 hover:bg-amber-100 text-[#3a1805] text-sm font-bold cursor-pointer transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-7 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer transform active:scale-95 transition-all"
            >
              <Sparkles className="w-4 h-4 text-white" />
              <span>Confirm Demo Booking</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}

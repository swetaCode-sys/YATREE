import React, { useState } from 'react';
import { X, Calendar, Users, Mail, Phone, User, ExternalLink, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Sparkles, MapPin, CreditCard, Loader2 } from 'lucide-react';
import { normalizeBookingItem, extractNumericPrice } from '../services/providerAdapter';

export default function MultiStepBookingModal({ rawItem, onClose, onBookingCompleted }) {
  if (!rawItem) return null;
  const item = normalizeBookingItem(rawItem);

  const [step, setStep] = useState(1); // 1: Schedule/Guests, 2: Guest Details, 3: Review & Payment
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(item.availability?.slots?.[0] || '10:00 AM');
  const [quantity, setQuantity] = useState(2);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialNote, setSpecialNote] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Extract safe numeric price (Part 1 - No NaN Bug)
  const unitRate = extractNumericPrice(item);
  const qty = Number.isFinite(Number(quantity)) && Number(quantity) > 0 ? Number(quantity) : 1;
  const totalAmount = unitRate * qty;

  const validateStep2 = () => {
    const errs = {};
    if (!fullName.trim()) errs.fullName = "Full name is required.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Valid email is required.";
    if (!phone.trim() || phone.trim().length < 10) errs.phone = "Valid 10-digit phone number is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (validateStep2()) {
        setStep(3);
      }
    }
  };

  // Part 3 & Part 9: Real Stripe Test-Mode Payment Initiation
  const handleStripeCheckout = async () => {
    if (!Number.isFinite(totalAmount) || totalAmount < 0) {
      setPaymentError("Invalid booking price calculation.");
      return;
    }

    setIsSubmitting(true);
    setPaymentError('');

    try {
      let response;
      const payload = {
        itemId: item.id,
        quantity: qty,
        date,
        timeSlot,
        guestName: fullName || 'Guest',
        email,
        phone,
        specialNote,
        clientOrigin: window.location.origin
      };

      try {
        response = await fetch('/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (netErr) {
        response = await fetch('http://localhost:5000/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.error || 'Failed to create Stripe Checkout session');
      }

      // Redirect user directly to Stripe Checkout
      window.location.href = data.url;
    } catch (err) {
      console.error('[Stripe Checkout Initiation Error]:', err);
      setPaymentError(err.message || 'Payment service error. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="bg-[#fffdf5] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-amber-900/20 relative flex flex-col text-[#2b1103]">
        
        {/* Header Bar */}
        <div className="sticky top-0 z-20 bg-[#3a1805] text-white p-5 rounded-t-3xl flex items-center justify-between border-b border-orange-500/20">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-orange-400 block">
              Step {step} of 3 • {item.subCategory}
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-white leading-tight">
              {item.title}
            </h2>
            <p className="text-xs text-amber-200 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-orange-400" />
              {item.city}, {item.state}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#250f02] text-amber-200 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-amber-100/60 h-1.5 w-full">
          <div
            className="bg-orange-600 h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        {/* Step Body */}
        <div className="p-6 space-y-5">
          
          {/* STEP 1: Schedule & Slots */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                1. Date, Time Slot & Quantity
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#3a1805] mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-orange-600" /> Select Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#3a1805] mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-orange-600" /> Quantity / Persons *
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value={1}>1 Person / Ticket</option>
                    <option value={2}>2 Persons / Tickets</option>
                    <option value={3}>3 Persons / Tickets</option>
                    <option value={4}>4 Persons / Tickets</option>
                    <option value={5}>5+ Group Booking</option>
                  </select>
                </div>
              </div>

              {item.availability.slots && item.availability.slots.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-[#3a1805] mb-1.5">
                    Available Time Slot
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {item.availability.slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          timeSlot === slot
                            ? 'bg-[#3a1805] text-white border-[#3a1805] shadow-sm'
                            : 'bg-white text-[#3a1805] border-amber-200 hover:bg-amber-100/60'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Calculation Preview */}
              <div className="bg-amber-100/60 p-4 rounded-2xl border border-amber-200 text-xs flex justify-between items-center font-bold">
                <span className="text-amber-900">Estimated Total Rate:</span>
                <span className="text-orange-700 text-base">
                  {totalAmount === 0 ? 'Free' : `₹${totalAmount.toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: Guest Details */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                2. Guest & Contact Details
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#3a1805] mb-1">Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Priyanshu Das"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  />
                  {errors.fullName && <p className="text-red-600 text-[11px] mt-1">{errors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#3a1805] mb-1">Email Address *</label>
                    <input
                      type="email"
                      placeholder="name@domain.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                    />
                    {errors.email && <p className="text-red-600 text-[11px] mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block font-bold text-[#3a1805] mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                    />
                    {errors.phone && <p className="text-red-600 text-[11px] mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#3a1805] mb-1">Special Preferences (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Any specific requests or requirements..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  ></textarea>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Review & Stripe Checkout Payment */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                3. Review & Secure Stripe Payment
              </h3>

              {paymentError && (
                <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded-xl text-xs flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{paymentError}</span>
                </div>
              )}

              {/* Provider Trust Card */}
              <div className="bg-[#3a1805] text-white p-4 rounded-2xl space-y-2 text-xs border border-orange-500/30">
                <div className="flex items-center gap-1.5 text-orange-400 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Stripe Test Mode Payment Gateway</span>
                </div>
                <div className="text-amber-100/90 leading-relaxed">
                  Official Provider: <strong className="text-white">{item.providerInfo.providerName}</strong>
                </div>
                <p className="text-[11px] text-emerald-300 font-medium flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" />
                  Secure Stripe Checkout Session will be generated for server-verified price.
                </p>
              </div>

              {/* Summary Card */}
              <div className="bg-white p-4 rounded-2xl border border-amber-200 text-xs space-y-2 font-medium">
                <div className="flex justify-between border-b border-amber-100 pb-1.5">
                  <span className="text-amber-900/70">Service:</span>
                  <strong className="text-[#3a1805]">{item.title}</strong>
                </div>
                <div className="flex justify-between border-b border-amber-100 pb-1.5">
                  <span className="text-amber-900/70">Date & Slot:</span>
                  <strong className="text-[#3a1805]">{date} at {timeSlot}</strong>
                </div>
                <div className="flex justify-between border-b border-amber-100 pb-1.5">
                  <span className="text-amber-900/70">Guest:</span>
                  <strong className="text-[#3a1805]">{fullName} ({qty} person/s)</strong>
                </div>
                <div className="flex justify-between pt-1 font-bold text-sm text-[#3a1805]">
                  <span>Total Payable:</span>
                  <span className="text-orange-700 text-base">
                    {totalAmount === 0 ? 'Free' : `₹${totalAmount.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Action Bar */}
        <div className="p-4 bg-[#fdfbf7] border-t border-amber-200/80 rounded-b-3xl flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setStep(step - 1)}
              className="px-4 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs hover:bg-amber-100 cursor-pointer disabled:opacity-50"
            >
              Back
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs hover:bg-amber-100 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleStripeCheckout}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-60 transform active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Processing Stripe Checkout...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  <span>Pay ₹{totalAmount.toLocaleString('en-IN')} with Stripe Checkout →</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

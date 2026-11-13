import React, { useState, useEffect } from 'react';
import { 
  X, Calendar, Users, Mail, Phone, ShieldCheck, CheckCircle2, 
  AlertTriangle, ArrowRight, MapPin, CreditCard, Tag, Gift, 
  Check, Loader2, Sparkles, Smartphone, Building2, Lock, QrCode, RefreshCw, XCircle, Clock
} from 'lucide-react';
import { normalizeBookingItem, extractNumericPrice } from '../services/providerAdapter';

export default function UniversalBookingPaymentModal({ rawItem, onClose, onBookingCompleted, onViewMyBooking }) {
  if (!rawItem) return null;
  const item = normalizeBookingItem(rawItem);

  const [step, setStep] = useState(1); // 1: Schedule, 2: Guests, 3: Discounts, 4: Payment Method, 5: Review & Pay
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState(item.availability?.slots?.[0] || '10:00 AM');
  const [quantity, setQuantity] = useState(2);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialNote, setSpecialNote] = useState('');

  // Discount & Referral State
  const [couponInput, setCouponInput] = useState('');
  const [referralInput, setReferralInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [appliedReferral, setAppliedReferral] = useState('');

  // Payment Method Selection State ('card' | 'upi' | 'netbanking')
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [upiMode, setUpiMode] = useState('vpa'); // 'vpa' | 'qr'
  const [upiIdInput, setUpiIdInput] = useState('');

  // Explicit Payment State Machine: 'IDLE' | 'PROCESSING' | 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED'
  const [paymentState, setPaymentState] = useState('IDLE');
  const [confirmedBookingData, setConfirmedBookingData] = useState(null);

  // Server Price Calculation State
  const [pricing, setPricing] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcError, setCalcError] = useState('');

  // Form Validation & Processing State
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Initial unit price fallback
  const unitPrice = extractNumericPrice(item);

  // Fetch authoritative server-side price & discount calculations
  const fetchServerPricing = async (cCode = appliedCoupon, rCode = appliedReferral) => {
    setIsCalculating(true);
    setCalcError('');
    try {
      let res;
      const payload = {
        itemId: item.id,
        quantity,
        couponCode: cCode,
        referralCode: rCode
      };

      try {
        res = await fetch('/api/calculate-price', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (e) {
        res = await fetch('http://localhost:5000/api/calculate-price', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server price calculation failed');
      }

      setPricing(data);
      if (data.couponError) setCalcError(data.couponError);
      else if (data.referralError) setCalcError(data.referralError);

      return data;
    } catch (err) {
      console.error('Error fetching server pricing:', err);
      setCalcError(err.message || 'Unable to calculate price on server.');
    } finally {
      setIsCalculating(false);
    }
  };

  useEffect(() => {
    fetchServerPricing();
  }, [quantity]);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    const data = await fetchServerPricing(couponInput.trim(), appliedReferral);
    if (data && !data.couponError && data.couponDetails) {
      setAppliedCoupon(couponInput.trim().toUpperCase());
      setCalcError('');
    }
  };

  const handleApplyReferral = async () => {
    if (!referralInput.trim()) return;
    const data = await fetchServerPricing(appliedCoupon, referralInput.trim());
    if (data && !data.referralError && data.referralDetails) {
      setAppliedReferral(referralInput.trim().toUpperCase());
      setCalcError('');
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon('');
    setCouponInput('');
    fetchServerPricing('', appliedReferral);
  };

  const handleRemoveReferral = () => {
    setAppliedReferral('');
    setReferralInput('');
    fetchServerPricing(appliedCoupon, '');
  };

  const validateStep2 = () => {
    const errs = {};
    if (!fullName.trim()) errs.fullName = "Full name is required.";
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = "Valid email is required.";
    if (!phone.trim() || phone.trim().length < 10) errs.phone = "Valid 10-digit phone number is required.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // PROBLEM 1 FIX: Strict Validation in Step 4 before advancing to Step 5
  const validateStep4 = () => {
    const errs = {};
    if (paymentMethod === 'upi') {
      if (upiMode === 'vpa') {
        const vpa = upiIdInput.trim();
        const vpaRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z0-9]{2,64}$/;
        if (!vpa || !vpaRegex.test(vpa)) {
          errs.upiId = "Please enter a valid UPI ID (e.g. username@upi, mobile@oksbi or name@paytm) to continue.";
        }
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (validateStep2()) {
        fetchServerPricing();
        setStep(3);
      }
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      if (validateStep4()) {
        setStep(5);
      }
    }
  };

  // PROBLEM 2 FIX: Explicit Payment State Machine Execution
  const handleExecutePayment = async () => {
    if (isSubmitting || paymentState === 'PROCESSING') return;

    setIsSubmitting(true);
    setPaymentError('');
    setPaymentState('PROCESSING');

    try {
      let response;
      const payload = {
        itemId: item.id,
        quantity,
        date,
        timeSlot,
        guestName: fullName || 'Guest',
        email,
        phone,
        specialNote,
        couponCode: appliedCoupon,
        referralCode: appliedReferral,
        paymentMethodType: paymentMethod,
        upiId: upiIdInput.trim(),
        clientOrigin: window.location.origin
      };

      try {
        response = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (netErr) {
        response = await fetch('http://localhost:5000/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (!response.ok || !data.bookingId) {
        throw new Error(data.error || 'Failed to initialize payment session.');
      }

      setConfirmedBookingData(data);

      // Simulate Stripe Webhook / Provider Verification Response
      setTimeout(async () => {
        try {
          let confirmRes;
          try {
            confirmRes = await fetch('/api/confirm-test-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ bookingId: data.bookingId })
            });
          } catch (e) {
            confirmRes = await fetch('http://localhost:5000/api/confirm-test-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ bookingId: data.bookingId })
            });
          }

          const confirmData = await confirmRes.json();

          if (confirmData.success && confirmData.booking) {
            setConfirmedBookingData(confirmData.booking);
            setPaymentState('SUCCEEDED');
            setIsSubmitting(false);
            if (onBookingCompleted) {
              onBookingCompleted(confirmData.booking);
            }
          } else {
            setPaymentState('PENDING');
            setIsSubmitting(false);
          }
        } catch (confirmErr) {
          console.error('Error confirming test payment:', confirmErr);
          setPaymentState('PENDING');
          setIsSubmitting(false);
        }
      }, 2000);

    } catch (err) {
      console.error('[Universal Payment Error]:', err);
      setPaymentError(err.message || 'Payment initiation failed.');
      setPaymentState('FAILED');
      setIsSubmitting(false);
    }
  };

  // Display price helpers
  const subtotalDisplay = pricing ? pricing.subtotal : unitPrice * quantity;
  const finalTotalDisplay = pricing ? pricing.finalTotal : subtotalDisplay;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6">
      <div className="bg-[#fffdf5] rounded-3xl shadow-2xl max-w-2xl w-full max-h-[94vh] overflow-y-auto border border-amber-900/20 relative flex flex-col text-[#2b1103]">
        
        {/* Header Bar */}
        <div className="sticky top-0 z-20 bg-[#3a1805] text-white p-5 rounded-t-3xl flex items-center justify-between border-b border-orange-500/20 shadow-md">
          <div>
            <span className="text-[10px] uppercase tracking-wider font-bold text-orange-400 block">
              Step {step} of 5 • {item.subCategory || item.category}
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-bold text-white leading-tight">
              {item.title}
            </h2>
            <p className="text-xs text-amber-200 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              {item.city}, {item.state}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="w-9 h-9 rounded-full bg-[#250f02] text-amber-200 hover:text-white flex items-center justify-center transition-all cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Indicator */}
        <div className="bg-amber-100/60 h-1.5 w-full">
          <div
            className="bg-gradient-to-r from-orange-600 to-amber-600 h-full transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          ></div>
        </div>

        {/* Modal Body Content */}
        <div className="p-5 sm:p-6 space-y-5">

          {/* STEP 1: Details & Schedule */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                1. Booking Details & Schedule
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
                    <Users className="w-3.5 h-3.5 text-orange-600" /> Quantity / Guests / Passengers *
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value={1}>1 Guest / Ticket</option>
                    <option value={2}>2 Guests / Tickets</option>
                    <option value={3}>3 Guests / Tickets</option>
                    <option value={4}>4 Guests / Tickets</option>
                    <option value={5}>5+ Group Booking</option>
                  </select>
                </div>
              </div>

              {item.availability?.slots && item.availability.slots.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-[#3a1805] mb-1.5">
                    Select Preferred Time Slot
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {item.availability.slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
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

              {/* Price Preview Pill */}
              <div className="bg-amber-100/60 p-4 rounded-2xl border border-amber-200 text-xs flex justify-between items-center font-bold">
                <span className="text-amber-900">Base Subtotal Preview:</span>
                <span className="text-orange-700 text-base font-serif">
                  ₹{subtotalDisplay.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: Guest Details */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                2. Guest & Contact Information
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
                  <label className="block font-bold text-[#3a1805] mb-1">Special Notes / Preferences (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="Window seat, dietary preferences, accessibility..."
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full bg-white border border-amber-300 p-3 rounded-xl outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  ></textarea>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Server-Validated Coupons & Referrals */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2 flex items-center justify-between">
                <span>3. Coupons & Referral Codes</span>
                {isCalculating && <Loader2 className="w-4 h-4 animate-spin text-orange-600" />}
              </h3>

              {calcError && (
                <div className="p-3 bg-amber-100 border border-amber-300 text-amber-900 rounded-xl text-xs flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{calcError}</span>
                </div>
              )}

              {/* Coupon Input Box */}
              <div className="bg-white p-4 rounded-2xl border border-amber-200 space-y-3">
                <label className="block text-xs font-bold text-[#3a1805] flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-orange-600" /> Have a Coupon Code?
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code e.g. TRAVEL10, YATREE100"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 uppercase bg-amber-50/50 border border-amber-300 p-2.5 rounded-xl text-xs font-mono font-bold outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2.5 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-5 py-2.5 rounded-xl bg-[#3a1805] text-amber-200 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {/* Sample Coupons Badges */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['TRAVEL10', 'YATREE100', 'HERITAGE20', 'STAYS250'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => { setCouponInput(code); fetchServerPricing(code, appliedReferral); setAppliedCoupon(code); }}
                      className="px-2.5 py-1 rounded-lg bg-orange-100/80 text-orange-900 border border-orange-300 text-[10px] font-mono font-bold hover:bg-orange-200 cursor-pointer"
                    >
                      +{code}
                    </button>
                  ))}
                </div>
              </div>

              {/* Referral Input Box */}
              <div className="bg-white p-4 rounded-2xl border border-amber-200 space-y-3">
                <label className="block text-xs font-bold text-[#3a1805] flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-orange-600" /> Have a Referral Code?
                </label>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter referral code e.g. VEDA2026"
                    value={referralInput}
                    onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                    className="flex-1 uppercase bg-amber-50/50 border border-amber-300 p-2.5 rounded-xl text-xs font-mono font-bold outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  {appliedReferral ? (
                    <button
                      type="button"
                      onClick={handleRemoveReferral}
                      className="px-4 py-2.5 rounded-xl bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyReferral}
                      className="px-5 py-2.5 rounded-xl bg-[#3a1805] text-amber-200 hover:text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>

              {/* Server Price Calculation Breakdown */}
              {pricing && (
                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200/80 space-y-2 text-xs font-medium">
                  <div className="flex justify-between border-b border-amber-200/60 pb-1.5">
                    <span className="text-amber-900/80">Subtotal ({pricing.quantity} item/s):</span>
                    <span className="font-bold text-[#3a1805]">₹{pricing.subtotal.toLocaleString('en-IN')}</span>
                  </div>

                  {pricing.couponDiscount > 0 && (
                    <div className="flex justify-between border-b border-amber-200/60 pb-1.5 text-emerald-700 font-bold">
                      <span>Coupon Discount ({pricing.couponDetails?.code}):</span>
                      <span>-₹{pricing.couponDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {pricing.referralDiscount > 0 && (
                    <div className="flex justify-between border-b border-amber-200/60 pb-1.5 text-emerald-700 font-bold">
                      <span>Referral Discount ({pricing.referralDetails?.code}):</span>
                      <span>-₹{pricing.referralDiscount.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  <div className="flex justify-between border-b border-amber-200/60 pb-1.5 text-amber-900/70">
                    <span>Taxes & GST (5%):</span>
                    <span>₹{pricing.taxes.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between border-b border-amber-200/60 pb-1.5 text-amber-900/70">
                    <span>Platform Service Fee:</span>
                    <span>₹{pricing.serviceFee.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between pt-1 font-serif text-base font-bold text-[#3a1805]">
                    <span>Final Total Amount:</span>
                    <span className="text-orange-700 text-lg">₹{pricing.finalTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Payment Method Selection & Problem 1 UPI Validation */}
          {step === 4 && (
            <div className="space-y-4">
              <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                4. Select Supported Payment Method
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Method 1: Cards */}
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('card'); setErrors({}); }}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer text-center ${
                    paymentMethod === 'card'
                      ? 'bg-[#3a1805] text-white border-orange-500 shadow-md ring-2 ring-orange-500/50'
                      : 'bg-white text-[#3a1805] border-amber-200 hover:bg-amber-100/60'
                  }`}
                >
                  <CreditCard className="w-6 h-6 text-orange-400" />
                  <div>
                    <div className="font-bold text-xs">Credit / Debit Card</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Visa, Mastercard, RuPay</div>
                  </div>
                </button>

                {/* Method 2: UPI */}
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('upi'); setErrors({}); }}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer text-center ${
                    paymentMethod === 'upi'
                      ? 'bg-[#3a1805] text-white border-orange-500 shadow-md ring-2 ring-orange-500/50'
                      : 'bg-white text-[#3a1805] border-amber-200 hover:bg-amber-100/60'
                  }`}
                >
                  <Smartphone className="w-6 h-6 text-emerald-400" />
                  <div>
                    <div className="font-bold text-xs">UPI / GPay / PhonePe</div>
                    <div className="text-[10px] opacity-80 mt-0.5">Instant Indian UPI Apps</div>
                  </div>
                </button>

                {/* Method 3: NetBanking */}
                <button
                  type="button"
                  onClick={() => { setPaymentMethod('netbanking'); setErrors({}); }}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer text-center ${
                    paymentMethod === 'netbanking'
                      ? 'bg-[#3a1805] text-white border-orange-500 shadow-md ring-2 ring-orange-500/50'
                      : 'bg-white text-[#3a1805] border-amber-200 hover:bg-amber-100/60'
                  }`}
                >
                  <Building2 className="w-6 h-6 text-blue-400" />
                  <div>
                    <div className="font-bold text-xs">NetBanking / Wallets</div>
                    <div className="text-[10px] opacity-80 mt-0.5">HDFC, ICICI, SBI, Axis</div>
                  </div>
                </button>
              </div>

              {/* Dynamic Payment Method Info Card */}
              <div className="bg-white p-4 rounded-2xl border border-amber-200 text-xs space-y-3">
                {paymentMethod === 'card' && (
                  <div className="text-amber-900/90 leading-relaxed space-y-1">
                    <p className="font-bold text-[#3a1805]">💳 Card Payment via Stripe</p>
                    <p>Supports all major Indian credit & debit cards (RuPay, Visa, Mastercard) with secure 3D-Secure 2FA verification.</p>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="text-amber-900/90 leading-relaxed space-y-3">
                    <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                      <p className="font-bold text-[#3a1805]">📱 Indian UPI Payment via Stripe</p>
                      {/* Sub-mode selector */}
                      <div className="flex bg-amber-100/60 p-0.5 rounded-lg text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setUpiMode('vpa')}
                          className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${upiMode === 'vpa' ? 'bg-[#3a1805] text-white shadow' : 'text-[#3a1805]'}`}
                        >
                          Enter UPI ID
                        </button>
                        <button
                          type="button"
                          onClick={() => setUpiMode('qr')}
                          className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${upiMode === 'qr' ? 'bg-[#3a1805] text-white shadow' : 'text-[#3a1805]'}`}
                        >
                          Scan QR Code
                        </button>
                      </div>
                    </div>

                    {upiMode === 'vpa' ? (
                      <div className="space-y-2">
                        <p className="text-amber-950/80 font-medium">
                          Enter your VPA / UPI ID (e.g. <code>username@upi</code>, <code>mobile@oksbi</code>, <code>name@paytm</code>, <code>mobile@ybl</code>) to receive payment request.
                        </p>
                        <input
                          type="text"
                          placeholder="e.g. username@upi or mobile@oksbi"
                          value={upiIdInput}
                          onChange={(e) => {
                            setUpiIdInput(e.target.value);
                            if (errors.upiId) setErrors({});
                          }}
                          className={`w-full bg-amber-50 border p-3 rounded-xl text-xs font-mono font-bold outline-none focus:ring-2 ${
                            errors.upiId ? 'border-red-500 focus:ring-red-500 bg-red-50/50' : 'border-amber-300 focus:ring-orange-500'
                          }`}
                        />
                        {/* Explicit Inline Validation Message */}
                        {errors.upiId && (
                          <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded-xl text-xs flex items-center gap-2 font-bold animate-shake">
                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                            <span>{errors.upiId}</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 text-center space-y-3">
                        <div className="w-36 h-36 mx-auto bg-white p-2 border-2 border-[#3a1805] rounded-2xl flex flex-col items-center justify-center shadow-inner relative group">
                          <QrCode className="w-24 h-24 text-[#3a1805]" />
                          <div className="text-[9px] font-mono font-bold text-orange-700 bg-amber-100 px-2 py-0.5 rounded mt-1">
                            Stripe Live UPI Session
                          </div>
                        </div>
                        <p className="text-[11px] font-bold text-[#3a1805]">
                          Scan with GPay, PhonePe, Paytm, or any BHIM UPI App
                        </p>
                        <p className="text-[10px] text-amber-900/70">
                          Provider payment session will verify payment automatically upon scan completion.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="text-amber-900/90 leading-relaxed space-y-1">
                    <p className="font-bold text-[#3a1805]">🏦 NetBanking & Digital Wallets</p>
                    <p>Supports netbanking authentication across 50+ major Indian banks through Stripe gateway integration.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5 & PROBLEM 2 FIX: Explicit Payment State Machine & Dedicated Result Screens */}
          {step === 5 && (
            <div className="space-y-4">

              {/* STATE 1: IDLE - Final Order Review */}
              {paymentState === 'IDLE' && (
                <div className="space-y-4">
                  <h3 className="font-serif text-base font-bold text-[#3a1805] border-b border-amber-200 pb-2">
                    5. Final Order Review & Breakdown
                  </h3>

                  {paymentError && (
                    <div className="p-3 bg-red-100 border border-red-300 text-red-800 rounded-xl text-xs flex items-center gap-2 font-medium">
                      <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{paymentError}</span>
                    </div>
                  )}

                  {/* Order Item Summary */}
                  <div className="bg-[#3a1805] text-white p-4 rounded-2xl space-y-2 text-xs border border-orange-500/30">
                    <div className="flex items-center gap-1.5 text-orange-400 font-bold">
                      <Lock className="w-4 h-4" />
                      <span>Secure Order Summary</span>
                    </div>
                    <div className="text-amber-100/90 font-medium">
                      Service: <strong className="text-white">{item.title}</strong> ({item.subCategory})
                    </div>
                    <div className="text-amber-100/90 font-medium">
                      Date & Slot: <strong className="text-white">{date} at {timeSlot}</strong>
                    </div>
                    <div className="text-amber-100/90 font-medium">
                      Guest: <strong className="text-white">{fullName} ({quantity} person/s)</strong>
                    </div>
                    <div className="text-amber-100/90 font-medium">
                      Payment Method: <strong className="text-white uppercase">{paymentMethod} {upiIdInput ? `(${upiIdInput})` : ''}</strong>
                    </div>
                  </div>

                  {/* Financial Itemized Breakdown Table */}
                  <div className="bg-white p-4 rounded-2xl border border-amber-200 text-xs space-y-2 font-medium">
                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Subtotal ({pricing?.quantity || quantity} item/s):</span>
                      <strong className="text-[#3a1805]">₹{(pricing?.subtotal || subtotalDisplay).toLocaleString('en-IN')}</strong>
                    </div>

                    {pricing?.couponDiscount > 0 && (
                      <div className="flex justify-between border-b border-amber-100 pb-1.5 text-emerald-700 font-bold">
                        <span>Coupon Discount ({pricing.couponDetails?.code}):</span>
                        <span>-₹{pricing.couponDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    {pricing?.referralDiscount > 0 && (
                      <div className="flex justify-between border-b border-amber-100 pb-1.5 text-emerald-700 font-bold">
                        <span>Referral Discount ({pricing.referralDetails?.code}):</span>
                        <span>-₹{pricing.referralDiscount.toLocaleString('en-IN')}</span>
                      </div>
                    )}

                    <div className="flex justify-between border-b border-amber-100 pb-1.5 text-amber-900/70">
                      <span>Taxes (5% GST):</span>
                      <span>₹{(pricing?.taxes || 0).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5 text-amber-900/70">
                      <span>Platform Fee:</span>
                      <span>₹{(pricing?.serviceFee || 0).toLocaleString('en-IN')}</span>
                    </div>

                    <div className="flex justify-between pt-2 font-serif text-lg font-bold text-[#3a1805]">
                      <span>TOTAL PAYABLE:</span>
                      <span className="text-orange-700 font-serif text-xl">
                        ₹{(pricing?.finalTotal || finalTotalDisplay).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* STATE 2: PROCESSING */}
              {paymentState === 'PROCESSING' && (
                <div className="bg-white p-8 rounded-3xl border border-amber-200 text-center space-y-4 my-4 shadow-xl">
                  <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto animate-pulse">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-[#3a1805]">
                      PAYMENT PROCESSING
                    </h3>
                    <p className="text-xs text-amber-900/80 mt-1 font-medium">
                      Please wait while we verify your payment with Stripe & Provider...
                    </p>
                  </div>
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs font-bold text-amber-900 inline-block">
                    Do not close or refresh this window.
                  </div>
                </div>
              )}

              {/* STATE 3: SUCCEEDED - Dedicated Confirmation Screen */}
              {paymentState === 'SUCCEEDED' && (
                <div className="bg-white p-6 sm:p-8 rounded-3xl border border-emerald-300 space-y-5 shadow-2xl">
                  <div className="text-center space-y-2">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-emerald-800">
                      ✓ PAYMENT SUCCESSFUL
                    </h3>
                    <p className="text-xs text-amber-900/80 font-medium">
                      Your payment of <strong className="text-[#3a1805]">₹{(pricing?.finalTotal || finalTotalDisplay).toLocaleString('en-IN')}</strong> has been received & verified.
                    </p>
                  </div>

                  {/* Confirmed Booking Summary Box */}
                  <div className="bg-[#fffdf5] p-5 rounded-2xl border border-amber-200 space-y-2.5 text-xs">
                    <div className="flex justify-between items-center border-b border-amber-200/80 pb-2">
                      <span className="font-bold text-amber-900/70">Booking Status:</span>
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold flex items-center gap-1 border border-emerald-300">
                        <Check className="w-3.5 h-3.5" /> Confirmed
                      </span>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Service:</span>
                      <strong className="text-[#3a1805] text-right">{item.title}</strong>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Location:</span>
                      <strong className="text-[#3a1805]">{item.city}, {item.state}</strong>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Date & Slot:</span>
                      <strong className="text-[#3a1805]">{date} ({timeSlot})</strong>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Guests:</span>
                      <strong className="text-[#3a1805]">{fullName} ({quantity} person/s)</strong>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Booking ID:</span>
                      <strong className="font-mono text-orange-800 bg-amber-100 px-2 py-0.5 rounded">{confirmedBookingData?.id || 'VEDA-VERIFIED'}</strong>
                    </div>

                    <div className="flex justify-between border-b border-amber-100 pb-1.5">
                      <span className="text-amber-900/70">Payment Method:</span>
                      <strong className="text-[#3a1805] uppercase">{paymentMethod}</strong>
                    </div>

                    <div className="flex justify-between pt-1 font-serif text-base font-bold text-[#3a1805]">
                      <span>Total Paid Amount:</span>
                      <span className="text-emerald-700 text-lg">₹{(pricing?.finalTotal || finalTotalDisplay).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Dedicated Action Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onViewMyBooking) onViewMyBooking();
                        else onClose();
                      }}
                      className="w-full py-3 rounded-xl bg-[#3a1805] hover:bg-[#250f02] text-amber-200 hover:text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>View My Bookings</span>
                      <ArrowRight className="w-4 h-4 text-orange-400" />
                    </button>

                    <button
                      type="button"
                      onClick={onClose}
                      className="w-full py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      Continue Exploring
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 4: PENDING */}
              {paymentState === 'PENDING' && (
                <div className="bg-white p-6 rounded-3xl border border-amber-300 text-center space-y-4 my-2 shadow-lg">
                  <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
                    <Clock className="w-8 h-8 animate-spin" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3a1805]">
                      PAYMENT PROCESSING PENDING
                    </h3>
                    <p className="text-xs text-amber-900/80 mt-1 font-medium">
                      We're waiting for confirmation from your payment provider for <strong className="text-[#3a1805]">{item.title}</strong>.
                    </p>
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs flex justify-between font-bold text-[#3a1805]">
                    <span>Status:</span>
                    <span className="text-amber-800">Payment verification pending</span>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleExecutePayment}
                      className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Check Payment Status
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 5: FAILED */}
              {paymentState === 'FAILED' && (
                <div className="bg-white p-6 rounded-3xl border border-red-200 text-center space-y-4 my-2 shadow-lg">
                  <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-red-800">
                      ✕ PAYMENT FAILED
                    </h3>
                    <p className="text-xs text-amber-900/80 mt-1 font-medium">
                      We couldn't complete your payment of <strong className="text-[#3a1805]">₹{(pricing?.finalTotal || finalTotalDisplay).toLocaleString('en-IN')}</strong>.
                    </p>
                    <p className="text-xs text-red-700 font-bold mt-1">
                      Your booking has NOT been confirmed.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setPaymentState('IDLE')}
                      className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Try Again
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPaymentState('IDLE'); setStep(4); }}
                      className="flex-1 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs cursor-pointer"
                    >
                      Change Payment Method
                    </button>
                  </div>
                </div>
              )}

              {/* STATE 6: CANCELLED */}
              {paymentState === 'CANCELLED' && (
                <div className="bg-white p-6 rounded-3xl border border-amber-300 text-center space-y-4 my-2 shadow-lg">
                  <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
                    <AlertTriangle className="w-8 h-8 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#3a1805]">
                      PAYMENT CANCELLED
                    </h3>
                    <p className="text-xs text-amber-900/80 mt-1 font-medium">
                      Your payment was cancelled. Your booking has not been confirmed.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setPaymentState('IDLE')}
                      className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Try Payment Again
                    </button>
                    <button
                      type="button"
                      onClick={() => { setPaymentState('IDLE'); setStep(4); }}
                      className="flex-1 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs cursor-pointer"
                    >
                      Choose Another Method
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Action Bar (Only shown when not on final success screen) */}
        {paymentState !== 'SUCCEEDED' && (
          <div className="p-4 bg-[#fdfbf7] border-t border-amber-200/80 rounded-b-3xl flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                disabled={isSubmitting || paymentState === 'PROCESSING'}
                onClick={() => { setErrors({}); setStep(step - 1); }}
                className="px-4 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs hover:bg-amber-100 cursor-pointer disabled:opacity-50"
              >
                Back
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting || paymentState === 'PROCESSING'}
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-amber-300 text-[#3a1805] font-bold text-xs hover:bg-amber-100 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              paymentState === 'IDLE' && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleExecutePayment}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-xs shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer disabled:opacity-60 transform active:scale-95"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Processing payment...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4" />
                      <span>Pay ₹{(pricing?.finalTotal || finalTotalDisplay).toLocaleString('en-IN')} →</span>
                    </>
                  )}
                </button>
              )
            )}
          </div>
        )}

      </div>
    </div>
  );
}

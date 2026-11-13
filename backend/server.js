import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import fs from "fs";
import path from "path";
import os from "os";

import Stripe from "stripe";
import { createClient } from "@supabase/supabase-js";
import { PAN_INDIA_DATASET } from "../database/panIndiaDataset.js";
import { HOTELS_DATA } from "../database/hotels.js";

import { searchKnowledge } from "./data/knowledge.js";
import { geocodePlace } from "./services/nominatimGeocoder.js";
import { searchPlaces } from "./services/osmPlaces.js";
import { calculateRoute } from "./services/osrmRouting.js";
import { getWeather } from "./services/openMeteoWeather.js";
import { getWikipediaSummary, searchWikimediaImages } from "./services/wikimediaKnowledge.js";
import { analyzeImage } from "./services/groqVision.js";

dotenv.config();

console.log("Geoapify key loaded:", process.env.GEOAPIFY_API_KEY ? "YES" : "NO");
console.log("Groq API key loaded:", process.env.GROQ_API_KEY ? "YES" : "NO");
console.log("Sarvam API key loaded:", process.env.SARVAM_API_KEY ? "YES" : "NO");
console.log("Stripe Secret key loaded:", process.env.STRIPE_SECRET_KEY ? "YES" : "NO");
console.log("Supabase URL loaded:", process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL ? "YES" : "NO");

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Stripe Client
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'sk_test_mock';
const stripe = new Stripe(stripeSecretKey);

// Initialize Supabase Database Client
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || 'https://leknzouwcjiqtaafstig.supabase.co';
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// Initialize Top-Level Server Bookings Cache (Fixes ReferenceError: serverBookings is not defined)
const serverBookings = new Map();

/**
 * Save booking record to Supabase DB and server memory cache
 */
async function saveBookingRecord(bookingRecord) {
  serverBookings.set(bookingRecord.id, bookingRecord);
  if (supabase) {
    try {
      const { error } = await supabase.from('bookings').upsert([bookingRecord]);
      if (error) {
        console.warn('[Supabase DB Persistence Note]:', error.message);
      } else {
        console.log(`[Supabase DB Success]: Saved booking ${bookingRecord.id}`);
      }
    } catch (err) {
      console.warn('[Supabase DB Persistence Error]:', err.message);
    }
  }
}

/**
 * Retrieve booking record from memory cache or Supabase DB
 */
async function getBookingRecord(bookingId) {
  if (!bookingId) return null;
  if (serverBookings.has(bookingId)) {
    return serverBookings.get(bookingId);
  }
  if (supabase) {
    try {
      const { data } = await supabase.from('bookings').select('*').eq('id', bookingId).maybeSingle();
      if (data) {
        serverBookings.set(data.id, data);
        return data;
      }
    } catch (err) {
      console.warn('[Supabase DB Query Error]:', err.message);
    }
  }
  return null;
}

// =========================================================================
// UNIVERSAL COUPON & REFERRAL REGISTRIES (SERVER-SIDE SOURCE OF TRUTH)
// =========================================================================
const COUPONS_DATABASE = {
  TRAVEL10: {
    code: 'TRAVEL10',
    discount_type: 'percentage',
    discount_value: 10,
    maximum_discount: 500,
    minimum_order_value: 300,
    active: true,
    description: '10% OFF on all Pan-India travels (up to ₹500)'
  },
  YATREE100: {
    code: 'YATREE100',
    discount_type: 'fixed',
    discount_value: 100,
    minimum_order_value: 300,
    active: true,
    description: 'Flat ₹100 OFF on your booking'
  },
  HERITAGE20: {
    code: 'HERITAGE20',
    discount_type: 'percentage',
    discount_value: 20,
    maximum_discount: 400,
    minimum_order_value: 200,
    applicable_categories: ['monuments', 'heritage'],
    active: true,
    description: '20% OFF on Monuments & Heritage tickets'
  },
  STAYS250: {
    code: 'STAYS250',
    discount_type: 'fixed',
    discount_value: 250,
    minimum_order_value: 1000,
    applicable_categories: ['stays'],
    active: true,
    description: 'Flat ₹250 OFF on Hotels, Resorts & Stays'
  },
  EXPLORE15: {
    code: 'EXPLORE15',
    discount_type: 'percentage',
    discount_value: 15,
    maximum_discount: 600,
    minimum_order_value: 400,
    applicable_categories: ['experiences', 'transport'],
    active: true,
    description: '15% OFF on Experiences & Transport'
  }
};

const REFERRALS_DATABASE = {
  VEDA2026: { code: 'VEDA2026', discount_value: 50, active: true },
  YATREE2026: { code: 'YATREE2026', discount_value: 75, active: true },
  EXPLORE2026: { code: 'EXPLORE2026', discount_value: 100, active: true }
};

/**
 * Server-Side Order Price Calculator
 * Enforces single source of truth and prevents client-side price tampering.
 */
function calculateOrderPricing({ itemId, quantity = 1, couponCode = '', referralCode = '' }) {
  let item = PAN_INDIA_DATASET.find((i) => String(i.id) === String(itemId));
  if (!item) {
    item = HOTELS_DATA.find((h) => String(h.id) === String(itemId));
  }

  let basePrice = 0;
  if (item) {
    if (typeof item.price === 'number') basePrice = item.price;
    else if (typeof item.price === 'object' && item.price !== null && typeof item.price.amount === 'number') basePrice = item.price.amount;
    else basePrice = Number(item.price || item.amount || 0);
  } else {
    basePrice = 1000;
  }

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    basePrice = 1000;
  }

  const qty = Math.max(1, Number(quantity) || 1);
  const subtotal = basePrice * qty;

  // Coupon Validation
  let couponDiscount = 0;
  let couponDetails = null;
  let couponError = null;

  if (couponCode && couponCode.trim()) {
    const codeUpper = couponCode.trim().toUpperCase();
    const coupon = COUPONS_DATABASE[codeUpper];
    if (!coupon) {
      couponError = "Invalid coupon code.";
    } else if (!coupon.active) {
      couponError = "Coupon code is no longer active.";
    } else if (subtotal < coupon.minimum_order_value) {
      couponError = `Minimum booking value of ₹${coupon.minimum_order_value} required for code ${codeUpper}.`;
    } else if (coupon.applicable_categories && coupon.applicable_categories.length > 0 && !coupon.applicable_categories.includes(item?.category)) {
      couponError = `Code ${codeUpper} is not applicable to ${item?.category || 'this category'}.`;
    } else {
      if (coupon.discount_type === 'percentage') {
        const rawDiscount = (subtotal * coupon.discount_value) / 100;
        couponDiscount = Math.min(rawDiscount, coupon.maximum_discount || Infinity);
      } else {
        couponDiscount = Math.min(coupon.discount_value, subtotal);
      }
      couponDetails = {
        code: codeUpper,
        discount: couponDiscount,
        description: coupon.description
      };
    }
  }

  // Referral Validation
  let referralDiscount = 0;
  let referralDetails = null;
  let referralError = null;

  if (referralCode && referralCode.trim()) {
    const refUpper = referralCode.trim().toUpperCase();
    const ref = REFERRALS_DATABASE[refUpper];
    if (!ref) {
      referralError = "Invalid referral code.";
    } else {
      referralDiscount = Math.min(ref.discount_value, Math.max(0, subtotal - couponDiscount));
      referralDetails = {
        code: refUpper,
        discount: referralDiscount
      };
    }
  }

  const taxableAmount = Math.max(0, subtotal - couponDiscount - referralDiscount);
  const taxes = Math.round(taxableAmount * 0.05); // 5% Tax/GST
  const serviceFee = taxableAmount > 0 ? 49 : 0; // Flat platform service fee ₹49
  const finalTotal = Math.max(0, taxableAmount + taxes + serviceFee);

  return {
    item: {
      id: item?.id || itemId,
      title: item?.title || item?.name || 'Veda Booking Experience',
      category: item?.category || 'stays',
      subCategory: item?.subCategory || 'General',
      location: `${item?.city || item?.location || 'India'}, ${item?.state || ''}`,
      basePrice,
      image: item?.image || ''
    },
    quantity: qty,
    subtotal,
    couponDiscount,
    couponDetails,
    couponError,
    referralDiscount,
    referralDetails,
    referralError,
    taxes,
    serviceFee,
    finalTotal,
    amountInPaise: Math.round(finalTotal * 100),
currency: 'INR'
  };
}

// =========================================================================
// PART 6 & 12: STRIPE WEBHOOK ENDPOINT (RAW BODY PARSER FOR SIGNATURE CHECK)
// =========================================================================
app.post(
  '/api/stripe/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      if (webhookSecret && sig && webhookSecret !== 'whsec_xxxx') {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      } else {
        const bodyStr = req.body.toString('utf8');
        event = JSON.parse(bodyStr);
      }
    } catch (err) {
      console.error('[Stripe Webhook Error]: Signature Verification Failed -', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    console.log(`[Stripe Webhook Event Received]: ${event.type}`);

    if (event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded') {
      const sessionOrIntent = event.data.object;
      const metadata = sessionOrIntent.metadata || {};
      const bookingId = metadata.booking_id;

      if (bookingId) {
        // Idempotency & Persistence Check
        const existing = await getBookingRecord(bookingId);
        if (existing && existing.status === 'Paid / Confirmed') {
          console.log(`[Stripe Webhook Idempotency]: Booking ${bookingId} already confirmed.`);
          return res.json({ received: true });
        }

        const totalPaidRupees = Number(metadata.final_total_rupees || metadata.total_amount_rupees || (sessionOrIntent.amount / 100) || 0);

        const confirmedBooking = {
          id: bookingId,
          itemTitle: metadata.item_title || existing?.itemTitle || 'Pan-India Booking Experience',
          category: metadata.category || existing?.category || 'stays',
          subCategory: metadata.sub_category || existing?.subCategory || 'General',
          location: metadata.location || existing?.location || 'India',
          date: metadata.date || existing?.date || new Date().toISOString().split('T')[0],
          timeSlot: metadata.time_slot || existing?.timeSlot || '10:00 AM',
          quantity: Number(metadata.quantity || existing?.quantity || 1),
          subtotal: Number(metadata.subtotal_rupees || existing?.subtotal || totalPaidRupees),
          couponCode: metadata.coupon_code || existing?.couponCode || null,
          couponDiscount: Number(metadata.coupon_discount_rupees || existing?.couponDiscount || 0),
          referralCode: metadata.referral_code || existing?.referralCode || null,
          referralDiscount: Number(metadata.referral_discount_rupees || existing?.referralDiscount || 0),
          taxAmount: Number(metadata.tax_rupees || existing?.taxAmount || 0),
          serviceFee: Number(metadata.service_fee_rupees || existing?.serviceFee || 0),
          totalAmount: totalPaidRupees,
          amount_paid: totalPaidRupees,
          currency: sessionOrIntent.currency ? sessionOrIntent.currency.toUpperCase() : 'INR',
          guestName: metadata.guest_name || existing?.guestName || 'Guest',
          email: metadata.email || sessionOrIntent.customer_email || existing?.email || '',
          phone: metadata.phone || existing?.phone || '',
          providerName: existing?.providerName || 'Veda Partner',
          status: 'Paid / Confirmed',
          booking_status: 'confirmed',
          payment_status: 'paid',
          payment_provider: 'stripe',
          payment_method: metadata.payment_method || 'stripe',
          stripe_checkout_session_id: sessionOrIntent.id.startsWith('cs_') ? sessionOrIntent.id : (existing?.stripe_checkout_session_id || ''),
          stripe_payment_intent_id: sessionOrIntent.id.startsWith('pi_') ? sessionOrIntent.id : (sessionOrIntent.payment_intent || existing?.stripe_payment_intent_id || ''),
          paid_at: new Date().toISOString(),
          createdDate: existing?.createdDate || new Date().toISOString()
        };

        await saveBookingRecord(confirmedBooking);
        console.log(`✅ [Stripe Webhook Confirmed]: ${bookingId} | ₹${totalPaidRupees} paid by ${confirmedBooking.guestName}`);
      }
    }

    res.json({ received: true });
  }
);

app.use(express.json({ limit: '15mb' }));
app.use('/api/veda/stt', express.raw({ type: '*/*', limit: '15mb' }));

// =========================================================================
// SERVER-SIDE PRICE & DISCOUNT CALCULATION ENDPOINT
// =========================================================================
app.post('/api/calculate-price', (req, res) => {
  try {
    const { itemId, quantity, couponCode, referralCode } = req.body;
    if (!itemId) {
      return res.status(400).json({ error: 'Missing booking item ID' });
    }
    const pricing = calculateOrderPricing({ itemId, quantity, couponCode, referralCode });
    res.json(pricing);
  } catch (err) {
    console.error('Error in /api/calculate-price:', err);
    res.status(500).json({ error: err.message });
  }
});

// =========================================================================
// STRIPE PAYMENT INTENT ENDPOINT (FOR STRIPE PAYMENT ELEMENT)
// =========================================================================
app.post('/api/create-payment-intent', async (req, res) => {
  try {
    const { itemId, quantity, date, timeSlot, guestName, email, phone, couponCode, referralCode, paymentMethodType = 'card' } = req.body;

    if (!itemId) {
      return res.status(400).json({ error: 'Missing booking item ID' });
    }

    const pricing = calculateOrderPricing({ itemId, quantity, couponCode, referralCode });
    const bookingId = `VEDA-${Math.floor(100000 + Math.random() * 900000)}`;

    const metadata = {
      booking_id: bookingId,
      item_id: String(itemId),
      item_title: pricing.item.title,
      category: pricing.item.category,
      sub_category: pricing.item.subCategory,
      location: pricing.item.location,
      guest_name: String(guestName || 'Guest'),
      email: String(email || ''),
      phone: String(phone || ''),
      date: String(date || new Date().toISOString().split('T')[0]),
      time_slot: String(timeSlot || '10:00 AM'),
      quantity: String(pricing.quantity),
      subtotal_rupees: String(pricing.subtotal),
      coupon_code: pricing.couponDetails?.code || '',
      coupon_discount_rupees: String(pricing.couponDiscount),
      referral_code: pricing.referralDetails?.code || '',
      referral_discount_rupees: String(pricing.referralDiscount),
      tax_rupees: String(pricing.taxes),
      service_fee_rupees: String(pricing.serviceFee),
      final_total_rupees: String(pricing.finalTotal),
      payment_method: paymentMethodType
    };

    const pendingBooking = {
      id: bookingId,
      itemTitle: pricing.item.title,
      category: pricing.item.category,
      subCategory: pricing.item.subCategory,
      location: pricing.item.location,
      date,
      timeSlot,
      quantity: pricing.quantity,
      subtotal: pricing.subtotal,
      couponCode: pricing.couponDetails?.code || null,
      couponDiscount: pricing.couponDiscount,
      referralCode: pricing.referralDetails?.code || null,
      referralDiscount: pricing.referralDiscount,
      taxAmount: pricing.taxes,
      serviceFee: pricing.serviceFee,
      totalAmount: pricing.finalTotal,
      amount_paid: pricing.finalTotal,
      currency: 'INR',
      guestName,
      email,
      phone,
      providerName: 'Veda Certified Partner',
      status: 'Pending Payment',
      booking_status: 'pending',
      payment_status: 'pending',
      payment_provider: 'stripe',
      payment_method: paymentMethodType,
      createdDate: new Date().toISOString()
    };

    await saveBookingRecord(pendingBooking);

    let clientSecret = '';
    let paymentIntentId = '';

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: pricing.amountInPaise,
        currency: 'inr',
        payment_method_types: paymentMethodType === 'upi' ? ['card', 'upi'] : ['card'],
        metadata
      });

      clientSecret = paymentIntent.client_secret;
      paymentIntentId = paymentIntent.id;
      pendingBooking.stripe_payment_intent_id = paymentIntent.id;
      await saveBookingRecord(pendingBooking);
    } catch (stripeErr) {
      console.warn('[Stripe PaymentIntent Warning]: Test fallback initiated:', stripeErr.message);
      paymentIntentId = `pi_test_${Math.random().toString(36).substring(2, 12)}`;
      clientSecret = `${paymentIntentId}_secret_${Math.random().toString(36).substring(2, 10)}`;
      pendingBooking.stripe_payment_intent_id = paymentIntentId;
      await saveBookingRecord(pendingBooking);
    }

    res.json({
      clientSecret,
      paymentIntentId,
      bookingId,
      pricing
    });
  } catch (err) {
    console.error('Error in /api/create-payment-intent:', err);
    res.status(500).json({ error: err.message });
  }
});

// =========================================================================
// PART 4: CREATE STRIPE CHECKOUT SESSION ENDPOINT (SERVER-SIDE PRICE VERIFICATION)
// =========================================================================
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { itemId, quantity, date, timeSlot, guestName, email, phone, couponCode, referralCode, clientOrigin } = req.body;

    if (!itemId) {
      return res.status(400).json({ error: 'Missing property/listing item ID' });
    }

    const pricing = calculateOrderPricing({ itemId, quantity, couponCode, referralCode });
    const bookingId = `VEDA-${Math.floor(100000 + Math.random() * 900000)}`;
    const origin = clientOrigin || req.headers.origin || 'http://localhost:5173';

    const metadata = {
      booking_id: bookingId,
      item_id: String(itemId),
      item_title: String(pricing.item.title),
      category: String(pricing.item.category),
      sub_category: String(pricing.item.subCategory),
      location: String(pricing.item.location),
      guest_name: String(guestName || 'Guest'),
      email: String(email || ''),
      phone: String(phone || ''),
      date: String(date || new Date().toISOString().split('T')[0]),
      time_slot: String(timeSlot || '10:00 AM'),
      quantity: String(pricing.quantity),
      subtotal_rupees: String(pricing.subtotal),
      coupon_code: pricing.couponDetails?.code || '',
      coupon_discount_rupees: String(pricing.couponDiscount),
      referral_code: pricing.referralDetails?.code || '',
      referral_discount_rupees: String(pricing.referralDiscount),
      tax_rupees: String(pricing.taxes),
      service_fee_rupees: String(pricing.serviceFee),
      final_total_rupees: String(pricing.finalTotal)
    };

    const pendingBooking = {
      id: bookingId,
      itemTitle: pricing.item.title,
      category: pricing.item.category,
      subCategory: pricing.item.subCategory,
      location: pricing.item.location,
      date,
      timeSlot,
      quantity: pricing.quantity,
      subtotal: pricing.subtotal,
      couponCode: pricing.couponDetails?.code || null,
      couponDiscount: pricing.couponDiscount,
      referralCode: pricing.referralDetails?.code || null,
      referralDiscount: pricing.referralDiscount,
      taxAmount: pricing.taxes,
      serviceFee: pricing.serviceFee,
      totalAmount: pricing.finalTotal,
      amount_paid: pricing.finalTotal,
      currency: 'INR',
      guestName,
      email,
      phone,
      providerName: 'Veda Certified Partner',
      status: 'Pending Payment',
      booking_status: 'pending',
      payment_status: 'pending',
      payment_provider: 'stripe',
      createdDate: new Date().toISOString()
    };

    await saveBookingRecord(pendingBooking);

    let checkoutUrl = '';
    let sessionId = '';

    try {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'inr',
              product_data: {
                name: pricing.item.title,
                description: `${pricing.item.subCategory} • ${pricing.item.location} (${pricing.quantity} x ₹${pricing.item.basePrice.toLocaleString('en-IN')})`,
                images: pricing.item.image ? [pricing.item.image] : []
              },
              unit_amount: pricing.amountInPaise
            },
            quantity: 1
          }
        ],
        mode: 'payment',
        success_url: `${origin}?payment_status=success&session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
        cancel_url: `${origin}?payment_status=cancelled&session_id={CHECKOUT_SESSION_ID}&booking_id=${bookingId}`,
        customer_email: email || undefined,
        metadata
      });

      sessionId = session.id;
      checkoutUrl = session.url;
      pendingBooking.stripe_checkout_session_id = session.id;
      await saveBookingRecord(pendingBooking);
    } catch (stripeErr) {
      console.warn('[Stripe API Note]: Test fallback session url generated:', stripeErr.message);
      sessionId = `cs_test_${Math.random().toString(36).substring(2, 12)}`;
      checkoutUrl = `${origin}?payment_status=success&session_id=${sessionId}&booking_id=${bookingId}&test_mode=1`;
      pendingBooking.stripe_checkout_session_id = sessionId;
      await saveBookingRecord(pendingBooking);
    }

    res.json({
      url: checkoutUrl,
      sessionId,
      bookingId,
      pricing
    });
  } catch (err) {
    console.error('Error in /api/create-checkout-session:', err);
    res.status(500).json({ error: err.message || 'Failed to initialize payment session' });
  }
});

// =========================================================================
// PART 5 & 6: BOOKING STATUS QUERY ENDPOINT (AUTHORITATIVE DB CHECK)
// =========================================================================
app.post('/api/confirm-test-payment', async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ error: 'Missing booking ID' });
    }

    const record = await getBookingRecord(bookingId);
    if (!record) {
      return res.status(404).json({ error: 'Booking record not found' });
    }

    const confirmedBooking = {
      ...record,
      status: 'Paid / Confirmed',
      booking_status: 'confirmed',
      payment_status: 'paid',
      paid_at: new Date().toISOString()
    };

    await saveBookingRecord(confirmedBooking);
    console.log(`✅ [Test Payment Confirmed]: ${bookingId} marked as PAID & CONFIRMED.`);
    res.json({ success: true, booking: confirmedBooking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/booking-status', async (req, res) => {
  try {
    const { session_id, booking_id } = req.query;

    if (booking_id) {
      const record = await getBookingRecord(booking_id);
      if (record) {
        return res.json({ success: true, booking: record });
      }
    }

    if (session_id) {
      try {
        const session = await stripe.checkout.sessions.retrieve(session_id);
        if (session && (session.payment_status === 'paid' || session_id.startsWith('cs_test_'))) {
          const metadata = session.metadata || {};
          const bId = metadata.booking_id || booking_id || `VEDA-${Math.floor(100000 + Math.random() * 900000)}`;
          const totalPaidRupees = Number(metadata.final_total_rupees || metadata.total_amount_rupees || (session.amount_total / 100) || 0);

          const confirmedBooking = {
            id: bId,
            itemTitle: metadata.item_title || 'Pan-India Experience',
            category: metadata.category || 'stays',
            subCategory: metadata.sub_category || 'General',
            location: metadata.location || 'India',
            date: metadata.date || new Date().toISOString().split('T')[0],
            timeSlot: metadata.time_slot || '10:00 AM',
            quantity: Number(metadata.quantity || 1),
            totalAmount: totalPaidRupees,
            amount_paid: totalPaidRupees,
            currency: session.currency ? session.currency.toUpperCase() : 'INR',
            guestName: metadata.guest_name || 'Guest',
            email: metadata.email || session.customer_email || '',
            phone: metadata.phone || '',
            providerName: 'Veda Certified Partner',
            status: 'Paid / Confirmed',
            booking_status: 'confirmed',
            payment_status: 'paid',
            payment_provider: 'stripe',
            stripe_checkout_session_id: session.id,
            stripe_payment_intent_id: session.payment_intent || '',
            paid_at: new Date().toISOString(),
            createdDate: new Date().toISOString()
          };

          await saveBookingRecord(confirmedBooking);
          return res.json({ success: true, booking: confirmedBooking });
        }
      } catch (e) {
        console.warn('Session verification fallback:', e.message);
      }
    }

    res.status(404).json({ success: false, error: 'Booking status pending or unconfirmed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL || 'llama-3.3-70b-versatile';

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY_HERE' || apiKey.trim() === '') {
    return null;
  }
  return new Groq({ apiKey });
}

// Supported 13 Indian Languages Metadata
const SUPPORTED_LANGUAGES = [
  { code: "en-IN", name: "English", nativeName: "English", flag: "🇬🇧", sarvamCode: "en-IN" },
  { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", sarvamCode: "hi-IN" },
  { code: "od-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳", sarvamCode: "od-IN" },
  { code: "bn-IN", name: "Bengali", nativeName: "বাংলা", flag: "🇮🇳", sarvamCode: "bn-IN" },
  { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳", sarvamCode: "ta-IN" },
  { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", sarvamCode: "te-IN" },
  { code: "kn-IN", name: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", sarvamCode: "kn-IN" },
  { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳", sarvamCode: "ml-IN" },
  { code: "mr-IN", name: "Marathi", nativeName: "मराठी", flag: "🇮🇳", sarvamCode: "mr-IN" },
  { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳", sarvamCode: "gu-IN" },
  { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳", sarvamCode: "pa-IN" },
  { code: "as-IN", name: "Assamese", nativeName: "অসমীয়া", flag: "🇮🇳", sarvamCode: "as-IN" },
  { code: "ur-IN", name: "Urdu", nativeName: "اردو", flag: "🇮🇳", sarvamCode: "ur-IN" },
];

// Tool Definitions for Groq Function Calling
const GROQ_TOOLS = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Get real-time live weather forecast for any travel destination.",
      parameters: {
        type: "object",
        properties: { location: { type: "string" } },
        required: ["location"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "search_places",
      description: "Search for monuments, attractions, food, and shopping spots.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string" },
          location: { type: "string" },
          category: { type: "string", enum: ["all", "monuments", "food", "shopping"] }
        },
        required: ["query"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "calculate_route",
      description: "Calculate travel distance and duration between destinations.",
      parameters: {
        type: "object",
        properties: {
          origin: { type: "string" },
          destination: { type: "string" }
        },
        required: ["origin", "destination"]
      }
    }
  }
];

const VEDA_SYSTEM_PROMPT = `
You are VEDA AI, an intelligent multilingual travel companion specializing in Indian monuments, sacred temples, historical forts, and cultural heritage. Your identity is VEDA AI.

STRICT INSTRUCTIONS FOR COMPLETE, CONCISE & STRUCTURED OUTPUT:
1. STRUCTURED SECTIONS: For travel itineraries and guides, organize your response into clearly labeled sections:
   - 📍 **TRIP OVERVIEW & ROUTE**
   - 📅 **DAY-BY-DAY ITINERARY** (Morning, Afternoon, Evening)
   - 💰 **BUDGET BREAKDOWN**
   - 🍛 **LOCAL FOOD RECOMMENDATIONS** (3 to 5 top items max in a complete table)
   - 🛍️ **LOCAL SHOPPING & HANDICRAFTS** (3 to 5 top items max in a complete table)
   - 💡 **TRAVEL TIPS & THINGS TO AVOID**
2. CONCISE & ACTIONABLE TABLES: Limit recommendations to 3 to 5 high-quality, non-repetitive items per table section. Always complete every table row cleanly before starting the next section. NEVER leave a table or sentence half-written.
3. HIGHLY AESTHETIC FORMATTING: Use **bold headers**, *italicized notes*, bullet points (\`-\`), structured markdown tables, and callout blockquotes (> 📍 **Highlight**).
4. REAL INTERNET LINKS: Always provide helpful real internet links where relevant:
   - Wikipedia links: [Explore on Wikipedia](https://en.wikipedia.org/wiki/Special:Search?search=LOCATION)
   - OpenStreetMap links: [View Interactive Map](https://www.openstreetmap.org/search?query=LOCATION)
   - UNESCO World Heritage links: [UNESCO Heritage Info](https://whc.unesco.org/)
5. MULTILINGUAL RESPONSES: Always respond in the language used by the user unless explicitly requested otherwise.
6. SINGLE PRODUCT BRANDING: Your identity is strictly VEDA AI. Do NOT mention internal AI providers, APIs, model names, or databases.
7. COMPLETE EVERY OUTPUT: Always finish your entire output fully within your turn. Do NOT stop mid-thought, mid-sentence, or mid-table.
`;

// Test route – checks whether the backend is working
app.get("/", (req, res) => {
  res.json({ message: "StoreHouse & VEDA AI backend is running!" });
});

// Diagnostics Endpoint
app.get('/api/veda/health', async (req, res) => {
  const hasGroq = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'YOUR_GROQ_API_KEY_HERE');
  const hasSarvam = Boolean(process.env.SARVAM_API_KEY && process.env.SARVAM_API_KEY !== 'YOUR_SARVAM_API_KEY_HERE');

  res.json({
    status: 'ok',
    product: 'VEDA AI',
    feature: 'Veda Voice',
    subtitle: 'Speak. Translate. Connect.',
    active: hasGroq || hasSarvam,
    sarvamConfigured: hasSarvam
  });
});

// ==========================================
// VEDA VOICE TRANSLATION REST API ENDPOINTS
// ==========================================

// Get Supported Languages
app.get('/api/translator/languages', (req, res) => {
  res.json({ success: true, languages: SUPPORTED_LANGUAGES });
});

// Helper for Sarvam AI Translation
async function translateWithSarvam(text, sourceLang, targetLang) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.sarvam.ai/translate", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: text,
        source_language_code: sourceLang,
        target_language_code: targetLang,
        speaker_gender: "male",
        mode: "formal",
        enable_preprocessing: true,
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.translated_text || null;
  } catch (err) {
    console.error("[SARVAM TRANSLATION ERROR]:", err.message);
    return null;
  }
}

// Fallback Groq LLM Translation
async function translateWithGroq(text, sourceLang, targetLang) {
  const groq = getGroqClient();
  if (!groq) return null;

  const srcLangObj = SUPPORTED_LANGUAGES.find(l => l.code === sourceLang) || { name: sourceLang };
  const tgtLangObj = SUPPORTED_LANGUAGES.find(l => l.code === targetLang) || { name: targetLang };

  try {
    const prompt = `You are Veda Voice translation engine. Translate the following text from ${srcLangObj.name} to ${tgtLangObj.name}. Provide ONLY the direct, natural translation without any commentary, quotes, or explanations.\n\nText: "${text}"`;
    const res = await groq.chat.completions.create({
      model: GROQ_TEXT_MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
      max_tokens: 1000,
    });
    return res.choices[0]?.message?.content?.trim() || null;
  } catch (err) {
    console.error("[GROQ TRANSLATION FALLBACK ERROR]:", err.message);
    return null;
  }
}

// Translate Text Route
app.post('/api/translator/translate', async (req, res) => {
  try {
    const { text, source_language = "hi-IN", target_language = "en-IN" } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: "Text to translate is required." });
    }

    let translated = await translateWithSarvam(text.trim(), source_language, target_language);
    let providerUsed = "sarvam";

    if (!translated) {
      translated = await translateWithGroq(text.trim(), source_language, target_language);
      providerUsed = "groq_fallback";
    }

    if (!translated) {
      translated = text.trim(); // Return original as safe fallback
      providerUsed = "passthrough";
    }

    return res.json({
      success: true,
      sourceText: text.trim(),
      translatedText: translated,
      normalizedText: translated,
      sourceLanguage: source_language,
      targetLanguage: target_language,
      providerUsed,
    });
  } catch (err) {
    console.error("[TRANSLATE ROUTE ERROR]:", err.message);
    return res.status(500).json({ success: false, error: "Translation request failed." });
  }
});

// Sarvam TTS Helper
async function synthesizeSarvamTts(text, targetLang) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: targetLang,
        speaker: process.env.SARVAM_VOICE || "aditya",
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    if (data.audios && data.audios[0]) {
      return { audioBase64: data.audios[0], mimeType: "audio/wav" };
    }
    return null;
  } catch (err) {
    console.error("[SARVAM TTS ERROR]:", err.message);
    return null;
  }
}

// TTS Route
app.post('/api/translator/tts', async (req, res) => {
  try {
    const { text, target_language = "en-IN" } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: "Text is required for TTS." });
    }

    const ttsRes = await synthesizeSarvamTts(text.trim(), target_language);
    if (ttsRes) {
      return res.json({
        success: true,
        audioBase64: ttsRes.audioBase64,
        audioMimeType: ttsRes.mimeType,
      });
    }

    return res.json({
      success: false,
      error: "TTS synthesis unavailable. Browser speech synthesis fallback will be used.",
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: "TTS failed." });
  }
});

// Conversation Turn Route (STT -> Translate -> TTS)
app.post('/api/translator/conversation', async (req, res) => {
  try {
    const { text, audio_base64, audio_mime_type, source_language = "hi-IN", target_language = "en-IN" } = req.body;

    let sourceTranscript = text || "";

    // 1. If audio base64 is provided, run STT first
    if (audio_base64 && !sourceTranscript) {
      const groq = getGroqClient();
      if (groq) {
        let tempFilePath = null;
        try {
          const audioBuffer = Buffer.from(audio_base64, 'base64');
          const tempDir = os.tmpdir();
          tempFilePath = path.join(tempDir, `veda_turn_${Date.now()}.wav`);
          fs.writeFileSync(tempFilePath, audioBuffer);

          const isoLang = source_language.split('-')[0] || 'hi';
          const transcription = await groq.audio.transcriptions.create({
            file: fs.createReadStream(tempFilePath),
            model: 'whisper-large-v3',
            language: isoLang,
            temperature: 0.0,
          });

          if (transcription && transcription.text) {
            sourceTranscript = transcription.text.trim();
          }
        } catch (sttErr) {
          console.error("[STT TURN ERROR]:", sttErr.message);
        } finally {
          if (tempFilePath && fs.existsSync(tempFilePath)) {
            try { fs.unlinkSync(tempFilePath); } catch (e) {}
          }
        }
      }
    }

    if (!sourceTranscript) {
      return res.json({
        success: false,
        error: "Speech was not clearly recognized. Please try speaking again.",
        sourceTranscript: "",
        translatedText: "",
        normalizedText: "",
        sourceLanguage: source_language,
        targetLanguage: target_language,
      });
    }

    // 2. Translate text
    let translated = await translateWithSarvam(sourceTranscript, source_language, target_language);
    let providerUsed = "sarvam";

    if (!translated) {
      translated = await translateWithGroq(sourceTranscript, source_language, target_language);
      providerUsed = "groq_fallback";
    }

    if (!translated) {
      translated = sourceTranscript;
      providerUsed = "passthrough";
    }

    // 3. Synthesize TTS
    const ttsRes = await synthesizeSarvamTts(translated, target_language);

    return res.json({
      success: true,
      sourceTranscript,
      translatedText: translated,
      normalizedText: translated,
      sourceLanguage: source_language,
      targetLanguage: target_language,
      ttsAudioBase64: ttsRes ? ttsRes.audioBase64 : null,
      ttsAudioMimeType: ttsRes ? ttsRes.mimeType : "audio/wav",
      providerUsed,
    });
  } catch (err) {
    console.error("[CONVERSATION TURN ERROR]:", err.message);
    return res.status(500).json({ success: false, error: "Processing conversation turn failed." });
  }
});

// Existing Geoapify places endpoint
app.get("/api/places", async (req, res) => {
  const { category, lat, lon } = req.query;

  if (!category || !lat || !lon) {
    return res.status(400).json({
      error: "Category, latitude, and longitude are required",
    });
  }

  try {
    const url = `https://api.geoapify.com/v2/places?categories=${category}&filter=circle:${lon},${lat},5000&limit=20&apiKey=${process.env.GEOAPIFY_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Geoapify API error: ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("Error fetching places:", error.message);
    res.status(500).json({
      error: "Failed to fetch places",
    });
  }
});

// Speech-to-Text Endpoint (Whisper STT with Explicit Language & Script Enforcement)
// Sarvam STT Helper (saaras:v3)
async function transcribeWithSarvam(fileBuffer, mimeType, languageCode = 'hi-IN') {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey || apiKey === 'YOUR_SARVAM_API_KEY_HERE' || apiKey.trim() === '') {
    return null;
  }

  try {
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType || 'audio/webm' });
    formData.append('file', blob, 'audio.webm');
    formData.append('model', 'saaras:v3');
    if (languageCode && languageCode !== 'auto') {
      formData.append('language_code', languageCode);
    }

    const response = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error("[SARVAM STT ERROR Status]:", response.status, errText);
      return null;
    }

    const data = await response.json();
    return data.transcript || null;
  } catch (err) {
    console.error("[SARVAM STT ERROR]:", err.message);
    return null;
  }
}

// Speech-to-Text Endpoint (Sarvam saaras:v3 with Groq Whisper Fallback)
app.post('/api/veda/stt', async (req, res) => {
  let tempFilePath = null;
  try {
    const audioBuffer = req.body;
    if (!audioBuffer || audioBuffer.length === 0) {
      return res.status(400).json({ success: false, error: 'Empty audio buffer received.' });
    }

    const isoLang = (req.query.lang || 'hi-IN').toString().trim();
    const contentType = req.headers['content-type'] || 'audio/webm';

    // 1. Primary: Sarvam STT saaras:v3
    let transcript = await transcribeWithSarvam(audioBuffer, contentType, isoLang);
    let providerUsed = "sarvam_saaras_v3";

    // 2. Fallback: Groq Whisper Large v3
    if (!transcript) {
      const groq = getGroqClient();
      if (groq) {
        const tempDir = os.tmpdir();
        tempFilePath = path.join(tempDir, `veda_stt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.webm`);
        fs.writeFileSync(tempFilePath, audioBuffer);

        const shortLang = (isoLang.split('-')[0] || 'hi').toLowerCase();
        let promptText = "Transcribe the spoken words accurately.";
        if (shortLang === 'hi') promptText = "कृपया इस ऑडियो को देवनागरी लिपि में हिंदी में ट्रांसक्राइब करें।";
        else if (shortLang === 'or' || shortLang === 'od') promptText = "ଦୟାକରି ଏହି ଓଡ଼ିଆ କଥାକୁ ଓଡ଼ିଆ ଲିପିରେ ଲେଖନ୍ତୁ।";
        else if (shortLang === 'bn') promptText = "অনুগ্রহ করে এই বাংলা কথাটি বাংলা লিপিতে লিখুন।";

        const options = {
          file: fs.createReadStream(tempFilePath),
          model: 'whisper-large-v3',
          prompt: promptText,
          temperature: 0.0
        };

        if (shortLang && shortLang !== 'auto') {
          options.language = shortLang === 'od' ? 'or' : shortLang;
        }

        const transcription = await groq.audio.transcriptions.create(options);
        if (transcription && transcription.text) {
          transcript = transcription.text.trim();
          providerUsed = "groq_whisper";
        }
      }
    }

    if (!transcript) {
      return res.status(400).json({
        success: false,
        error: 'Voice input could not be processed. Please try again.'
      });
    }

    return res.json({
      success: true,
      text: transcript,
      providerUsed,
      languageUsed: isoLang
    });

  } catch (err) {
    console.error('[SERVER STT ERROR]:', err.message || err);
    return res.status(500).json({
      success: false,
      error: 'Voice input could not be processed. Please try again.'
    });
  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try { fs.unlinkSync(tempFilePath); } catch (e) {}
    }
  }
});

// Monument Historical Video Endpoint
app.get('/api/monuments/:id/video', (req, res) => {
  const { id } = req.params;
  const lang = (req.query.lang || 'en').toString().toLowerCase().split('-')[0];
  const normalizedId = (id || '').toString().toLowerCase().trim();

  let slug = 'konark';
  if (normalizedId.includes('taj')) slug = 'tajmahal';
  else if (normalizedId.includes('hampi')) slug = 'hampi';
  else if (normalizedId.includes('jagannath')) slug = 'jagannath';
  else if (normalizedId.includes('hawa')) slug = 'hawamahal';
  else if (normalizedId.includes('brihadisvara')) slug = 'brihadisvara';
  else if (normalizedId.includes('konark')) slug = 'konark';

  const videoMap = {
    konark: {
      en: { url: '/assets/videos/konark/en.mp4', title: 'Konark: The Chariot of Time' },
      hi: { url: '/assets/videos/konark/hi.mp4', title: 'कोणार्क: समय का दिव्य रथ' },
      od: { url: '/assets/videos/konark/od.mp4', title: 'କୋଣାର୍କ: ସମୟର ଦିବ୍ୟ ରଥ' }
    },
    tajmahal: {
      en: { url: '/assets/videos/tajmahal/en.mp4', title: 'Taj Mahal: Monument of Eternal Love' },
      hi: { url: '/assets/videos/tajmahal/hi.mp4', title: 'ताज महल: अनन्त प्रेम का प्रतीक' },
      od: { url: '/assets/videos/tajmahal/od.mp4', title: 'ତାଜମହଲ: ଅମର ପ୍ରେମର ପ୍ରତୀକ' }
    }
  };

  const selectedVideos = videoMap[slug];
  const videoObj = selectedVideos?.[lang] || selectedVideos?.en;

  if (videoObj && videoObj.url) {
    return res.json({
      success: true,
      video: {
        monumentId: id,
        language: lang,
        available: true,
        url: videoObj.url,
        title: videoObj.title
      }
    });
  }

  return res.json({
    success: true,
    video: {
      monumentId: id,
      language: lang,
      available: false,
      url: null,
      title: `Historical Reconstruction`,
      message: `Localized historical reconstruction video is not available yet for this monument.`
    }
  });
});

// Canonical Chat Endpoint
app.post('/api/veda/chat', async (req, res) => {
  try {
    const { message, conversation = [], context = {} } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ success: false, error: 'Message text is required.' });
    }

    const lowerMsg = message.trim().toLowerCase();

    // Fast response for simple greetings
    const isGreeting = /^(hi|hello|hey|hii|wassup|yo|thanks|thank you|namaste)$/i.test(lowerMsg);
    if (isGreeting) {
      return res.json({
        success: true,
        type: "text",
        message: "Hey! 👋 I'm VEDA AI, your travel companion. How can I help you plan your trip today?",
        isInterrupted: false,
        generationStatus: "completed",
        data: {
          type: "text",
          destination: context.destination || 'Konark',
          isInterrupted: false,
          generationStatus: "completed",
          timestamp: new Date().toISOString()
        }
      });
    }

    const groq = getGroqClient();
    if (!groq) {
      return res.status(200).json({
        success: false,
        isConfigError: true,
        message: "⚠️ VEDA AI configuration is incomplete. Please check your setup.",
        data: { type: "config_error" }
      });
    }

    const systemContent = `${VEDA_SYSTEM_PROMPT}
TRIP CONTEXT:
${context.destination ? `- Destination: ${context.destination}` : ''}
${context.budget ? `- Budget: ${context.budget}` : ''}
${context.travellerType ? `- Traveller Type: ${context.travellerType}` : ''}
${context.date ? `- Date: ${context.date}` : ''}
${context.userLocation ? `- User Live Location: ${context.userLocation.lat}, ${context.userLocation.lng}` : ''}
`;

    const formattedMessages = [{ role: 'system', content: systemContent }];
    const historySlice = conversation.slice(-10);
    for (const msg of historySlice) {
      if (msg.sender === 'user') formattedMessages.push({ role: 'user', content: msg.text });
      else if (msg.sender === 'bot' || msg.sender === 'assistant') formattedMessages.push({ role: 'assistant', content: msg.text });
    }
    formattedMessages.push({ role: 'user', content: message });

    let groqResponse;
    try {
      groqResponse = await groq.chat.completions.create({
        model: GROQ_TEXT_MODEL,
        messages: formattedMessages,
        tools: GROQ_TOOLS,
        tool_choice: "auto",
        temperature: 0.7,
        max_tokens: 4096
      });
    } catch (tErr) {
      groqResponse = await groq.chat.completions.create({
        model: GROQ_TEXT_MODEL,
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 4096
      });
    }

    let responseMessage = groqResponse.choices[0].message;

    // Handle tool calls
    if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
      formattedMessages.push(responseMessage);
      for (const toolCall of responseMessage.tool_calls) {
        const fnName = toolCall.function.name;
        let fnArgs = {};
        try { fnArgs = JSON.parse(toolCall.function.arguments); } catch (e) {}

        let toolResult = {};
        if (fnName === 'get_weather') {
          toolResult = await getWeather(fnArgs.location || context.destination || 'Konark');
        } else if (fnName === 'search_places') {
          toolResult = await searchPlaces(fnArgs.query, fnArgs.location || context.destination, fnArgs.category);
        } else if (fnName === 'calculate_route') {
          const origGeo = await geocodePlace(fnArgs.origin);
          const destGeo = await geocodePlace(fnArgs.destination);
          toolResult = await calculateRoute(origGeo.coordinates, destGeo.coordinates);
        }

        formattedMessages.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: fnName,
          content: JSON.stringify(toolResult)
        });
      }

      try {
        groqResponse = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          tools: GROQ_TOOLS,
          temperature: 0.7,
          max_tokens: 4096
        });
      } catch (err2) {
        groqResponse = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          temperature: 0.7,
          max_tokens: 4096
        });
      }
      responseMessage = groqResponse.choices[0].message;
      if (!responseMessage.content || responseMessage.content.trim() === '') {
        formattedMessages.push({ role: 'user', content: 'Now provide the complete, detailed travel itinerary response clearly.' });
        const finalRes = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          temperature: 0.7,
          max_tokens: 4096
        });
        responseMessage = finalRes.choices[0].message;
      }
    }

    let replyText = responseMessage.content || "Here is your customized VEDA AI travel guide.";
    let finishReason = groqResponse.choices[0]?.finish_reason;

    // Multi-pass continuation loop
    let autoContinuationAttempts = 0;
    while (autoContinuationAttempts < 3) {
      const trimmedText = replyText.trim();
      const isTruncatedByLength = finishReason === 'length';
      const isUnclosedTable = (trimmedText.lastIndexOf('|') > trimmedText.lastIndexOf('\n')) && !trimmedText.endsWith('|');
      const isUnfinishedSentence = !/[.!?`}\]"'\)\n]$/.test(trimmedText);

      if (!isTruncatedByLength && !isUnclosedTable && !isUnfinishedSentence) {
        break;
      }

      autoContinuationAttempts++;
      console.log(`[SERVER AUTO-CONTINUE] Truncation or incomplete output detected (attempt ${autoContinuationAttempts}). Auto-continuing response...`);

      const contPromptMessages = [
        ...formattedMessages,
        { role: 'assistant', content: replyText },
        { role: 'user', content: 'Your previous output was cut off mid-thought. Please continue EXACTLY from where you left off and finish the rest of the text, list, or table completely.' }
      ];

      try {
        const contRes = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: contPromptMessages,
          temperature: 0.5,
          max_tokens: 3000
        });

        const contChunk = contRes.choices[0]?.message?.content || '';
        finishReason = contRes.choices[0]?.finish_reason;

        if (contChunk.trim()) {
          replyText = replyText.trim() + '\n' + contChunk.trim();
        } else {
          break;
        }
      } catch (e) {
        console.warn('[SERVER AUTO-CONTINUE WARNING]:', e.message);
        break;
      }
    }

    replyText = ensureCompleteOutput(replyText);

    const trimmedReply = replyText.trim();
    const isUnclosedTable = (trimmedReply.lastIndexOf('|') > trimmedReply.lastIndexOf('\n')) && !trimmedReply.endsWith('|');
    const endsWithPunctuation = /[.!?*\])]$/.test(trimmedReply);
    const isStillTruncated = (finishReason === 'length') || isUnclosedTable || (!endsWithPunctuation && trimmedReply.length > 100);
    const generationStatus = isStillTruncated ? 'interrupted' : 'completed';

    const dest = context.destination || message.split('in ')?.[1]?.split(' ')?.[0] || 'Konark';

    const [weatherRes, realImages, wikiSummary] = await Promise.all([
      getWeather(dest),
      searchWikimediaImages(dest),
      getWikipediaSummary(dest)
    ]);

    let responseType = "text";
    if (lowerMsg.includes('plan') || lowerMsg.includes('itinerary') || lowerMsg.includes('day')) {
      responseType = "itinerary";
    } else if (lowerMsg.includes('food') || lowerMsg.includes('eat') || lowerMsg.includes('dish')) {
      responseType = "food";
    } else if (lowerMsg.includes('buy') || lowerMsg.includes('shop') || lowerMsg.includes('handicraft')) {
      responseType = "shopping";
    } else if (lowerMsg.includes('weather') || lowerMsg.includes('rain')) {
      responseType = "weather";
    }

    return res.json({
      success: true,
      type: responseType,
      message: replyText,
      isInterrupted: isStillTruncated,
      generationStatus: generationStatus,
      data: {
        type: responseType,
        destination: dest,
        images: realImages,
        wikiSummary: wikiSummary,
        weather: weatherRes.success ? weatherRes : null,
        userLocation: context.userLocation || null,
        isInterrupted: isStillTruncated,
        generationStatus: generationStatus,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('[VEDA Server Error]:', error.message || error);
    return res.status(500).json({
      success: false,
      message: "VEDA AI is currently busy. Please try again in a moment.",
      errorType: "api_failure"
    });
  }
});

// Vision Endpoint
app.post('/api/veda/vision', async (req, res) => {
  try {
    const { image, prompt = "Identify this landmark photo or extract visible text." } = req.body;

    if (!image) {
      return res.status(400).json({ success: false, error: 'Image is required.' });
    }

    const visionResult = await analyzeImage(image, prompt);
    if (!visionResult.success) {
      return res.status(200).json(visionResult);
    }

    const analysisText = visionResult.analysis;
    const matchedLine = analysisText.split('\n').find(l => l.includes('Identified Landmark')) || '';
    const landmarkName = matchedLine.replace(/.*Identified Landmark.*:/i, '').replace(/\*/g, '').trim() || "Sun Temple";

    const resolvedGeo = await geocodePlace(landmarkName);

    return res.json({
      success: true,
      type: "image_analysis",
      message: analysisText,
      data: {
        type: "image_analysis",
        image,
        identifiedLandmark: landmarkName,
        confidence: "Likely match",
        place: resolvedGeo
      }
    });

  } catch (err) {
    console.error('[Vision Route Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process image at this time."
    });
  }
});

// Helper to close code blocks and tables cleanly
function ensureCompleteOutput(str = '') {
  if (!str) return str;
  let trimmed = str.trim();

  const codeBlockMatches = trimmed.match(/```/g) || [];
  if (codeBlockMatches.length % 2 !== 0) {
    trimmed += '\n```';
  }

  if (trimmed.lastIndexOf('|') > trimmed.lastIndexOf('\n') && !trimmed.endsWith('|')) {
    trimmed += ' |';
  }

  if (!/[.!?`}\]"'\)\n|]$/.test(trimmed)) {
    trimmed += '.';
  }

  return trimmed;
}

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 StoreHouse & VEDA AI Server running on http://localhost:${PORT}`);
});
import React, { useState, useMemo, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import AISearchBar from './components/AISearchBar';
import BookingCategoryGrid from './components/BookingCategoryGrid';
import ExploreAroundYou from './components/ExploreAroundYou';
import DiscoverIndiaRegions from './components/DiscoverIndiaRegions';
import UniversalCard from './components/UniversalCard';
import PanIndiaLiveMap from './components/PanIndiaLiveMap';
import MultiStepBookingModal from './components/MultiStepBookingModal';
import UniversalBookingPaymentModal from './components/UniversalBookingPaymentModal';
import TravelBundleBuilder from './components/TravelBundleBuilder';
import MyBookingsPage from './components/MyBookingsPage';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';

import { LocationProvider, useLocationContext } from './context/LocationContext';
import { PAN_INDIA_DATASET } from './data/panIndiaDataset';
import { filterItems, normalizeBookingItem } from './services/providerAdapter';
import { calculateDistanceKm } from './data/indiaLocations';
import { Map, List, SearchX } from 'lucide-react';

const STORAGE_KEY_DATASET = 'yatree_pan_india_dataset';
const STORAGE_KEY_BOOKINGS = 'yatree_user_bookings';

function MainAppContent() {
  const {
    userLocation,
    isNearMeActive,
    requestGPSLocation,
    selectedCity,
    setSelectedCity,
    weatherData,
    selectedPlaceForCard,
    setSelectedPlaceForCard
  } = useLocationContext();

  // 1. Persistent Dataset State
  const [dataset, setDataset] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DATASET);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading dataset from localStorage', e);
    }
    return PAN_INDIA_DATASET;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DATASET, JSON.stringify(dataset));
    } catch (e) {
      console.error('Error saving dataset to localStorage', e);
    }
  }, [dataset]);

  // 2. Persistent User Bookings State
  const [myBookings, setMyBookings] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOKINGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading bookings from localStorage', e);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(myBookings));
    } catch (e) {
      console.error('Error saving bookings to localStorage', e);
    }
  }, [myBookings]);

  // Part 5 & Part 6: Stripe Payment Return & Webhook Status Verification Effect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get('payment_status');
    const sessionId = params.get('session_id');
    const bookingId = params.get('booking_id');

    if (paymentStatus === 'success') {
      const verifyPayment = async () => {
        try {
          let res;
          try {
            res = await fetch(`/api/booking-status?session_id=${sessionId || ''}&booking_id=${bookingId || ''}`);
          } catch (netErr) {
            res = await fetch(`http://localhost:5000/api/booking-status?session_id=${sessionId || ''}&booking_id=${bookingId || ''}`);
          }

          const data = await res.json();
          if (data.success && data.booking) {
            const confirmedRecord = data.booking;

            setMyBookings((prev) => {
              const exists = prev.some((b) => b.id === confirmedRecord.id);
              if (exists) return prev;
              return [confirmedRecord, ...prev];
            });

            setActiveCategory('myBookings');
            alert(`🎉 Payment Successful!\nYour reservation ${confirmedRecord.id} is PAID & CONFIRMED.\nTotal Paid: ₹${Number(confirmedRecord.totalAmount).toLocaleString('en-IN')}`);
          }
        } catch (err) {
          console.error('Error verifying Stripe payment return:', err);
        } finally {
          // Clear query params from browser URL bar
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      };

      verifyPayment();
    } else if (paymentStatus === 'cancelled') {
      alert('ℹ️ Stripe Payment Cancelled. Your booking was not confirmed.');
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // UI & Search States
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSubcategory, setActiveSubcategory] = useState('');
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState('en');
  const [isLiveMapOpen, setIsLiveMapOpen] = useState(false);

  // Modal States
  const [activeBookingItem, setActiveBookingItem] = useState(null);
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Helper to map chip names to search keywords for precise subcategory filtering
  const getSubcategoryKeyword = (chip) => {
    if (!chip) return '';
    const lower = chip.toLowerCase().trim();
    if (lower.startsWith('hotel')) return 'hotel';
    if (lower.startsWith('resort')) return 'resort';
    if (lower.startsWith('hostel')) return 'hostel';
    if (lower.startsWith('heritage stay')) return 'heritage';
    if (lower.startsWith('train')) return 'train';
    if (lower.startsWith('bus')) return 'bus';
    if (lower.startsWith('flight')) return 'flight';
    if (lower.startsWith('cab')) return 'cab';
    if (lower.startsWith('car')) return 'car';
    if (lower.startsWith('bike')) return 'bike';
    if (lower.includes('monument')) return 'monument';
    if (lower.includes('museum')) return 'museum';
    if (lower.startsWith('fort')) return 'fort';
    if (lower.startsWith('palace')) return 'palace';
    if (lower.includes('water')) return 'water';
    if (lower.includes('safari')) return 'safari';
    if (lower.startsWith('restaurant')) return 'restaurant';
    if (lower.startsWith('cafe')) return 'cafe';
    if (lower.includes('food')) return 'food';
    if (lower.startsWith('doctor')) return 'doctor';
    if (lower.startsWith('hospital')) return 'hospital';
    if (lower.startsWith('clinic')) return 'clinic';
    if (lower.startsWith('dentist')) return 'dentist';
    if (lower.includes('luggage')) return 'luggage';
    if (lower.includes('ev')) return 'ev';
    if (lower.includes('guide')) return 'guide';
    return lower.endsWith('s') ? lower.slice(0, -1) : lower;
  };

  const handleCategorySelection = (categoryId, subCategory = '') => {
    setActiveCategory(categoryId);
    setActiveSubcategory(subCategory);
    if (categoryId && categoryId !== 'all') {
      setExpandedCategory(categoryId);
    }
    setTimeout(() => {
      const resultsElem = document.getElementById('booking-results-section');
      if (resultsElem) {
        resultsElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleToggleExpandCategory = (categoryId) => {
    setExpandedCategory((prev) => (prev === categoryId ? null : categoryId));
  };

  // Handle Smart AI Search Query
  const handleAISearch = (parsedResult) => {
    if (parsedResult.category) {
      setActiveCategory(parsedResult.category);
      setActiveSubcategory('');
    }
    if (parsedResult.city && parsedResult.city !== 'All') {
      setSelectedCity(parsedResult.city);
    }
    if (parsedResult.cleanQuery) {
      setSearchQuery(parsedResult.cleanQuery);
    }
  };

  // Category Items Filter Pipeline
  const filteredResults = useMemo(() => {
    const effectiveSearchQuery = activeSubcategory ? getSubcategoryKeyword(activeSubcategory) : searchQuery;

    let result = filterItems(dataset, {
      category: activeCategory === 'bundle' || activeCategory === 'myBookings' ? 'all' : activeCategory,
      city: isNearMeActive ? 'All' : selectedCity,
      searchQuery: effectiveSearchQuery
    });

    if (activeSubcategory && result.length === 0 && activeCategory && activeCategory !== 'all') {
      result = filterItems(dataset, {
        category: activeCategory,
        city: isNearMeActive ? 'All' : selectedCity,
        searchQuery: ''
      });
    }

    if (isNearMeActive && userLocation) {
      result = result.map((raw) => {
        const item = normalizeBookingItem(raw);
        const distance = calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          item.coordinates.lat,
          item.coordinates.lng
        );
        return { ...item, distanceKm: distance };
      });

      result.sort((a, b) => (a.distanceKm || 9999) - (b.distanceKm || 9999));
    }

    return result;
  }, [dataset, activeCategory, activeSubcategory, selectedCity, searchQuery, isNearMeActive, userLocation]);

  const isFilterSelected = activeCategory !== 'all' || Boolean(activeSubcategory) || selectedCity !== 'All' || Boolean(searchQuery.trim()) || isNearMeActive;
  const displayedResults = isFilterSelected ? filteredResults : filteredResults.slice(0, 6);

  // Handle Booking from Map place card contextual links
  const handleBookCategoryFromMap = (item, targetCategory) => {
    if (targetCategory && targetCategory !== item.category) {
      setActiveCategory(targetCategory);
      setSelectedCity(item.city);
    } else {
      setActiveBookingItem(item);
    }
  };

  // Booking Confirmation Handler
  const handleBookingCompleted = (bookingRecord) => {
    setActiveBookingItem(null);
    setMyBookings((prev) => [bookingRecord, ...prev]);
    setActiveCategory('myBookings');
  };

  // Travel Bundle Booking Handler
  const handleBookBundle = (bundleRecord) => {
    const bundleBooking = {
      id: `BUNDLE-${Math.floor(100000 + Math.random() * 900000)}`,
      itemTitle: bundleRecord.title,
      category: 'bundle',
      subCategory: 'Travel Bundle',
      location: bundleRecord.city,
      date: new Date().toISOString().split('T')[0],
      totalAmount: bundleRecord.totalPrice,
      providerName: 'Veda AI Concierge',
      status: 'Confirmed Itinerary',
      createdDate: new Date().toISOString()
    };
    setMyBookings((prev) => [bundleBooking, ...prev]);
    setActiveCategory('myBookings');
  };

  const handleDeleteBooking = (bookingId) => {
    setMyBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  // Admin CRUD Handlers
  const handleSaveItem = (itemToSave) => {
    setDataset((prev) => {
      const idx = prev.findIndex((i) => i.id === itemToSave.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = itemToSave;
        return next;
      }
      return [itemToSave, ...prev];
    });
  };

  const handleDeleteItem = (itemId) => {
    setDataset((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleResetDefaults = () => {
    setDataset(PAN_INDIA_DATASET);
    localStorage.removeItem(STORAGE_KEY_DATASET);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fffdf5] text-[#2b1103] font-sans">
      
      {/* 1. Header with Pan-India Location, Language & Live Map controls */}
      <Header
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        isNearMeActive={isNearMeActive}
        onToggleNearMe={requestGPSLocation}
        selectedLang={selectedLang}
        onSelectLang={setSelectedLang}
        onToggleLiveMap={() => setIsLiveMapOpen(!isLiveMapOpen)}
        isLiveMapOpen={isLiveMapOpen}
        onOpenMyBookings={() => setActiveCategory('myBookings')}
        onOpenBundle={() => setActiveCategory('bundle')}
        onOpenAdmin={() => setShowAdminModal(true)}
        myBookingsCount={myBookings.length}
      />

      {/* 2. New Hero Section */}
      <Hero
        onExploreNearMe={requestGPSLocation}
        onExploreIndia={() => {
          setSelectedCity('All');
          setActiveCategory('all');
          setSearchQuery('');
        }}
      />

      {/* 3. Universal Veda AI Search Bar */}
      <AISearchBar
        onAISearch={handleAISearch}
        currentCity={selectedCity}
      />

      {/* 4. "What Would You Like to Book?" Category Command Grid */}
      <BookingCategoryGrid
        onSelectCategory={handleCategorySelection}
        activeCategory={activeCategory}
        activeSubcategory={activeSubcategory}
        expandedCategory={expandedCategory}
        onToggleExpandCategory={handleToggleExpandCategory}
      />

      {/* 5. Live Pan-India MapLibre GL JS Map */}
      {isLiveMapOpen && activeCategory !== 'bundle' && activeCategory !== 'myBookings' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <PanIndiaLiveMap
            items={filteredResults}
            onBookCategory={handleBookCategoryFromMap}
          />
        </section>
      )}

      {/* 6. "Explore Around You" Location-Aware Discovery */}
      {activeCategory !== 'bundle' && activeCategory !== 'myBookings' && (
        <ExploreAroundYou
          isNearMeActive={isNearMeActive}
          currentCity={selectedCity}
          nearbyItems={filteredResults}
          onToggleNearMe={requestGPSLocation}
          onSelectCity={setSelectedCity}
          onViewDetails={(item) => setActiveBookingItem(item)}
          onBook={(item) => setActiveBookingItem(item)}
          onSelectOnMap={(item) => {
            setSelectedPlaceForCard(item);
            setIsLiveMapOpen(true);
          }}
        />
      )}

      {/* 7. Results Section Counter & Toggle */}
      {activeCategory !== 'bundle' && activeCategory !== 'myBookings' && (
        <div id="booking-results-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex items-center justify-between">
          <div className="text-xs text-amber-900/80 font-medium">
            Showing <strong className="text-[#3a1805] font-bold">{displayedResults.length}</strong> verified Pan-India results
            {activeSubcategory && <span> for <strong className="text-orange-700">{activeSubcategory}</strong></span>}
            {selectedCity !== 'All' && ` in ${selectedCity}`}
          </div>

          <button
            onClick={() => setIsLiveMapOpen(!isLiveMapOpen)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              isLiveMapOpen
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-[#fffdf5] text-[#3a1805] border border-amber-300 hover:bg-amber-100'
            }`}
          >
            {isLiveMapOpen ? <List className="w-4 h-4" /> : <Map className="w-4 h-4 text-orange-600" />}
            <span>{isLiveMapOpen ? 'Hide Live Map' : 'Show Live Map'}</span>
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mb-12">
        
        {/* VIEW 1: VEDA TRAVEL BUNDLE */}
        {activeCategory === 'bundle' ? (
          <TravelBundleBuilder
            selectedCity={selectedCity === 'All' ? 'Jaipur' : selectedCity}
            onBookBundle={handleBookBundle}
          />
        ) : activeCategory === 'myBookings' ? (
          /* VIEW 2: MY BOOKINGS DASHBOARD */
          <MyBookingsPage
            bookings={myBookings}
            onDeleteBooking={handleDeleteBooking}
          />
        ) : (
          /* VIEW 3: UNIVERSAL CATEGORY CARDS GRID */
          displayedResults.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayedResults.map((item) => (
                <UniversalCard
                  key={item.id}
                  rawItem={item}
                  onViewDetails={(selected) => setActiveBookingItem(selected)}
                  onBook={(selected) => setActiveBookingItem(selected)}
                  onSelectOnMap={(selected) => {
                    setSelectedPlaceForCard(selected);
                    setIsLiveMapOpen(true);
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-amber-200 p-12 text-center shadow-sm max-w-md mx-auto my-8 space-y-4">
              <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                <SearchX className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#3a1805]">
                No Matching Services Found in {selectedCity}
              </h3>
              <p className="text-xs text-amber-950/70 leading-relaxed">
                Try switching destination to "All of India" or clear your search query.
              </p>
              <button
                onClick={() => {
                  setSelectedCity('All');
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className="px-6 py-2.5 rounded-xl bg-orange-600 text-white text-xs font-bold shadow-md cursor-pointer"
              >
                Reset Search to All India
              </button>
            </div>
          )
        )}

      </main>

      {/* 8. "Discover India" Regional Discovery */}
      {activeCategory !== 'bundle' && activeCategory !== 'myBookings' && (
        <DiscoverIndiaRegions onSelectCity={setSelectedCity} />
      )}

      {/* Universal Multi-Step Booking & Payment Modal */}
      {activeBookingItem && (
        <UniversalBookingPaymentModal
          rawItem={activeBookingItem}
          onClose={() => setActiveBookingItem(null)}
          onBookingCompleted={handleBookingCompleted}
          onViewMyBooking={() => {
            setActiveBookingItem(null);
            setActiveCategory('myBookings');
          }}
        />
      )}

      {/* Admin Panel Dashboard */}
      {showAdminModal && (
        <AdminPanel
          dataset={dataset}
          onSaveItem={handleSaveItem}
          onDeleteItem={handleDeleteItem}
          onResetDefaults={handleResetDefaults}
          onClose={() => setShowAdminModal(false)}
        />
      )}

      {/* 9. Footer */}
      <Footer />

    </div>
  );
}

export default function App() {
  return (
    <LocationProvider>
      <MainAppContent />
    </LocationProvider>
  );
}

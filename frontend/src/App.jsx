import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import HeritageCard from './components/HeritageCard';
import HeritageGrid from './components/HeritageGrid';
import HeritageDetailsModal from './components/HeritageDetailsModal';
import InteractiveMap from './components/InteractiveMap';
import CulturalExperiences from './components/CulturalExperiences';
import WishlistSection from './components/WishlistSection';
import WhyPreservation from './components/WhyPreservation';
import StatisticsSection from './components/StatisticsSection';
import LoginPage from './components/LoginPage';
import SignUpPage from './components/SignUpPage';
import AIAssistant from './components/AIAssistant';
import ScanMonumentModal from './components/ScanMonumentModal';
import ReviewsPage from './components/ReviewsPage';
import Toast from './components/Toast';
import Footer from './components/Footer';
import VedaStandaloneProduct from './components/VedaStandaloneProduct';
import VedaVoice from './features/veda-voice/components/VedaVoice';
import MonumentScannerApp from './features/monument-scanner/App';
import BookingApp from './features/booking/App';

import { getRecentlyViewed } from './services/recentlyViewed.js';
import { HERITAGE_SITES } from './data/heritageData';
import { getTranslation } from './data/translations';
import { getCurrentUser, logoutUser } from './services/authService';
import { Compass, Sparkles, ArrowRight, Award, Flame, Castle, Mountain, Columns, Languages, Mic } from 'lucide-react';
import './styles/components.css';
import './App.css';
import RecentlyViewed from './components/recentlyViewed.jsx';
import { addRecentlyViewed } from './services/recentlyViewed.js';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedSite, setSelectedSite] = useState(null);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("all");
  const [reviewSiteId, setReviewSiteId] = useState('all');
  const [toast, setToast] = useState({ message: '', type: 'info' });
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const handleCategoryClick = (categoryKey) => {
    setSelectedCategoryFilter(categoryKey || "all");
    setActiveTab('explore');
  };

  const handleOpenReviews = (siteId = 'all') => {
    setReviewSiteId(siteId);
    setActiveTab('reviews');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Default language is English when opening the website
  const [currentLanguage, setCurrentLanguage] = useState('en');

  const tHome = getTranslation(currentLanguage, 'home');

  useEffect(() => {
    try {
      localStorage.setItem('virasat_language', currentLanguage);
    } catch (e) {
      console.error("Failed to write language to localStorage:", e);
    }
  }, [currentLanguage]);

  // Persistent LocalStorage Wishlist State
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = localStorage.getItem('virasat_wishlist');
      return saved ? JSON.parse(saved) : ['konark-sun-temple', 'hampi-monuments'];
    } catch (e) {
      return ['konark-sun-temple', 'hampi-monuments'];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('virasat_wishlist', JSON.stringify(wishlistIds));
    } catch (e) {
      console.error("Failed to write to localStorage:", e);
    }
  }, [wishlistIds]);

  // Wishlist Toggle Handler
  const handleToggleWishlist = (site) => {
    const exists = wishlistIds.includes(site.id);
    if (exists) {
      setWishlistIds(prev => prev.filter(id => id !== site.id));
      setToast({ message: `Removed ${site.name} from Wishlist`, type: 'info' });
    } else {
      setWishlistIds(prev => [...prev, site.id]);
      setToast({ message: `Added ${site.name} to Travel Wishlist!`, type: 'success' });
    }
  };

  // Share Link Handler
  const handleShare = (site) => {
    if (navigator.share) {
      navigator.share({
        title: site.name,
        text: `Discover ${site.name} on VirasatBharat - Indian Cultural Heritage Portal`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      setToast({ message: `Link copied to clipboard!`, type: 'success' });
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setActiveTab('home');
  };

  const handleSignUpSuccess = (user) => {
    setCurrentUser(user);
    setActiveTab('home');
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setToast({ message: 'Successfully logged out', type: 'info' });
  };

  const konarkSite = HERITAGE_SITES.find(s => s.id === 'konark-sun-temple') || HERITAGE_SITES[0];
  const featuredSites = HERITAGE_SITES.slice(0, 3);

  const handleSiteSelect = async (site) => {
    setSelectedSite(site);
  };

  const [recentlyViewedPlaces, setRecentlyViewedPlaces] = useState([]);

  useEffect(() => {
    const loadRecentlyViewed = async () => {
      const places = await getRecentlyViewed();
      setRecentlyViewedPlaces(places);
    };

    loadRecentlyViewed();
    window.addEventListener('recentlyViewedUpdated', loadRecentlyViewed);

    return () => {
      window.removeEventListener('recentlyViewedUpdated', loadRecentlyViewed);
    };
  }, []);

  return (
    <div className="app-layout">
      {/* Toast Feedback */}
      <Toast 
        message={toast.message} 
        type={toast.type} 
        onClose={() => setToast({ message: '', type: 'info' })} 
      />

      {/* Main Top Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        wishlistCount={wishlistIds.length} 
        currentLanguage={currentLanguage}
        setCurrentLanguage={setCurrentLanguage}
        user={currentUser}
        onLogout={handleLogout}
        onScanClick={() => setIsScanModalOpen(true)}
      />

      {/* HOME TAB VIEW */}
      {activeTab === 'home' && (
        <main>
          {/* Hero Banner Section */}
          <Hero 
            onExploreClick={() => setActiveTab('explore')}
            onMapClick={() => setActiveTab('map')}
            onScanClick={() => setIsScanModalOpen(true)}
            onLiveTranslationClick={() => { setActiveTab('live-translation'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onSelectSite={handleSiteSelect}
            currentLanguage={currentLanguage}
          />

          <RecentlyViewed
            places={recentlyViewedPlaces}
            onSelect={setSelectedSite}
            currentLanguage={currentLanguage}
          />

          {/* Featured Cultural Monuments Grid */}
          <section className="featured-section" style={{ padding: '4rem 0' }}>
            <div className="container">
              <div className="section-header">
                <div className="section-tag">
                  <Award size={15} />
                  <span>{tHome.curatedArchive || "CURATED ARCHIVE"}</span>
                </div>
                <h2 className="section-title">{tHome.featuredTitle || "Featured Cultural Monuments"}</h2>
                <p className="section-subtitle">
                  {tHome.featuredSub || "Explore famous landmarks renowned for architectural grandeur, astronomical engineering, and centuries of devotion."}
                </p>
              </div>

              <div className="heritage-grid">
                {featuredSites.map((site) => (
                  <HeritageCard
                    key={site.id}
                    site={site}
                    onSelect={handleSiteSelect}
                    onSelectSite={handleSiteSelect}
                    isWishlisted={wishlistIds.includes(site.id)}
                    onToggleWishlist={handleToggleWishlist}
                    currentLanguage={currentLanguage}
                  />
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
                <button className="btn btn-outline" onClick={() => handleCategoryClick('all')}>
                  {tHome.viewAllBtn || "View All Heritage Sites"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </section>

          {/* Explore by Category Quick Grid */}
          <section style={{ padding: '4rem 0', background: 'var(--bg-sand-medium)' }}>
            <div className="container">
              <div className="section-header">
                <div className="section-tag">
                  <Sparkles size={15} />
                  <span>{tHome.categoriesTag || "ARCHITECTURAL CATEGORIES"}</span>
                </div>
                <h2 className="section-title">{tHome.categoriesTitle || "Explore Heritage Categories"}</h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                {[
                  { title: tHome.templesTitle || "Temples & Sacred Sites", category: "Temples & Sacred Sites", icon: Flame, count: tHome.templesCount || "100+ Sites", desc: tHome.templesDesc || "Kalinga, Dravidian & Nagara shrines" },
                  { title: tHome.fortsTitle || "Forts & Royal Palaces", category: "Forts & Palaces", icon: Castle, count: tHome.fortsCount || "50+ Fortresses", desc: tHome.fortsDesc || "Medieval Rajput & Maratha strongholds" },
                  { title: tHome.cavesTitle || "Cave Architecture", category: "Cave Architecture", icon: Mountain, count: tHome.cavesCount || "30+ Cave Systems", desc: tHome.cavesDesc || "Buddhist, Hindu & Jain rock excavations" },
                  { title: tHome.classicalTitle || "Classical Monuments", category: "Classical Monuments", icon: Columns, count: tHome.classicalCount || "80+ Monuments", desc: tHome.classicalDesc || "Mughal & ancient Mauryan marvels" }
                ].map((cat, idx) => {
                  const Icon = cat.icon;
                  return (
                    <div 
                      key={idx}
                      onClick={() => handleCategoryClick(cat.category)}
                      style={{
                        background: 'white',
                        padding: '2rem 1.5rem',
                        borderRadius: '20px',
                        border: '1px solid var(--border-light)',
                        boxShadow: 'var(--shadow-sm)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px)';
                        e.currentTarget.style.borderColor = '#C85A17';
                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.borderColor = 'var(--border-light)';
                        e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                      }}
                    >
                      <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(200, 90, 23, 0.1)', color: '#C85A17', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                        <Icon size={22} />
                      </div>
                      <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-serif)', color: '#2A1E17', marginBottom: '0.35rem' }}>
                        {cat.title}
                      </h3>
                      <div style={{ fontSize: '0.82rem', color: '#B45309', fontWeight: 600, marginBottom: '0.5rem' }}>
                        {cat.count}
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#6B5E55' }}>
                        {cat.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* VEDA VOICE FEATURE CARD IN MIDDLE OF HOMEPAGE */}
          <section style={{ padding: '4.5rem 0', background: 'linear-gradient(135deg, #1A0C0B, #2A1211)', color: '#FAF6EE', borderTop: '1px solid rgba(212, 175, 55, 0.25)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
            <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.35)', padding: '6px 18px', borderRadius: '9999px', color: '#D4AF37', fontWeight: 800, fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                <Mic size={16} color="#FFD700" />
                <span>VEDA VOICE FEATURE</span>
              </div>

              <h2 style={{ fontSize: '2.6rem', fontFamily: 'var(--font-serif)', color: '#FAF6EE', marginBottom: '0.5rem' }}>
                Veda Voice <span className="text-gradient-gold">🎙️</span>
              </h2>

              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFD700', marginBottom: '1rem', letterSpacing: '0.02em' }}>
                “Speak. Translate. Connect.”
              </div>

              <p style={{ color: '#D4C7B8', fontSize: '1.08rem', lineHeight: 1.65, maxWidth: '660px', margin: '0 auto 2.25rem' }}>
                Break language barriers while exploring India. Real-time multilingual AI voice translation supporting 13 Indian languages with instant speech synthesis and two-way conversation mode.
              </p>

              <button className="btn btn-gold" onClick={() => { setActiveTab('live-translation'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ padding: '0.9rem 2.2rem', fontSize: '1rem' }}>
                <Mic size={20} />
                <span>Try Veda Voice →</span>
              </button>
            </div>
          </section>

          {/* Interactive Map Section */}
          <InteractiveMap 
            sites={HERITAGE_SITES} 
            onSelectSite={setSelectedSite} 
            currentLanguage={currentLanguage}
          />

          {/* Cultural Experiences Highlight */}
          <CulturalExperiences currentLanguage={currentLanguage} />

          {/* Why Heritage Preservation Matters */}
          <WhyPreservation currentLanguage={currentLanguage} />

          {/* Statistics Counter Section */}
          <StatisticsSection currentLanguage={currentLanguage} />

          {/* Call To Action Footer Banner */}
          <section style={{ padding: '5rem 0', background: 'linear-gradient(135deg, #4A1A17, #2A1211)', color: 'white', textBaseline: 'center', textAlign: 'center' }}>
            <div className="container" style={{ maxWidth: '700px' }}>
              <Sparkles size={36} color="#D4AF37" style={{ marginBottom: '1rem' }} />
              <h2 style={{ fontSize: '2.4rem', fontFamily: 'var(--font-serif)', marginBottom: '1rem' }}>
                {tHome.ctaTitle1 || "Join the Movement to"} <span className="text-gradient-gold">{tHome.ctaTitle2 || "Preserve Indian Culture"}</span>
              </h2>
              <p style={{ color: '#D4C7B8', fontSize: '1.05rem', marginBottom: '2rem' }}>
                {tHome.ctaSub || "Create your travel wishlist, explore architectural timelines, and help pass down the treasures of ancient Bharat to future generations."}
              </p>
              <button className="btn btn-gold" onClick={() => setActiveTab('explore')}>
                <Compass size={18} />
                {tHome.ctaBtn || "Start Exploring Now"}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* EXPLORE HERITAGE VIEW */}
      {activeTab === 'explore' && (
        <main>
          <HeritageGrid
            sites={HERITAGE_SITES}
            onSelectSite={setSelectedSite}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            initialCategory={selectedCategoryFilter}
            currentLanguage={currentLanguage}
          />
        </main>
      )}

      {/* INTERACTIVE MAP VIEW */}
      {activeTab === 'map' && (
        <main style={{ padding: '2rem 0' }}>
          <InteractiveMap 
            sites={HERITAGE_SITES} 
            onSelectSite={setSelectedSite} 
            currentLanguage={currentLanguage}
          />
        </main>
      )}

      {/* CULTURAL EXPERIENCES VIEW */}
      {activeTab === 'culture' && (
        <main>
          <CulturalExperiences currentLanguage={currentLanguage} />
        </main>
      )}

      {/* TRAVEL WISHLIST VIEW */}
      {activeTab === 'wishlist' && (
        <main>
          <WishlistSection
            sites={HERITAGE_SITES}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectSite={setSelectedSite}
            onExploreClick={() => setActiveTab('explore')}
            currentLanguage={currentLanguage}
            setToast={setToast}
          />
        </main>
      )}

      {/* REVIEWS & VISITOR EXPERIENCES VIEW */}
      {activeTab === 'reviews' && (
        <main>
          <ReviewsPage
            sites={HERITAGE_SITES}
            initialSiteId={reviewSiteId}
            currentUser={currentUser}
            setToast={setToast}
            currentLanguage={currentLanguage}
            onSelectSite={setSelectedSite}
          />
        </main>
      )}

      {/* VEDA VOICE VIEW */}
      {activeTab === 'live-translation' && (
        <main>
          <VedaVoice onBackToHome={() => { setActiveTab('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        </main>
      )}

      {/* VEDA AI & TRAVEL PLANNER VIEW */}
      {activeTab === 'veda-ai' && (
        <main>
          <VedaStandaloneProduct initialSite={selectedSite} />
        </main>
      )}

      {/* BOOKING TAB VIEW */}
      {activeTab === 'booking' && (
        <main>
          <BookingApp />
        </main>
      )}

      {/* LOGIN PAGE VIEW */}
      {activeTab === 'login' && (
        <main>
          <LoginPage 
            currentLanguage={currentLanguage}
            onLoginSuccess={handleLoginSuccess}
            setToast={setToast}
            navigateToHome={() => setActiveTab('home')}
            onNavigateToSignUp={() => setActiveTab('signup')}
          />
        </main>
      )}

      {/* SIGN UP PAGE VIEW */}
      {activeTab === 'signup' && (
        <main>
          <SignUpPage 
            currentLanguage={currentLanguage}
            onSignUpSuccess={handleSignUpSuccess}
            setToast={setToast}
            onNavigateToLogin={() => setActiveTab('login')}
          />
        </main>
      )}

      {/* Heritage Site Detail Modal */}
      {selectedSite && (
        <HeritageDetailsModal
          site={selectedSite}
          onClose={() => setSelectedSite(null)}
          isWishlisted={wishlistIds.includes(selectedSite.id)}
          onToggleWishlist={handleToggleWishlist}
          onShare={handleShare}
          onOpenReviews={handleOpenReviews}
          currentLanguage={currentLanguage}
        />
      )}

      {/* Monument AR Scanner Module (YATREE VEDA AR FIXED) */}
      {(isScanModalOpen || activeTab === 'scan-monument') && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999999, background: '#12100E', overflowY: 'auto' }}>
          <MonumentScannerApp 
            onClose={() => {
              setIsScanModalOpen(false);
              if (activeTab === 'scan-monument') setActiveTab('home');
            }} 
          />
        </div>
      )}

      {/* Global Floating AI Assistant Widget */}
      <AIAssistant 
        currentLanguage={currentLanguage}
        setToast={setToast}
        onNavigate={setActiveTab}
        selectedSite={selectedSite}
      />

      {/* Main Footer */}
      <Footer onNavigate={setActiveTab} currentLanguage={currentLanguage} />
    </div>
  );
}

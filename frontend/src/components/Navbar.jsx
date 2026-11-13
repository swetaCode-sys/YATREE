import React, { useState, useRef, useEffect } from 'react';
import { Compass, Bookmark, MapPin, Sparkles, Menu, X, Landmark, User, LogOut, MessageSquare, Languages, Mic, Calendar } from 'lucide-react';
import { LANGUAGES, translations } from '../data/translations';

export default function Navbar({ activeTab, setActiveTab, wishlistCount, currentLanguage = 'en', setCurrentLanguage, user, onLogout, onScanClick }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const menuRef = useRef(null);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleWindowScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 20) {
        setNavVisible(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 80) {
        if (!menuOpen) {
          setNavVisible(false);
        }
      } else if (currentScrollY < lastScrollY) {
        setNavVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, [menuOpen]);

  // Click outside & Escape key listener to close hamburger menu smoothly
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const currentLangObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];
  const t = translations[currentLanguage]?.nav || translations.en.nav;

  const navItems = [
    { id: 'home', label: t.home, icon: Landmark },
    { id: 'explore', label: t.explore, icon: Compass },
    { id: 'scan-monument', label: "Monument Scanner", icon: Sparkles },
    { id: 'booking', label: "Yatree Stays & Concierge", icon: Calendar },
    { id: 'live-translation', label: "Veda Voice", icon: Mic },
    { id: 'veda-ai', label: "VEDA AI & Planner", icon: Sparkles },
    { id: 'map', label: t.map, icon: MapPin },
    { id: 'culture', label: t.culture, icon: Sparkles },
    { id: 'reviews', label: t.reviews || "Reviews", icon: MessageSquare },
    { id: 'wishlist', label: t.wishlist, icon: Bookmark, badge: wishlistCount }
  ];

  const handleNavClick = (id) => {
    if (id === 'scan-monument') {
      if (onScanClick) onScanClick();
      setMenuOpen(false);
      return;
    }
    setActiveTab(id);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className={`navbar ${!navVisible ? 'navbar-hidden' : ''}`}>
      <div className="container navbar-container">
        {/* Left Side: Hamburger Menu Button & YATREE Brand Logo */}
        <div className="nav-left-group" ref={menuRef} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
          {/* Hamburger Menu Toggle Button */}
          <button
            className="hamburger-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Main Navigation Menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* YATREE Logo Branding */}
          <div className="nav-brand" onClick={() => handleNavClick('home')} style={{ cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="nav-logo-icon">
              <Landmark size={24} />
            </div>
            <div>
              <div className="nav-title">Yatree</div>
              <div className="nav-subtitle">{t.subTitle}</div>
            </div>
          </div>

          {/* Hamburger Dropdown Navigation Menu */}
          {menuOpen && (
            <div className="hamburger-dropdown-menu">
              <div className="hamburger-menu-header">
                <span className="hamburger-menu-title">{t.explore || "Navigation"}</span>
              </div>
              <ul className="hamburger-nav-list">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        className={`hamburger-nav-link ${isActive ? 'active' : ''}`}
                        onClick={() => handleNavClick(item.id)}
                      >
                        <Icon size={18} className="hamburger-link-icon" />
                        <span className="hamburger-link-text">{item.label}</span>
                        {item.badge > 0 && (
                          <span className="wishlist-badge hamburger-badge">{item.badge}</span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Right Side: Auth Options (Login/Signup/User) & Language Selector */}
        <div className="nav-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexShrink: 0 }}>
          {/* User Auth Action Button */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#F8FAFC', padding: '0.25rem 0.65rem', borderRadius: '9999px', border: '1px solid #E2E8F0' }}>
              <User size={15} color="#D97706" />
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#1E293B', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name}
              </span>
              <button
                onClick={onLogout}
                title="Log Out"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', display: 'flex', alignItems: 'center', padding: '0.1rem', marginLeft: '0.2rem' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              className={`btn ${activeTab === 'login' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => handleNavClick('login')}
              style={{
                padding: '0.32rem 0.85rem',
                fontSize: '0.82rem',
                fontWeight: 700,
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <User size={15} />
              {t.login || "Log In"}
            </button>
          )}

          {/* Compact Language Selector */}
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.35rem', 
              background: 'linear-gradient(135deg, #FFD700, #F59E0B)', 
              padding: '0.25rem 0.6rem', 
              borderRadius: '9999px', 
              border: '1px solid #D4AF37',
              boxShadow: '0 2px 8px rgba(255, 215, 0, 0.3)'
            }}
          >
            <div
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: '#000000',
                color: '#FFD700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.72rem',
                letterSpacing: '0.02em',
                lineHeight: 1,
                userSelect: 'none',
                flexShrink: 0
              }}
              title={`Selected Language: ${currentLangObj.name}`}
            >
              {currentLangObj.symbol}
            </div>

            <select
              value={currentLanguage}
              onChange={(e) => setCurrentLanguage && setCurrentLanguage(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#000000',
                fontWeight: 800,
                fontSize: '0.82rem',
                cursor: 'pointer',
                outline: 'none',
                paddingRight: '0.1rem'
              }}
              aria-label="Select Language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} style={{ background: '#FFFFFF', color: '#000000', fontWeight: 600 }}>
                  {lang.symbol} - {lang.native} ({lang.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}


import React, { useState } from 'react';
import { supabase } from '../supabase';
import { Landmark, Heart, Send, ShieldCheck } from 'lucide-react';
import { getTranslation } from '../data/translations';

export default function Footer({ onNavigate, currentLanguage = 'en' }) {
const [email, setEmail] = useState('');
const [subscribing, setSubscribing] = useState(false);
const [message, setMessage] = useState('');

const handleSubscribe = async (e) => {
  e.preventDefault();

  if (!email.trim()) {
    setMessage('Please enter your email address.');
    return;
  }

  setSubscribing(true);
  setMessage('');

  const { error } = await supabase
    .from('newsletter_subscribers')
    .insert([{ email: email.trim().toLowerCase() }]);

  if (error) {
    if (error.code === '23505') {
      setMessage('You are already subscribed! ');
    } else {
      console.error('Subscription error FULL:', JSON.stringify(error, null, 2));
      setMessage('Something went wrong. Please try again.');
    }
  } else {
    setMessage('Successfully subscribed! Welcome to YATREE ');
    setEmail('');
  }

  setSubscribing(false);
};
  const t = getTranslation(currentLanguage, 'footer');

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Info */}
          <div className="footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="nav-logo-icon">
                <Landmark size={24} />
              </div>
              <div className="nav-title" style={{ color: '#FAF6EE' }}>
                YATREE
              </div>
            </div>
            <p style={{ color: '#D4C7B8', fontSize: '0.92rem', lineHeight: 1.6, maxWidth: '360px' }}>
              {t.brandSub || "A modern digital platform dedicated to discovering, preserving, and promoting India’s ancient architectural heritage, living traditions, and sacred historical sites."}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600 }}>
              <ShieldCheck size={16} />
              {t.badge || "Dedicated to Digital Preservation & Conservation"}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-serif)', color: '#FAF6EE', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
              {t.navTitle || "Navigation"}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <li>
                <a onClick={() => onNavigate('home')} style={{ color: '#D4C7B8', textDecoration: 'none', cursor: 'pointer' }}>
                  {t.navHome || "Home Page"}
                </a>
              </li>
              <li>
                <a onClick={() => onNavigate('explore')} style={{ color: '#D4C7B8', textDecoration: 'none', cursor: 'pointer' }}>
                  {t.navExplore || "Explore Heritage Sites"}
                </a>
              </li>
              <li>
                <a onClick={() => onNavigate('map')} style={{ color: '#D4C7B8', textDecoration: 'none', cursor: 'pointer' }}>
                  {t.navMap || "Interactive India Map"}
                </a>
              </li>
              <li>
                <a onClick={() => onNavigate('culture')} style={{ color: '#D4C7B8', textDecoration: 'none', cursor: 'pointer' }}>
                  {t.navCulture || "Cultural Experiences"}
                </a>
              </li>
              <li>
                <a onClick={() => onNavigate('wishlist')} style={{ color: '#D4C7B8', textDecoration: 'none', cursor: 'pointer' }}>
                  {t.navWishlist || "Travel Wishlist"}
                </a>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-serif)', color: '#FAF6EE', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
              {t.erasTitle || "Heritage Eras"}
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: '#D4C7B8' }}>
              <li>{t.era1 || "Kalinga Architecture"}</li>
              <li>{t.era2 || "Chola Dynasty Era"}</li>
              <li>{t.era3 || "Vijayanagara Monuments"}</li>
              <li>{t.era4 || "Mughal Architecture"}</li>
              <li>{t.era5 || "Ancient Rock-cut Caves"}</li>
            </ul>
          </div>
          

          {/* Heritage Newsletter / Pledge */}
          <div>
            <h4 style={{ fontFamily: 'var(--font-serif)', color: '#FAF6EE', marginBottom: '1.25rem', fontSize: '1.1rem' }}>
              {t.updatesTitle || "Heritage Updates"}
            </h4>
            <p style={{ color: '#D4C7B8', fontSize: '0.88rem', marginBottom: '1rem' }}>
              {t.updatesDesc || "Subscribe for new 3D preservation scans, cultural festival dates, and travel guides."}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <form
  onSubmit={handleSubscribe}
  style={{ display: 'flex', gap: '0.5rem' }}
>
  <input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder={t.emailPlaceholder || "Enter your email..."}
    disabled={subscribing}
    style={{
      flexGrow: 1,
      padding: '0.65rem 1rem',
      borderRadius: '999px',
      border: '1px solid rgba(212, 175, 55, 0.3)',
      background: 'rgba(43, 21, 19, 0.8)',
      color: 'white',
      fontFamily: 'var(--font-sans)',
      fontSize: '0.88rem',
      outline: 'none'
    }}
  />

  <button
    type="submit"
    className="btn btn-gold btn-icon"
    title="Subscribe"
    disabled={subscribing}
  >
    <Send size={16} />
  </button>
</form>

{message && (
  <p
    style={{
      marginTop: '0.7rem',
      fontSize: '0.8rem',
      color: message.includes('Successfully')
        ? '#D4AF37'
        : '#DCB7B8'
    }}
  >
    {message}
  </p>
)}
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div>
            {t.copyright || "© 2026 YATREE. Built for Cultural Heritage Hackathon."}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            {t.madeWith || "Made with ❤️ for Indian Heritage"}
          </div>
        </div>
      </div>
    </footer>
  );
}

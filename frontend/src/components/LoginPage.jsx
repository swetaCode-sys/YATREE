import React, { useState } from 'react';
import { Landmark, Mail, Phone, Lock, Eye, EyeOff, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { loginUser } from '../services/authService';

export default function LoginPage({ currentLanguage = 'en', onLoginSuccess, setToast, navigateToHome, onNavigateToSignUp }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const t = getTranslation(currentLanguage, 'login');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const result = await loginUser({ identifier, password });
      
      if (!result.success) {
  console.error('Login failed:', result.error);

  setErrorMessage(
    result.error || t[result.errorKey] || 'Login failed. Please try again.'
  );

  setLoading(false);
  return;

      }

      // Success
      setLoading(false);
      if (setToast) {
        setToast({ 
          message: `${t.loginSuccessToast || "Welcome back!"} (${result.user.name})`, 
          type: 'success' 
        });
      }
      
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      } else if (navigateToHome) {
        navigateToHome();
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(t.errInvalidIdentifier || "Authentication failed. Please try again.");
    }
  };

  const handleDemoClick = (type) => {
    if (type === 'signup' && onNavigateToSignUp) {
      onNavigateToSignUp();
      return;
    }

    if (setToast) {
      if (type === 'forgot') {
        setToast({ message: t.forgotPasswordToast || "Password reset feature is for UI demo only.", type: 'info' });
      }
    }
  };

  return (
    <section className="login-section" style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
      <div style={{ maxWidth: '440px', width: '100%' }}>
        
        {/* Login Card Box */}
        <div className="card glass-card" style={{ padding: '2.25rem', borderRadius: '1.25rem', border: '1px solid rgba(212, 175, 55, 0.3)', boxShadow: '0 12px 36px rgba(0,0,0,0.15)', background: 'var(--color-surface, #ffffff)' }}>
          
          {/* Header Branding */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #FF6B35, #D4AF37)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#ffffff', boxShadow: '0 4px 14px rgba(255, 107, 53, 0.3)' }}>
              <Landmark size={28} />
            </div>
            
            <div className="tag" style={{ justifyContent: 'center', marginBottom: '0.4rem' }}>
              {t.tag || "USER AUTHENTICATION"}
            </div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-heading, #1A1A1A)', marginBottom: '0.5rem', fontFamily: 'var(--font-serif, Georgia, serif)' }}>
              {t.title || "Welcome Back"}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted, #666666)', lineHeight: 1.5 }}>
              {t.subtitle || "Log in to access your saved wishlist and travel preferences."}
            </p>
          </div>

          {/* Validation Error Alert Box */}
          {errorMessage && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '0.85rem 1rem', borderRadius: '0.75rem', marginBottom: '1.5rem', fontSize: '0.88rem', lineHeight: 1.4 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit}>
            {/* Input 1: Email or Mobile Number */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-heading, #222222)', marginBottom: '0.45rem' }}>
                {t.identifierLabel || "Email ID or Mobile Number"}
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#888888', display: 'flex', alignItems: 'center' }}>
                  {/^\d+$/.test(identifier.trim()) ? <Phone size={18} /> : <Mail size={18} />}
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder={t.identifierPlaceholder || "e.g. name@example.com or 9876543210"}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem 0.75rem 2.6rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    background: 'var(--color-bg-subtle, #F8FAFC)',
                    fontSize: '0.92rem',
                    color: 'var(--color-text, #1E293B)',
                    outline: 'none',
                    transition: 'all 0.2s ease'
                  }}
                />
              </div>
            </div>

            {/* Input 2: Password */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-heading, #222222)' }}>
                  {t.passwordLabel || "Password"}
                </label>
                <button
                  type="button"
                  onClick={() => handleDemoClick('forgot')}
                  style={{ background: 'none', border: 'none', color: '#D97706', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                >
                  {t.forgotPassword || "Forgot Password?"}
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#888888', display: 'flex', alignItems: 'center' }}>
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder={t.passwordPlaceholder || "Enter your password"}
                  style={{
                    width: '100%',
                    padding: '0.75rem 2.6rem 0.75rem 2.6rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    background: 'var(--color-bg-subtle, #F8FAFC)',
                    fontSize: '0.92rem',
                    color: 'var(--color-text, #1E293B)',
                    outline: 'none',
                    transition: 'all 0.2s ease'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#64748B',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0.2rem'
                  }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Login Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                borderRadius: '0.65rem',
                fontWeight: 700,
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '0.5rem',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.8 : 1
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {t.loggingIn || "Authenticating..."}
                </>
              ) : (
                <>
                  {t.loginBtn || "Log In to Portal"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '1.75rem 0', color: '#94A3B8', fontSize: '0.8rem' }}>
            <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
            <span style={{ padding: '0 0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>VirasatBharat Auth</span>
            <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
          </div>

          {/* Sign Up Link */}
          <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--color-text-muted, #64748B)' }}>
            {t.noAccount || "Don't have an account?"}{' '}
            <button
              type="button"
              onClick={() => handleDemoClick('signup')}
              style={{ background: 'none', border: 'none', color: '#D97706', fontWeight: 700, cursor: 'pointer', padding: 0 }}
            >
              {t.signUp || "Sign Up Now"}
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

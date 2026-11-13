import React, { useState } from 'react';
import { Landmark, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight, Loader2, CheckCircle2, UserPlus } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { registerUser } from '../services/authService';

export default function SignUpPage({ currentLanguage = 'en', onSignUpSuccess, setToast, onNavigateToLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const t = getTranslation(currentLanguage, 'signup');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const result = await registerUser({ email, password, confirmPassword });

      if (!result.success) {
        setErrorMessage(t[result.errorKey] || t.errInvalidEmail);
        setLoading(false);
        return;
      }

      setLoading(false);
      if (setToast) {
        setToast({
          message: `${t.signUpSuccessToast || "Account created successfully! Welcome to VirasatBharat."} (${result.user.name})`,
          type: 'success'
        });
      }

      if (onSignUpSuccess) {
        onSignUpSuccess(result.user);
      } else if (onNavigateToLogin) {
        onNavigateToLogin();
      }
    } catch (err) {
      setLoading(false);
      setErrorMessage(t.errInvalidEmail || "Registration failed. Please try again.");
    }
  };

  return (
    <section className="login-section" style={{ minHeight: 'calc(100vh - 120px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem' }}>
      <div style={{ maxWidth: '440px', width: '100%' }}>
        
        {/* Sign Up Card Box */}
        <div className="card glass-card" style={{ padding: '2.25rem', borderRadius: '1.25rem', border: '1px solid rgba(212, 175, 55, 0.3)', boxShadow: '0 12px 36px rgba(0,0,0,0.15)', background: 'var(--color-surface, #ffffff)' }}>
          
          {/* Header Branding */}
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, #D4AF37, #FF6B35)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#ffffff', boxShadow: '0 4px 14px rgba(212, 175, 55, 0.3)' }}>
              <UserPlus size={28} />
            </div>
            
            <div className="tag" style={{ justifyContent: 'center', marginBottom: '0.4rem' }}>
              {t.tag || "CREATE ACCOUNT"}
            </div>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-heading, #1A1A1A)', marginBottom: '0.5rem', fontFamily: 'var(--font-serif, Georgia, serif)' }}>
              {t.title || "Join VirasatBharat"}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--color-text-muted, #666666)', lineHeight: 1.5 }}>
              {t.subtitle || "Create your profile to save wishlists, plan custom trips, and explore heritage."}
            </p>
          </div>

          {/* Validation Error Alert Box */}
          {errorMessage && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#991B1B', padding: '0.85rem 1rem', borderRadius: '0.75rem', marginBottom: '1.5rem', fontSize: '0.88rem', lineHeight: 1.4 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>{errorMessage}</div>
            </div>
          )}

          {/* Sign Up Form */}
          <form onSubmit={handleSubmit}>
            {/* Input 1: Email Address */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-heading, #222222)', marginBottom: '0.45rem' }}>
                {t.emailLabel || "Email Address"}
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#888888', display: 'flex', alignItems: 'center' }}>
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder={t.emailPlaceholder || "e.g. traveler@example.com"}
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
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-heading, #222222)', marginBottom: '0.45rem' }}>
                {t.passwordLabel || "Password"}
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#888888', display: 'flex', alignItems: 'center' }}>
                  <Lock size={18} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder={t.passwordPlaceholder || "Create a password (min 6 characters)"}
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

            {/* Input 3: Confirm Password */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-heading, #222222)', marginBottom: '0.45rem' }}>
                {t.confirmPasswordLabel || "Confirm Password"}
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#888888', display: 'flex', alignItems: 'center' }}>
                  <CheckCircle2 size={18} />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); if (errorMessage) setErrorMessage(''); }}
                  placeholder={t.confirmPasswordPlaceholder || "Re-enter your password"}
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
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Sign Up Submit Button */}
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
                  {t.signingUp || "Creating Account..."}
                </>
              ) : (
                <>
                  {t.signUpBtn || "Sign Up for Portal"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '1.75rem 0', color: '#94A3B8', fontSize: '0.8rem' }}>
            <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
            <span style={{ padding: '0 0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>VirasatBharat Account</span>
            <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
          </div>

          {/* Log In Link */}
          <div style={{ textAlign: 'center', fontSize: '0.88rem', color: 'var(--color-text-muted, #64748B)' }}>
            {t.alreadyAccount || "Already have an account?"}{' '}
            <button
              type="button"
              onClick={onNavigateToLogin}
              style={{ background: 'none', border: 'none', color: '#D97706', fontWeight: 700, cursor: 'pointer', padding: 0 }}
            >
              {t.logInNow || "Log In"}
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}

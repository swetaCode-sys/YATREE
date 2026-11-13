import React, { useRef, useEffect } from 'react';
import { Mic, Square, Loader2, Volume2, AlertCircle } from 'lucide-react';

export const MicrophoneButton = ({
  state,
  onStart,
  onStop,
  disabled = false,
  size = 'lg',
  className = '',
  sourceLangName,
  targetLangName,
  sourceLangFlag,
  targetLangFlag,
}) => {
  const isHoldingRef = useRef(false);
  const holdTimerRef = useRef(null);
  const touchHandledRef = useRef(false);

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (disabled || state === 'transcribing' || state === 'translating' || state === 'speaking') return;

    if (e.type === 'touchstart') {
      touchHandledRef.current = true;
    } else if (e.type === 'mousedown' && touchHandledRef.current) {
      touchHandledRef.current = false;
      return;
    }

    if (state === 'idle' || state === 'error') {
      isHoldingRef.current = false;
      holdTimerRef.current = setTimeout(() => {
        isHoldingRef.current = true;
      }, 250);

      onStart();
    } else if (state === 'listening') {
      onStop();
    }
  };

  const handlePointerUp = () => {
    if (disabled) return;

    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    if (isHoldingRef.current && state === 'listening') {
      isHoldingRef.current = false;
      onStop();
    }
  };

  const isBusy = state === 'transcribing' || state === 'translating';

  // Dynamic styling based on mic state
  let buttonBg = 'linear-gradient(135deg, #0d9488, #059669)';
  let borderColor = '#2dd4bf';
  let boxShadow = '0 8px 28px rgba(13, 148, 136, 0.4)';

  if (state === 'listening') {
    buttonBg = 'linear-gradient(135deg, #ef4444, #b91c1c)';
    borderColor = '#f87171';
    boxShadow = '0 0 0 12px rgba(239, 68, 68, 0.25), 0 8px 28px rgba(239, 68, 68, 0.5)';
  } else if (isBusy) {
    buttonBg = '#1e293b';
    borderColor = '#475569';
    boxShadow = '0 4px 14px rgba(0,0,0,0.3)';
  } else if (state === 'speaking') {
    buttonBg = 'linear-gradient(135deg, #10b981, #047857)';
    borderColor = '#34d399';
    boxShadow = '0 8px 28px rgba(16, 185, 129, 0.4)';
  } else if (state === 'error') {
    buttonBg = 'linear-gradient(135deg, #d97706, #b45309)';
    borderColor = '#fbbf24';
    boxShadow = '0 8px 28px rgba(217, 119, 6, 0.4)';
  }

  const dim = size === 'sm' ? '70px' : size === 'md' ? '85px' : '110px';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', userSelect: 'none' }}>
      <button
        type="button"
        onMouseDown={handlePointerDown}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchEnd={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            if (state === 'idle' || state === 'error') onStart();
            else if (state === 'listening') onStop();
          }
        }}
        disabled={disabled || isBusy || state === 'speaking'}
        aria-label={
          state === 'listening'
            ? 'Stop recording and translate'
            : isBusy
            ? 'Processing voice translation'
            : 'Start microphone recording'
        }
        style={{
          width: dim,
          height: dim,
          borderRadius: '50%',
          background: buttonBg,
          border: `3px solid ${borderColor}`,
          color: '#FAF6EE',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: isBusy ? 'not-allowed' : 'pointer',
          boxShadow: boxShadow,
          transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          outline: 'none',
          padding: 0,
          margin: '0 auto',
        }}
      >
        {state === 'listening' ? (
          <>
            <Square size={34} style={{ fill: '#FFFFFF', color: '#FFFFFF' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Tap / Release
            </span>
          </>
        ) : isBusy ? (
          <>
            <Loader2 size={34} style={{ animation: 'spin 1s linear infinite', color: '#2dd4bf' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Processing
            </span>
          </>
        ) : state === 'speaking' ? (
          <>
            <Volume2 size={34} style={{ color: '#FFFFFF' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Speaking
            </span>
          </>
        ) : state === 'error' ? (
          <>
            <AlertCircle size={34} style={{ color: '#FFFFFF' }} />
            <span style={{ fontSize: '0.65rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Retry
            </span>
          </>
        ) : (
          <>
            <Mic size={38} style={{ color: '#FFFFFF' }} />
            <span style={{ fontSize: '0.68rem', fontWeight: 800, marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Hold / Tap
            </span>
          </>
        )}
      </button>

      {sourceLangName && targetLangName && (
        <p style={{ fontSize: '0.82rem', color: '#D4C7B8', textAlign: 'center', maxWidth: '420px', lineHeight: 1.5, margin: 0 }}>
          {state === 'listening' ? (
            <span style={{ color: '#f87171', fontWeight: 700 }}>
              Listening in {sourceLangFlag} {sourceLangName}... Tap or release to translate.
            </span>
          ) : isBusy ? (
            <span style={{ color: '#2dd4bf', fontWeight: 700 }}>
              Translating speech to {targetLangFlag} {targetLangName}...
            </span>
          ) : state === 'speaking' ? (
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              Playing translated audio in {targetLangFlag} {targetLangName}...
            </span>
          ) : (
            <span>
              Press & hold (or tap) to speak in <strong style={{ color: '#2dd4bf' }}>{sourceLangFlag} {sourceLangName}</strong> → Translate to <strong style={{ color: '#34d399' }}>{targetLangFlag} {targetLangName}</strong>.
            </span>
          )}
        </p>
      )}
    </div>
  );
};

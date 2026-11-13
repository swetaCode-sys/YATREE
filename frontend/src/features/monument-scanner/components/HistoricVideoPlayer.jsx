import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, Pause, Maximize, Volume2, VolumeX, Film, RotateCcw } from 'lucide-react';
import { ApiClient } from '../services/apiClient';

/**
 * Resolves video asset locally based on monument metadata & slug mappings
 */
function resolveLocalVideo(monument, lang = 'en') {
  if (!monument) return null;

  const language = (lang || 'en').toLowerCase().split('-')[0];

  // 1. Direct metadata check on monument object
  if (monument.videos && typeof monument.videos === 'object') {
    const directUrl = monument.videos[language] || monument.videos.en || Object.values(monument.videos)[0];
    if (typeof directUrl === 'string' && directUrl) {
      return {
        available: true,
        url: directUrl,
        title: `${monument.name} - Historical Reconstruction (${language.toUpperCase()})`
      };
    }
  }

  // 2. Slug Normalization Map
  const idStr = `${monument.id || ''} ${monument.name || ''}`.toLowerCase().trim();
  let slug = null;

  if (idStr.includes('konark')) slug = 'konark';
  else if (idStr.includes('taj')) slug = 'tajmahal';
  else if (idStr.includes('hampi')) slug = 'hampi';
  else if (idStr.includes('jagannath')) slug = 'jagannath';
  else if (idStr.includes('hawa')) slug = 'hawamahal';
  else if (idStr.includes('brihadisvara')) slug = 'brihadisvara';
  else if (idStr.includes('ajanta')) slug = 'ajanta';
  else if (idStr.includes('ellora')) slug = 'ellora';
  else if (idStr.includes('khajuraho')) slug = 'khajuraho';
  else if (idStr.includes('sanchi')) slug = 'sanchi';

  const knownAssets = {
    konark: {
      en: '/assets/videos/konark/en.mp4',
      hi: '/assets/videos/konark/hi.mp4',
      od: '/assets/videos/konark/od.mp4'
    },
    tajmahal: {
      en: '/assets/videos/tajmahal/en.mp4',
      hi: '/assets/videos/tajmahal/hi.mp4',
      od: '/assets/videos/tajmahal/od.mp4'
    },
    'taj-mahal': {
      en: '/assets/videos/tajmahal/en.mp4',
      hi: '/assets/videos/tajmahal/hi.mp4',
      od: '/assets/videos/tajmahal/od.mp4'
    }
  };

  if (slug && knownAssets[slug]) {
    const videoUrl = knownAssets[slug][language] || knownAssets[slug].en || knownAssets[slug].hi;
    if (videoUrl) {
      return {
        available: true,
        url: videoUrl,
        slug,
        title: `${monument.name} - Historical Reconstruction (${language.toUpperCase()})`
      };
    }
  }

  return null;
}

export default function HistoricVideoPlayer({ monument, onClose }) {
  const [currentLang, setCurrentLang] = useState('en');
  const [videoError, setVideoError] = useState(null);
  const [videoAsset, setVideoAsset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const fetchVideo = async () => {
      setIsLoading(true);
      setVideoError(null);
      setIsPlaying(false);

      // 1. Try local resolution first
      const localResolved = resolveLocalVideo(monument, currentLang);
      
      let finalAsset = localResolved;

      // 2. Try remote API resolution
      try {
        const res = await ApiClient.getVideoAsset(monument.id || monument.name, currentLang);
        if (res && res.success && res.video && res.video.available && res.video.url) {
          finalAsset = res.video;
        }
      } catch (err) {
        console.warn("[HISTORIC VIDEO] API endpoint lookup fallback:", err?.message || err);
      }

      if (isMounted) {
        if (finalAsset && finalAsset.available && finalAsset.url) {
          setVideoAsset(finalAsset);
          console.log('[HISTORICAL VIDEO]', {
            Monument: monument.name,
            Slug: finalAsset.slug || monument.id,
            ResolvedUrl: finalAsset.url,
            Language: currentLang,
            Status: 'loaded'
          });
        } else {
          setVideoAsset(null);
          console.warn('[HISTORICAL VIDEO] Video asset not available for:', monument.name);
        }
        setIsLoading(false);
      }
    };

    fetchVideo();

    return () => {
      isMounted = false;
    };
  }, [monument, currentLang]);

  // Autoplay handler
  useEffect(() => {
    if (!isLoading && videoAsset?.url && videoRef.current) {
      const v = videoRef.current;
      v.play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          v.muted = true;
          setIsMuted(true);
          v.play()
            .then(() => setIsPlaying(true))
            .catch((e) => console.log('[VIDEO] User click required to play audio:', e));
        });
    }
  }, [isLoading, videoAsset]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    const v = videoRef.current;
    if (v.paused) {
      v.play()
        .then(() => setIsPlaying(true))
        .catch((e) => console.error('[VIDEO] Play error:', e));
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    } else if (videoRef.current.webkitRequestFullscreen) {
      videoRef.current.webkitRequestFullscreen();
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const duration = videoRef.current.duration || 1;
    setProgress((current / duration) * 100);
  };

  const handleSeek = (e) => {
    if (!videoRef.current) return;
    const seekTime = (e.target.value / 100) * videoRef.current.duration;
    videoRef.current.currentTime = seekTime;
    setProgress(e.target.value);
  };

  const handleRetry = () => {
    setVideoError(null);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
    } else {
      const localResolved = resolveLocalVideo(monument, currentLang);
      setVideoAsset(localResolved);
      setIsLoading(false);
    }
  };

  return (
    <div className="ar-experience-screen" style={{ background: '#0D0B0A', display: 'flex', flexDirection: 'column' }}>
      {/* Header Bar */}
      <header className="ar-header" style={{ position: 'absolute', top: 16, left: 16, right: 16, zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn-icon" onClick={onClose} title="Back" style={{ minWidth: 44, minHeight: 44, cursor: 'pointer' }}>
          <ArrowLeft size={20} />
        </button>

        <div className="ar-brand-badge">
          <span className="brand-logo-text">YATREE RECONSTRUCTION</span>
          <span className="brand-sub">{monument.name.toUpperCase()}</span>
        </div>

        <div style={{ width: 44 }} />
      </header>

      {/* Language Selector Toolbar */}
      <div
        style={{
          position: 'absolute',
          top: 76,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 30,
          display: 'flex',
          gap: '8px',
          background: 'rgba(18, 16, 14, 0.88)',
          backdropFilter: 'blur(12px)',
          padding: '6px 14px',
          borderRadius: '24px',
          border: '1px solid rgba(212, 175, 55, 0.35)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.5)'
        }}
      >
        <span style={{ fontSize: '0.72rem', color: 'var(--color-gold)', fontWeight: 700, alignSelf: 'center', marginRight: '4px' }}>
          LANGUAGE:
        </span>
        <button
          className={`toolbar-btn ${currentLang === 'en' ? 'active' : ''}`}
          onClick={() => setCurrentLang('en')}
          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '12px', background: currentLang === 'en' ? 'var(--color-gold)' : 'transparent', color: currentLang === 'en' ? '#000' : '#FFF', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          English
        </button>
        <button
          className={`toolbar-btn ${currentLang === 'hi' ? 'active' : ''}`}
          onClick={() => setCurrentLang('hi')}
          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '12px', background: currentLang === 'hi' ? 'var(--color-gold)' : 'transparent', color: currentLang === 'hi' ? '#000' : '#FFF', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          हिन्दी
        </button>
        <button
          className={`toolbar-btn ${currentLang === 'od' ? 'active' : ''}`}
          onClick={() => setCurrentLang('od')}
          style={{ padding: '4px 10px', fontSize: '0.75rem', borderRadius: '12px', background: currentLang === 'od' ? 'var(--color-gold)' : 'transparent', color: currentLang === 'od' ? '#000' : '#FFF', border: 'none', cursor: 'pointer', fontWeight: 600 }}
        >
          ଓଡ଼ିଆ
        </button>
      </div>

      {/* Video Content Viewport */}
      <div
        style={{
          width: '100%',
          flex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '110px 16px 20px 16px',
          boxSizing: 'border-box'
        }}
      >
        {isLoading ? (
          <div className="loader-box" style={{ textAlign: 'center', color: 'var(--color-gold-bright)' }}>
            <div className="animate-spin" style={{ width: 36, height: 36, border: '3px solid var(--color-gold)', borderTopColor: 'transparent', borderRadius: '50%', margin: '0 auto 12px auto' }} />
            <p className="loader-status" style={{ fontSize: '0.9rem' }}>Loading historical reconstruction video...</p>
          </div>
        ) : videoAsset && videoAsset.available && videoAsset.url ? (
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '900px',
              maxHeight: 'calc(100dvh - 150px)',
              aspectRatio: '16/9',
              borderRadius: '20px',
              overflow: 'hidden',
              background: '#000',
              border: '1px solid rgba(212, 175, 55, 0.4)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.85)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <video
              ref={videoRef}
              src={videoAsset.url}
              autoPlay
              playsInline
              preload="metadata"
              style={{ width: '100%', height: '100%', objectFit: 'contain', cursor: 'pointer' }}
              onTimeUpdate={handleTimeUpdate}
              onEnded={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onClick={togglePlay}
              onLoadedMetadata={() => console.log('[HISTORICAL VIDEO] Metadata loaded for:', videoAsset.url)}
              onCanPlay={() => console.log('[HISTORICAL VIDEO] Can play video stream')}
              onError={(e) => {
                console.error('[HISTORICAL VIDEO] Playback error:', e);
                setVideoError('Unable to load the historical reconstruction video.');
              }}
            />

            {/* Central Overlay Play Button when Paused */}
            {!isPlaying && !videoError && (
              <div
                onClick={togglePlay}
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  cursor: 'pointer',
                  zIndex: 20
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-terracotta) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 30px rgba(212, 175, 55, 0.7)',
                    border: '3px solid #FFF',
                    paddingLeft: '4px'
                  }}
                >
                  <Play size={36} color="#000" fill="#000" />
                </div>
              </div>
            )}

            {/* Video Controls Bar */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, transparent 100%)',
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 25
              }}
            >
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={handleSeek}
                style={{ width: '100%', accentColor: 'var(--color-gold)', cursor: 'pointer', height: '4px' }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <button className="btn-icon" onClick={togglePlay} style={{ width: 38, height: 38, minWidth: 38, minHeight: 38 }}>
                    {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                  </button>
                  <button className="btn-icon" onClick={toggleMute} style={{ width: 38, height: 38, minWidth: 38, minHeight: 38 }}>
                    {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                  <span style={{ fontSize: '0.85rem', color: '#FFF', fontWeight: 600 }}>
                    {videoAsset.title}
                  </span>
                </div>

                <button className="btn-icon" onClick={toggleFullscreen} style={{ width: 38, height: 38, minWidth: 38, minHeight: 38 }}>
                  <Maximize size={18} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Error or Asset Not Found Card */
          <div className="error-card" style={{ maxWidth: '440px', padding: '24px', textAlign: 'center', background: 'var(--color-card-dark)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '20px' }}>
            <div className="error-icon-wrapper" style={{ margin: '0 auto 12px auto', width: 56, height: 56, borderRadius: '50%', background: 'rgba(212, 175, 55, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gold)' }}>
              <Film size={32} />
            </div>

            <h3 className="error-title" style={{ fontSize: '1.2rem', marginBottom: 8, color: '#FFF' }}>Historical Reconstruction Video</h3>

            <p className="error-description" style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)', marginBottom: 20, lineHeight: 1.5 }}>
              {videoError ? 'Unable to load the historical reconstruction video.' : `Localized historical reconstruction video is not available yet for ${monument.name}.`}
            </p>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              {videoError && (
                <button 
                  className="btn-secondary" 
                  onClick={handleRetry}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.1)', color: '#FFF', border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer' }}
                >
                  <RotateCcw size={16} /> Try Again
                </button>
              )}
              <button 
                className="btn-primary" 
                onClick={onClose}
                style={{ padding: '8px 20px', borderRadius: '12px', background: 'var(--color-gold)', color: '#000', border: 'none', fontWeight: 700, cursor: 'pointer' }}
              >
                RETURN TO MONUMENT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

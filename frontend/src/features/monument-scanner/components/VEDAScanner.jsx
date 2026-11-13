import React, { useEffect, useRef, useState } from 'react';
import { Camera, ArrowLeft, Scan, AlertCircle, Focus } from 'lucide-react';

export default function VEDAScanner({ onCapture, onCancel, isAnalyzing }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const startCamera = async () => {
      try {
        setCameraError(null);
        const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
        if (!window.isSecureContext && !isLocalhost) throw new Error('SECURE_CONTEXT_REQUIRED');
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('CAMERA_API_UNAVAILABLE');
        setIsCameraReady(false);

        // Request high resolution rear/environment camera first
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }
          });
        } catch (err) {
          // Fallback to default video camera
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        }

        if (!isMounted) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (isMounted) setIsCameraReady(true);
          };
        }
      } catch (err) {
        console.error("[VEDA SCANNER] Camera initialization error:", err);
        if (isMounted) {
          if (err.message === 'SECURE_CONTEXT_REQUIRED') {
            setCameraError('Camera access requires HTTPS on phones. Open the HTTPS Vite URL in Chrome or Safari.');
          } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setCameraError('Camera permission is required. Please allow camera access in your browser settings.');
          } else {
            setCameraError('Camera permission denied or camera device is unavailable.');
          }
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const handleCapture = () => {
    if (!videoRef.current || !isCameraReady || isAnalyzing) return;

    const video = videoRef.current;
    const sourceWidth = video.videoWidth || 1280;
    const sourceHeight = video.videoHeight || 720;

    // 1. High Resolution Full Frame
    const fullCanvas = canvasRef.current || document.createElement('canvas');
    fullCanvas.width = sourceWidth;
    fullCanvas.height = sourceHeight;
    const fullCtx = fullCanvas.getContext('2d', { alpha: false });
    fullCtx.drawImage(video, 0, 0, sourceWidth, sourceHeight);

    // 2. Inner Subject Reticle Crop (Central 65% region)
    const cropCanvas = document.createElement('canvas');
    const cropW = Math.round(sourceWidth * 0.65);
    const cropH = Math.round(sourceHeight * 0.65);
    const cropX = Math.round((sourceWidth - cropW) / 2);
    const cropY = Math.round((sourceHeight - cropH) / 2);
    cropCanvas.width = cropW;
    cropCanvas.height = cropH;
    const cropCtx = cropCanvas.getContext('2d', { alpha: false });
    cropCtx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    fullCanvas.toBlob(
      (fullBlob) => {
        cropCanvas.toBlob(
          (cropBlob) => {
            onCapture(fullBlob, cropBlob);
          },
          'image/jpeg',
          0.90
        );
      },
      'image/jpeg',
      0.88
    );
  };

  return (
    <div className="ar-experience-screen" style={{ height: '100dvh', position: 'fixed', inset: 0, overflow: 'hidden' }}>
      {/* Offscreen Canvas for Snapshot Capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Video Viewfinder */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      />

      {/* Controls Overlay */}
      <div className="ar-controls-overlay" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
        {/* Top Header */}
        <header className="ar-header" style={{ paddingTop: 'calc(12px + env(safe-area-inset-top))' }}>
          <button className="btn-icon" onClick={onCancel} title="Exit Scanner" style={{ minWidth: 44, minHeight: 44 }}>
            <ArrowLeft size={20} />
          </button>

          <div className="ar-brand-badge">
            <span className="brand-logo-text">YATREE</span>
            <span className="brand-sub">HERITAGE VISUAL EXPLORER</span>
          </div>

          <div style={{ width: 44 }} />
        </header>

        {/* Camera Guidance Pill Banner */}
        <div style={{ position: 'absolute', top: 76, left: '50%', transform: 'translateX(-50%)', width: '90%', maxWidth: '380px', zIndex: 40 }}>
          <div
            style={{
              background: 'rgba(18, 16, 14, 0.88)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              padding: '6px 12px',
              borderRadius: '20px',
              color: 'var(--color-gold-bright)',
              fontSize: '0.72rem',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
            }}
          >
            <Focus size={13} style={{ color: 'var(--color-gold)' }} />
            <span>Move close • Keep in focus • Capture paintings, carvings, dances, or monuments</span>
          </div>
        </div>

        {/* Reticle Frame */}
        <div className="ar-scan-reticle">
          <div className="reticle-box">
            <div className="corner top-left" />
            <div className="corner top-right" />
            <div className="corner bottom-left" />
            <div className="corner bottom-right" />
            <div className="scan-line" />
          </div>
          <p className="reticle-instruction" style={{ maxWidth: '340px', lineHeight: '1.3' }}>
            <Scan size={15} style={{ display: 'inline', marginRight: '6px' }} />
            Point camera at ANY <strong>heritage site, painting, carving, dance, or detail</strong>
          </p>
        </div>

        {/* Capture Action Bar */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          {cameraError ? (
            <div className="error-card" style={{ maxWidth: '340px', padding: '16px' }}>
              <AlertCircle size={24} color="#F87171" />
              <p style={{ fontSize: '0.82rem', color: '#FFF', margin: '8px 0' }}>{cameraError}</p>
              <button className="btn-primary" onClick={onCancel} style={{ minHeight: '44px' }}>
                RETURN
              </button>
            </div>
          ) : (
            <button
              className="btn-start-ar"
              onClick={handleCapture}
              disabled={!isCameraReady || isAnalyzing}
              style={{
                padding: '12px 28px',
                borderRadius: '30px',
                minHeight: '52px',
                background: 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-terracotta) 100%)',
                boxShadow: '0 0 24px rgba(212, 175, 55, 0.5)',
                border: '2px solid #FFF',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 700,
                letterSpacing: '1px'
              }}
            >
              <Camera size={22} />
              <span>{isAnalyzing ? "EXAMINING HERITAGE DETAIL..." : "SCAN HERITAGE DETAIL"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

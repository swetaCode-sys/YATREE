import React, { useState, useRef, useEffect } from 'react';
import { Scan, Camera, Upload, X, RotateCcw, Sparkles, AlertCircle, CheckCircle2, ArrowRight, Loader2, Image as ImageIcon, Eye, Box, ArrowLeft } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { identifyMonumentImage } from '../services/scanService';

export default function ScanMonumentModal({ isOpen, onClose, onSelectSite, currentLanguage = 'en' }) {
  const [mode, setMode] = useState('select'); // 'select' | 'camera' | 'preview' | 'loading' | 'result' | 'ar_view'
  const [selectedImage, setSelectedImage] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [scanResult, setScanResult] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);

  const t = getTranslation(currentLanguage, 'scanModal');

  // Stop camera stream on unmount or mode change
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  if (!isOpen) return null;

  const handleStartCamera = async () => {
    setCameraError('');
    setMode('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError(t.cameraPermissionError || "Unable to access device camera. Please select an image file to upload.");
      setMode('select');
    }
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg');

    stopCamera();
    setSelectedImage(dataUrl);
    setMode('preview');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target.result);
      setMode('preview');
    };
    reader.readAsDataURL(file);
  };

  const handleIdentify = async () => {
    if (!selectedImage) return;
    setMode('loading');

    try {
      const result = await identifyMonumentImage(selectedImage);
      setScanResult(result);
      setMode('result');
    } catch (err) {
      setCameraError(t.identifyError || "Identification failed. Please try again.");
      setMode('preview');
    }
  };

  const handleReset = () => {
    stopCamera();
    setSelectedImage(null);
    setScanResult(null);
    setCameraError('');
    setMode('select');
  };

  const handleClose = () => {
    stopCamera();
    handleReset();
    onClose();
  };

  const handleViewSiteDetails = () => {
    if (scanResult?.site && onSelectSite) {
      onSelectSite(scanResult.site);
      handleClose();
    }
  };

  const activeModelUrl = scanResult?.modelUrl || scanResult?.site?.modelUrl;

  return (
    <div className="sm-modal-backdrop" onClick={handleClose}>
      <div className="sm-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: mode === 'ar_view' ? '680px' : '520px' }}>
        
        {/* Hidden Canvas for Camera Capture */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          style={{ display: 'none' }} 
          onChange={handleFileChange} 
        />

        {/* Modal Header */}
        <div className="sm-modal-header">
          <div className="sm-header-brand">
            <div className="sm-header-icon">
              {mode === 'ar_view' ? <Box size={22} color="#FFD700" /> : <Scan size={22} />}
            </div>
            <div>
              <h3 className="sm-header-title">
                {mode === 'ar_view' ? `${scanResult?.name || 'Monument'} - AR 3D View` : (t.title || "Scan & Identify Monument")}
              </h3>
              <p className="sm-header-sub">
                {mode === 'ar_view' ? "Interactive 3D Mesh & WebXR AR View" : (t.subtitle || "AI Monument Recognition & History Matcher")}
              </p>
            </div>
          </div>
          <button className="sm-close-btn" onClick={handleClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body Content */}
        <div className="sm-modal-body">

          {/* Camera Access Error Alert */}
          {cameraError && (
            <div className="sm-alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{cameraError}</span>
            </div>
          )}

          {/* MODE 1: Select Input Method */}
          {mode === 'select' && (
            <div className="sm-select-container">
              <div className="sm-select-grid">
                
                {/* Option A: Device Camera */}
                <button className="sm-select-card" onClick={handleStartCamera}>
                  <div className="sm-card-icon-wrapper camera-bg">
                    <Camera size={32} />
                  </div>
                  <h4 className="sm-card-title">{t.useCamera || "Use Device Camera"}</h4>
                  <p className="sm-card-desc">{t.useCameraDesc || "Capture a photo of any temple or fort live"}</p>
                </button>

                {/* Option B: Upload Image */}
                <button className="sm-select-card" onClick={() => fileInputRef.current?.click()}>
                  <div className="sm-card-icon-wrapper upload-bg">
                    <Upload size={32} />
                  </div>
                  <h4 className="sm-card-title">{t.uploadImage || "Upload Image File"}</h4>
                  <p className="sm-card-desc">{t.uploadImageDesc || "Select a monument photo from your device"}</p>
                </button>

              </div>
            </div>
          )}

          {/* MODE 2: Live HTML5 Camera View */}
          {mode === 'camera' && (
            <div className="sm-camera-container">
              <div className="sm-video-wrapper">
                <video ref={videoRef} autoPlay playsInline className="sm-video-element" />
                <div className="sm-viewfinder-overlay">
                  <div className="sm-viewfinder-corner top-left" />
                  <div className="sm-viewfinder-corner top-right" />
                  <div className="sm-viewfinder-corner bottom-left" />
                  <div className="sm-viewfinder-corner bottom-right" />
                </div>
              </div>
              <div className="sm-camera-controls">
                <button className="sm-btn sm-btn-secondary" onClick={handleReset}>
                  <RotateCcw size={16} />
                  {t.cancel || "Cancel"}
                </button>
                <button className="sm-btn sm-btn-primary" onClick={handleCapturePhoto}>
                  <Camera size={18} />
                  {t.capturePhoto || "Capture Photo"}
                </button>
              </div>
            </div>
          )}

          {/* MODE 3: Image Preview */}
          {mode === 'preview' && selectedImage && (
            <div className="sm-preview-container">
              <div className="sm-preview-wrapper">
                <img src={selectedImage} alt="Selected Monument Preview" className="sm-preview-img" />
              </div>
              <div className="sm-action-controls">
                <button className="sm-btn sm-btn-secondary" onClick={handleReset}>
                  <RotateCcw size={16} />
                  {t.retake || "Retake / Choose Another"}
                </button>
                <button className="sm-btn sm-btn-primary" onClick={handleIdentify}>
                  <Sparkles size={18} />
                  {t.identifyBtn || "Identify Monument"}
                </button>
              </div>
            </div>
          )}

          {/* MODE 4: Analyzing Loading State */}
          {mode === 'loading' && selectedImage && (
            <div className="sm-loading-container">
              <div className="sm-preview-wrapper sm-scanning">
                <img src={selectedImage} alt="Scanning Monument" className="sm-preview-img" />
                <div className="sm-scan-line-anim" />
              </div>
              <div className="sm-loading-text">
                <Loader2 size={24} className="animate-spin" style={{ color: '#D97706' }} />
                <div>
                  <h4 className="sm-loading-title">{t.analyzing || "Analyzing Architectural Patterns..."}</h4>
                  <p className="sm-loading-sub">{t.analyzingSub || "Matching stone carvings, pillars & dynasty features"}</p>
                </div>
              </div>
            </div>
          )}

          {/* MODE 5: AI Identification Result */}
          {mode === 'result' && scanResult && (
            <div className="sm-result-container">
              {/* Confident AI Banner */}
              <div className="sm-result-card">
                <div className="sm-result-badge">
                  <CheckCircle2 size={16} />
                  <span>{scanResult.confidence}% {t.confidenceMatch || "AI Confidence Match"}</span>
                </div>
                
                <h3 className="sm-result-name">{scanResult.name || scanResult.site.name}</h3>
                <p className="sm-result-location">📍 {scanResult.location || scanResult.site.location}</p>
                
                <p className="sm-result-summary">{scanResult.summary || scanResult.description}</p>

                {/* Historical Context Section */}
                {scanResult.historicalContext && (
                  <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: '#FAF6EE', borderRadius: '10px', borderLeft: '3px solid #C85A17', fontSize: '0.84rem', color: '#4A3B32' }}>
                    <strong>Historical Context:</strong> {scanResult.historicalContext}
                  </div>
                )}

                <div className="sm-highlights-list" style={{ marginTop: '0.75rem' }}>
                  {scanResult.architecturalHighlights.map((hl, idx) => (
                    <div key={idx} className="sm-highlight-item">
                      <span className="sm-dot" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>

                {/* AR Availability Indicator */}
                {!activeModelUrl && (
                  <div style={{ marginTop: '0.85rem', fontSize: '0.8rem', color: '#94A3B8', textStyle: 'italic', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Box size={14} />
                    <span>AR is not available for this monument yet.</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="sm-action-controls" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <button className="sm-btn sm-btn-secondary" onClick={handleReset}>
                  <RotateCcw size={16} />
                  {t.scanAnother || "Scan Again"}
                </button>

                {activeModelUrl && (
                  <button 
                    className="sm-btn" 
                    onClick={() => setMode('ar_view')}
                    style={{
                      background: 'linear-gradient(135deg, #1A0C0B, #4A1A17)',
                      color: '#FFD700',
                      border: '1px solid #D4AF37',
                      fontWeight: 800
                    }}
                  >
                    <Box size={18} color="#FFD700" />
                    <span>VIEW IN AR</span>
                  </button>
                )}

                <button className="sm-btn sm-btn-primary" onClick={handleViewSiteDetails}>
                  <Eye size={18} />
                  {t.viewDetails || "View Details"}
                </button>
              </div>
            </div>
          )}

          {/* MODE 6: Interactive 3D AR Viewer */}
          {mode === 'ar_view' && scanResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ background: '#1A0C0B', borderRadius: '16px', border: '1px solid #D4AF37', overflow: 'hidden', minHeight: '360px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                
                {/* 3D Model Viewer Web Component */}
                <model-viewer
                  src={activeModelUrl}
                  alt={`3D Model of ${scanResult.name}`}
                  ar
                  ar-modes="webxr scene-viewer quick-look"
                  camera-controls
                  auto-rotate
                  shadow-intensity="1"
                  style={{ width: '100%', height: '360px', background: '#1A0C0B' }}
                >
                  <button 
                    slot="ar-button" 
                    style={{
                      position: 'absolute',
                      bottom: '16px',
                      right: '16px',
                      background: '#FFD700',
                      color: '#1A0C0B',
                      border: 'none',
                      padding: '8px 16px',
                      borderRadius: '9999px',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
                    }}
                  >
                    📱 Launch WebXR AR
                  </button>
                </model-viewer>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button className="sm-btn sm-btn-secondary" onClick={() => setMode('result')}>
                  <ArrowLeft size={16} />
                  <span>Back to Monument Info</span>
                </button>

                <button className="sm-btn sm-btn-primary" onClick={handleViewSiteDetails}>
                  <Eye size={18} />
                  <span>View Full Monument Page</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

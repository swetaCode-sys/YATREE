import React, { useState, useEffect } from 'react';
import { Camera, Sparkles, BookOpen, Layers, Play, ArrowLeft, X } from 'lucide-react';
import { getDefaultMonument, MONUMENTS } from './data/monuments';
import VEDAScanner from './components/VEDAScanner';
import VEDAResult from './components/VEDAResult';
import ARViewer from './components/ARViewer';
import ARControls from './components/ARControls';
import MonumentInfo from './components/MonumentInfo';
import MonumentSelector from './components/MonumentSelector';
import HistoricVideoPlayer from './components/HistoricVideoPlayer';
import LoadingScreen from './components/LoadingScreen';
import Model3DViewer from './components/Model3DViewer';
import TargetImageModal from './components/TargetImageModal';
import DebugPanel from './components/DebugPanel';
import { ApiClient } from './services/apiClient';
import './index.css';

export default function MonumentScannerApp({ onClose, initialViewMode = 'start' }) {
  const [activeMonument, setActiveMonument] = useState(getDefaultMonument());
  const [viewMode, setViewMode] = useState(initialViewMode || 'start'); // 'start' | 'scan' | 'veda-result' | 'ar' | 'video' | '3d-studio'
  const [arMode, setArMode] = useState('camera_overlay'); // 'camera_overlay' | 'mindar_target'

  // VEDA AI Scanner & Result State
  const [capturedImageBlob, setCapturedImageBlob] = useState(null);
  const [cropImageBlob, setCropImageBlob] = useState(null);
  const [vedaResultData, setVedaResultData] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // AR View State
  const [isTargetFound, setIsTargetFound] = useState(false);
  const [isLoadingAR, setIsLoadingAR] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showTargetGallery, setShowTargetGallery] = useState(false);

  // Model Transform State
  const [modelTransform, setModelTransform] = useState({
    scale: 1.0,
    rotationY: 0,
    positionOffset: { x: 0, y: 0 }
  });

  // System Health & Error Tracking
  const [backendStatus, setBackendStatus] = useState('checking');
  const [lastErrorCategory, setLastErrorCategory] = useState(null);

  useEffect(() => {
    let isMounted = true;
    ApiClient.checkHealth().then((res) => {
      if (isMounted) {
        setBackendStatus(res.success ? 'online' : 'offline');
      }
    });
    return () => { isMounted = false; };
  }, []);

  // Workflow Action Handlers
  const handleStartScan = () => {
    setViewMode('scan');
  };

  const handleCapturedImage = async (imageBlob, cropBlob = null) => {
    setCapturedImageBlob(imageBlob);
    setCropImageBlob(cropBlob);
    setIsAnalyzing(true);
    setLastErrorCategory(null);
    setViewMode('scan');

    try {
      const data = await ApiClient.analyzeHeritageImage(imageBlob, cropBlob);
      console.log('[YATREE VEDA] Visual Heritage Analysis result:', data);

      if (data && (data.monument || data.recognition)) {
        setVedaResultData(data);
        const item = data.monument || data.recognition;
        if (item) {
          setActiveMonument((prev) => ({
            ...prev,
            id: item.id || item.monument_id || prev.id,
            name: item.name || prev.name,
            location: item.location || prev.location,
            historicalPeriod: item.period || item.historicalPeriod || prev.historicalPeriod,
            style: item.tradition || item.style || prev.style,
            description: item.whatYouSee || item.description || prev.description,
            significance: item.whyItMatters || item.significance || prev.significance,
            facts: item.facts || prev.facts,
            modelSrc: item.modelSrc || prev.modelSrc,
            targetSrc: item.targetSrc || prev.targetSrc,
            arAvailable: Boolean(item.modelSrc)
          }));
        }
      } else {
        setVedaResultData({
          success: false,
          recognized: false,
          recognition: {
            name: 'Indian Cultural Subject',
            confidence: 0.85,
            identificationLevel: 'VISUAL INTERPRETATION',
            location: 'India',
            tradition: 'Indian Tradition',
            whatYouSee: 'Visual features of Indian cultural heritage identified.',
            whyItMatters: 'Artistically and culturally significant to Indian heritage.',
            didYouKnow: 'Indian heritage art and architecture span thousands of years.',
            history: 'Rich cultural legacy of traditional Indian art.'
          }
        });
      }
      setViewMode('veda-result');
    } catch (err) {
      console.error('[YATREE VEDA] Analysis failed:', err);
      setLastErrorCategory(err.category || 'VEDA_SERVER_ERROR');
      setVedaResultData({
        success: false,
        error: {
          code: err.category || 'ANALYSIS_ERROR',
          message: err.message || 'Could not analyze heritage image.'
        }
      });
      setViewMode('veda-result');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLaunchAR = () => {
    setCameraError(null);
    setIsLoadingAR(true);
    setIsTargetFound(false);
    setModelTransform({ scale: 1.0, rotationY: 0, positionOffset: { x: 0, y: 0 } });
    setViewMode('ar');
  };

  const handleBackToStart = () => {
    if (viewMode === 'start' && onClose) {
      onClose();
      return;
    }
    setViewMode('start');
    setIsTargetFound(false);
    setIsLoadingAR(false);
    setCameraError(null);
    setShowInfoModal(false);
    setShowTargetGallery(false);
  };

  const handleSelectMonument = (monument) => {
    setActiveMonument(monument);
    setIsTargetFound(false);
  };

  // Transform Adjustment Handlers for AR Controls
  const handleZoomIn = () => {
    setModelTransform((prev) => ({ ...prev, scale: Math.min(3.0, prev.scale + 0.15) }));
  };

  const handleZoomOut = () => {
    setModelTransform((prev) => ({ ...prev, scale: Math.max(0.3, prev.scale - 0.15) }));
  };

  const handleRotateLeft = () => {
    setModelTransform((prev) => ({ ...prev, rotationY: prev.rotationY - Math.PI / 8 }));
  };

  const handleRotateRight = () => {
    setModelTransform((prev) => ({ ...prev, rotationY: prev.rotationY + Math.PI / 8 }));
  };

  const handleResetTransform = () => {
    setModelTransform({ scale: 1.0, rotationY: 0, positionOffset: { x: 0, y: 0 } });
  };

  const handleToggleARMode = () => {
    setArMode((prev) => (prev === 'camera_overlay' ? 'mindar_target' : 'camera_overlay'));
  };

  const handleClarification = async (clue) => {
    if (!capturedImageBlob || isAnalyzing) return;
    setIsAnalyzing(true);
    setLastErrorCategory(null);
    try {
      const data = await ApiClient.analyzeHeritageImage(capturedImageBlob, cropImageBlob, clue);
      setVedaResultData(data);
      const item = data?.monument || data?.recognition;
      if (item) {
        setActiveMonument((prev) => ({ ...prev, id: item.id || item.monument_id || prev.id, name: item.name || prev.name, location: item.location || prev.location, historicalPeriod: item.period || item.historicalPeriod || prev.historicalPeriod, style: item.tradition || item.style || prev.style, description: item.whatYouSee || item.description || prev.description, significance: item.whyItMatters || item.significance || prev.significance, facts: item.facts || prev.facts, modelSrc: item.modelSrc || null, targetSrc: item.targetSrc || null, arAvailable: Boolean(item.modelSrc) }));
      }
    } catch (err) {
      setLastErrorCategory(err.category || 'ANALYSIS_ERROR');
      setVedaResultData({ success: false, recognized: false, error: { code: err.category || 'ANALYSIS_ERROR', message: err.message || 'Could not re-analyze the image.' } });
    } finally { setIsAnalyzing(false); }
  };

  const handleStartVideoReconstruction = () => {
    setViewMode('video');
  };

  const handleStart3DStudio = () => {
    setViewMode('3d-studio');
  };

  return (
    <div className="app-root monument-scanner-root">
      {/* Dev Debug Panel */}
      <DebugPanel
        apiStatus={backendStatus}
        imageCaptured={!!capturedImageBlob}
        aiResponse={vedaResultData}
        monument={activeMonument}
        trackingState={isTargetFound ? 'FOUND' : viewMode === 'ar' ? 'ACTIVE' : 'IDLE'}
        lastErrorCategory={lastErrorCategory}
      />

      {/* 1. START LANDING SCREEN */}
      {viewMode === 'start' && (
        <main className="start-screen">
          <div className="start-hero-overlay" />

          <div className="start-content">
            <div className="brand-header">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, width: '100%', gap: 12, flexWrap: 'wrap' }}>
                <div className="brand-status-pill">
                  <span className={`status-dot ${backendStatus === 'online' ? 'active' : ''}`} />
                  <span>{backendStatus === 'online' ? 'VEDA AI ONLINE' : 'OFFLINE MODE'}</span>
                </div>

                {onClose && (
                  <button
                    onClick={onClose}
                    style={{
                      background: 'rgba(212, 175, 55, 0.15)',
                      border: '1px solid rgba(212, 175, 55, 0.5)',
                      color: '#FAF6EE',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ArrowLeft size={16} /> Exit Scanner
                  </button>
                )}
              </div>

              <span className="brand-tag">AI VISION & AUGMENTED REALITY</span>
              <h1 className="brand-title">YATREE AR</h1>
              <p className="brand-tagline">
                Explore Indian cultural heritage through AI Vision, Interactive 3D & WebAR.
              </p>
            </div>

            <div className="monument-card">
              <div className="card-image-wrapper">
                <img
                  src={activeMonument.previewImage || activeMonument.images?.[0]}
                  alt={activeMonument.name}
                  className="card-hero-img"
                />
                <div className="card-image-gradient" />
                <div className="card-badge">{activeMonument.historicalPeriod}</div>
              </div>

              <div className="card-body">
                <h2 className="monument-heading">{activeMonument.name}</h2>
                <p className="monument-subheading">{activeMonument.subtitle}</p>

                <div className="spec-row">
                  <span>📍 {activeMonument.location}</span>
                  <span>🛕 {activeMonument.style}</span>
                </div>

                <p className="monument-desc">{activeMonument.description}</p>
              </div>

              {/* Action Buttons Bar */}
              <div className="card-actions-grid">
                <button className="btn-primary-hero" onClick={handleStartScan}>
                  <Camera size={20} />
                  <span>VEDA VISUAL SCAN</span>
                </button>

                <button className="btn-secondary-hero" onClick={handleLaunchAR}>
                  <Sparkles size={18} />
                  <span>EXPERIENCE AR</span>
                </button>

                <button className="btn-secondary-hero" onClick={handleStartVideoReconstruction}>
                  <Play size={18} />
                  <span>RECONSTRUCTION</span>
                </button>

                <button className="btn-secondary-hero" onClick={handleStart3DStudio}>
                  <Layers size={18} />
                  <span>3D STUDIO</span>
                </button>
              </div>
            </div>

            {/* Monument Selector Carousel */}
            <MonumentSelector
              monuments={MONUMENTS}
              activeMonumentId={activeMonument.id}
              onSelectMonument={handleSelectMonument}
            />
          </div>
        </main>
      )}

      {/* 2. CAMERA SCANNER MODE */}
      {viewMode === 'scan' && (
        <main className="scanner-screen">
          <VEDAScanner
            onCapture={handleCapturedImage}
            onCancel={handleBackToStart}
            isAnalyzing={isAnalyzing}
          />
        </main>
      )}

      {/* 3. VEDA AI RESULT MODAL */}
      {viewMode === 'veda-result' && vedaResultData && (
        <main className="result-screen">
          <VEDAResult
            resultData={vedaResultData}
            capturedImage={capturedImageBlob}
            onLaunchAR={handleLaunchAR}
            onWatchHistory={handleStartVideoReconstruction}
            onExploreDetails={handleStart3DStudio}
            onClarify={handleClarification}
            onTryAgain={() => {
              setCapturedImageBlob(null);
              setCropImageBlob(null);
              setVedaResultData(null);
              handleStartScan();
            }}
          />
        </main>
      )}

      {/* 4. AUGMENTED REALITY VIEW MODE */}
      {viewMode === 'ar' && (
        <main className="ar-experience-screen">
          <ARViewer
            monument={activeMonument}
            arMode={arMode}
            onTargetFound={() => {
              setIsTargetFound(true);
              setIsLoadingAR(false);
            }}
            onTargetLost={() => {
              setIsTargetFound(false);
            }}
            onARReady={() => {
              setIsLoadingAR(false);
            }}
            onCameraError={(err) => {
              setIsLoadingAR(false);
              setCameraError(err);
            }}
            scale={modelTransform.scale}
            rotationY={modelTransform.rotationY}
            positionOffset={modelTransform.positionOffset}
            onUpdateTransform={setModelTransform}
          />

          <ARControls
            monument={activeMonument}
            arMode={arMode}
            isTargetFound={isTargetFound}
            onBack={handleBackToStart}
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onRotateLeft={handleRotateLeft}
            onRotateRight={handleRotateRight}
            onReset={handleResetTransform}
            onToggleARMode={handleToggleARMode}
            onToggleInfo={() => setShowInfoModal(!showInfoModal)}
            showInfoModal={showInfoModal}
          />

          <MonumentInfo
            monument={activeMonument}
            isTargetFound={true}
            showModal={showInfoModal}
            onCloseModal={() => setShowInfoModal(false)}
            onOpenModal={() => setShowInfoModal(true)}
          />

          {(isLoadingAR || cameraError) && (
            <LoadingScreen
              isLoading={isLoadingAR}
              loadingMessage={`Initializing 3D AR view for ${activeMonument.name}...`}
              error={cameraError}
              onRetry={handleLaunchAR}
              onOpen3DPreview={handleStart3DStudio}
            />
          )}
        </main>
      )}

      {/* 5. 3D STUDIO INSPECTION MODE */}
      {viewMode === '3d-studio' && (
        <main className="ar-experience-screen">
          <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 30 }}>
            <button className="btn-icon" onClick={handleBackToStart} title="Back" style={{ minWidth: 44, minHeight: 44 }}>
              <ArrowLeft size={20} />
            </button>
          </div>

          <div style={{ position: 'absolute', top: 16, left: 70, zIndex: 30 }} className="ar-brand-badge">
            <span className="brand-logo-text">YATREE 3D STUDIO</span>
            <span className="brand-sub">{activeMonument.name.toUpperCase()}</span>
          </div>

          <Model3DViewer monument={activeMonument} />
        </main>
      )}

      {/* 6. HISTORICAL RECONSTRUCTION VIDEO MODE */}
      {viewMode === 'video' && (
        <main className="video-screen">
          <div style={{ position: 'absolute', top: 16, left: 16, zIndex: 30 }}>
            <button className="btn-icon" onClick={handleBackToStart} title="Back" style={{ minWidth: 44, minHeight: 44 }}>
              <ArrowLeft size={20} />
            </button>
          </div>

          <HistoricVideoPlayer
            monument={activeMonument}
            onClose={handleBackToStart}
          />
        </main>
      )}

      {/* Target Image Modal for MindAR Image Tracking */}
      <TargetImageModal
        isOpen={showTargetGallery}
        onClose={() => setShowTargetGallery(false)}
        monument={activeMonument}
      />
    </div>
  );
}

import React from 'react';
import { ArrowLeft, ZoomIn, ZoomOut, RotateCcw, RotateCw, RefreshCw, Info, Layers, Sparkles } from 'lucide-react';

export default function ARControls({
  monument,
  arMode,
  isTargetFound,
  onBack,
  onZoomIn,
  onZoomOut,
  onRotateLeft,
  onRotateRight,
  onReset,
  onToggleARMode,
  onToggleInfo,
  showInfoModal
}) {
  return (
    <div className="ar-controls-overlay" style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}>
      {/* Top Header Bar */}
      <header className="ar-header" style={{ paddingTop: 'calc(12px + env(safe-area-inset-top))' }}>
        <button className="btn-icon" onClick={onBack} title="Exit AR" style={{ minWidth: 44, minHeight: 44 }}>
          <ArrowLeft size={20} />
        </button>

        <div className="ar-brand-badge">
          <span className="brand-logo-text">YATREE AR</span>
          <span className="brand-sub">{monument?.name ? monument.name.toUpperCase() : '3D MONUMENT'}</span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn-icon ${showInfoModal ? 'active' : ''}`}
            onClick={onToggleInfo}
            title="Monument Details"
            style={{ minWidth: 44, minHeight: 44 }}
          >
            <Info size={20} />
          </button>
        </div>
      </header>

      {/* Mode Status Pill */}
      <div className="ar-status-container" style={{ marginTop: '4px' }}>
        <div className="status-badge found" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} className="spin-glow" />
          <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>
            {arMode === 'camera_overlay' ? 'CAMERA BACKGROUND AR' : isTargetFound ? 'TARGET MATCHED' : 'SEARCHING MINDAR TARGET...'}
          </span>
        </div>
      </div>

      {/* Bottom Action Controls Toolbar */}
      <div
        style={{
          position: 'absolute',
          bottom: 'calc(20px + env(safe-area-inset-bottom))',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '92%',
          maxWidth: '400px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '10px',
          zIndex: 50
        }}
      >
        {/* Floating Controls Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: 'rgba(18, 16, 14, 0.88)',
            backdropFilter: 'blur(12px)',
            padding: '8px 14px',
            borderRadius: '28px',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)'
          }}
        >
          <button className="btn-icon" onClick={onZoomIn} title="Zoom In (+)" style={{ width: 40, height: 40, padding: 0 }}>
            <ZoomIn size={18} />
          </button>

          <button className="btn-icon" onClick={onZoomOut} title="Zoom Out (-)" style={{ width: 40, height: 40, padding: 0 }}>
            <ZoomOut size={18} />
          </button>

          <button className="btn-icon" onClick={onRotateLeft} title="Rotate Left" style={{ width: 40, height: 40, padding: 0 }}>
            <RotateCcw size={18} />
          </button>

          <button className="btn-icon" onClick={onRotateRight} title="Rotate Right" style={{ width: 40, height: 40, padding: 0 }}>
            <RotateCw size={18} />
          </button>

          <button className="btn-icon" onClick={onReset} title="Reset Model" style={{ width: 40, height: 40, padding: 0 }}>
            <RefreshCw size={18} />
          </button>
        </div>

        {/* Mode Toggle Bar (Only if monument.targetSrc exists) */}
        {monument?.targetSrc && (
          <button
            onClick={onToggleARMode}
            style={{
              background: arMode === 'mindar_target' ? 'var(--color-gold)' : 'rgba(0,0,0,0.6)',
              color: arMode === 'mindar_target' ? '#000' : 'var(--color-gold-bright)',
              border: '1px solid var(--color-gold)',
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)'
            }}
          >
            <Layers size={14} />
            <span>{arMode === 'camera_overlay' ? 'SWITCH TO MINDAR TRACKING' : 'SWITCH TO CAMERA OVERLAY AR'}</span>
          </button>
        )}
      </div>
    </div>
  );
}

import React from 'react';
import { X, Image, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react';
import { MONUMENTS } from '../data/monuments';

export default function TargetImageModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="monument-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '640px' }}
      >
        <div className="modal-header">
          <div>
            <span className="gold-tag">HERITAGE TARGET GALLERY</span>
            <h3>Scan Targets for Google Images / Screen Testing</h3>
          </div>
          <button className="btn-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: '1.5' }}>
            Use the gallery to understand which monuments are supported by VEDA. Konark is the bundled WebAR demo: after VEDA identifies it, point the AR camera at the Konark target image to place the 3D model.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
            {MONUMENTS.map((monument) => (
              <div
                key={monument.id}
                style={{
                  background: 'rgba(18, 16, 14, 0.8)',
                  border: '1px solid rgba(212, 175, 55, 0.3)',
                  borderRadius: '12px',
                  padding: '14px',
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'center'
                }}
              >
                <img
                  src={monument.previewImage}
                  alt={monument.name}
                  style={{
                    width: '100px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '8px',
                    border: '1px solid var(--color-gold)'
                  }}
                />

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span className="gold-tag">{monument.period}</span>
                  <h4 style={{ color: '#FFF', fontSize: '1rem', fontFamily: 'var(--font-serif)' }}>
                    {monument.name}
                  </h4>
                  <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                    {monument.subtitle}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                    {monument.arAvailable ? <CheckCircle2 size={14} color="var(--color-gold)" /> : <span style={{ width: 14 }} />}
                    <span style={{ fontSize: '0.72rem', color: monument.arAvailable ? 'var(--color-gold-bright)' : 'var(--color-text-muted)' }}>
                      {monument.arAvailable ? 'AR Feature Target Ready' : 'Recognition supported • AR assets pending'}
                    </span>
                  </div>
                </div>

                <a
                  href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(monument.name + ' wheel carving')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-details"
                  style={{ textDecoration: 'none' }}
                >
                  <ExternalLink size={14} />
                  <span>Google Images</span>
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-primary-block" onClick={onClose}>
            RETURN TO AR SCANNER
          </button>
        </div>
      </div>
    </div>
  );
}

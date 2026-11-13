import React from 'react';
import { X, Landmark, Clock, MapPin, Compass, BookOpen, CheckCircle2 } from 'lucide-react';

export default function MonumentInfo({
  monument,
  isTargetFound,
  showModal,
  onCloseModal,
  onOpenModal
}) {
  return (
    <>
      {/* 1. Compact Floating Bottom Card (Appears on Target Detection) */}
      {isTargetFound && !showModal && (
        <div className="monument-compact-card animate-slide-up">
          <div className="card-header">
            <div className="title-area">
              <span className="card-badge">HERITAGE DISCOVERY</span>
              <h2 className="monument-title">{monument.name}</h2>
              <p className="monument-subtitle">{monument.subtitle}</p>
            </div>
            <button className="btn-details" onClick={onOpenModal}>
              <BookOpen size={16} />
              <span>DETAILS</span>
            </button>
          </div>

          <div className="card-meta">
            <span className="meta-pill">
              <Clock size={13} />
              {monument.period}
            </span>
            <span className="meta-pill">
              <Compass size={13} />
              {monument.style}
            </span>
          </div>

          <p className="card-description">{monument.significance}</p>
        </div>
      )}

      {/* 2. Full Heritage Details Modal */}
      {showModal && (
        <div className="modal-backdrop" onClick={onCloseModal}>
          <div className="monument-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <span className="gold-tag">HISTORICAL ARCHIVE</span>
                <h3>{monument.name}</h3>
                <p className="modal-location">
                  <MapPin size={14} />
                  {monument.location}
                </p>
              </div>
              <button className="btn-close" onClick={onCloseModal}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Quick Specs Grid */}
              <div className="specs-grid">
                <div className="spec-item">
                  <span className="spec-label">
                    <Clock size={14} /> Era / Period
                  </span>
                  <span className="spec-value">{monument.period}</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">
                    <Landmark size={14} /> Architecture
                  </span>
                  <span className="spec-value">{monument.style}</span>
                </div>
              </div>

              {/* Overview & VEDA Analysis */}
              <div className="info-section">
                <h4>Overview & Significance</h4>
                <p>{monument.summary || monument.description || monument.significance || monument.reason}</p>
              </div>

              {/* VEDA Architectural Rationale */}
              {monument.reason && monument.summary && (
                <div className="info-section">
                  <h4>VEDA AI Identification Analysis</h4>
                  <p>{monument.reason}</p>
                </div>
              )}

              {/* Authenticated Facts */}
              {Array.isArray(monument.facts) && monument.facts.length > 0 && (
                <div className="info-section">
                  <h4>Key Historical & Artistic Facts</h4>
                  <ul className="facts-list">
                    {monument.facts.map((fact, index) => (
                      <li key={index}>
                        <CheckCircle2 size={16} className="fact-icon" />
                        <span>{fact}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-primary-block" onClick={onCloseModal}>
                RETURN TO AR VIEW
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

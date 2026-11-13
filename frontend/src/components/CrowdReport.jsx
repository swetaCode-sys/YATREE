import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitCrowdReport } from '../utils/crowdReportStore';
import { getTranslation } from '../data/translations';

export default function CrowdReport({ siteId, onReportSubmitted, currentLanguage = 'en' }) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const tCrowd = getTranslation(currentLanguage, 'crowdReport');

  const CROWD_OPTIONS = [
    { id: 'not_crowded', label: tCrowd.notCrowded || 'Not Crowded', icon: '🟢', color: '#059669', bg: 'rgba(5, 150, 105, 0.1)' },
    { id: 'moderate', label: tCrowd.moderate || 'Moderate', icon: '🟡', color: '#D97706', bg: 'rgba(217, 119, 6, 0.1)' },
    { id: 'crowded', label: tCrowd.crowded || 'Crowded', icon: '🟠', color: '#EA580C', bg: 'rgba(234, 88, 12, 0.1)' },
    { id: 'very_crowded', label: tCrowd.veryCrowded || 'Very Crowded', icon: '🔴', color: '#DC2626', bg: 'rgba(220, 38, 38, 0.1)' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedOption) return;

    if (siteId) {
      submitCrowdReport(siteId, selectedOption);
      onReportSubmitted?.();
    }
    setSubmitted(true);
  };

  return (
    <div style={{
      marginTop: '1.25rem',
      paddingTop: '1.25rem',
      borderTop: '1px dashed var(--border-light)'
    }}>
      <h4 style={{
        fontSize: '1rem',
        fontFamily: 'var(--font-serif)',
        color: '#4A1A17',
        marginBottom: '0.75rem',
        fontWeight: 700
      }}>
        {tCrowd.title || "How crowded is it right now?"}
      </h4>

      {submitted ? (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          color: '#047857',
          fontWeight: 600,
          fontSize: '0.9rem'
        }}>
          <CheckCircle2 size={18} color="#059669" />
          <span>{tCrowd.submittedText || "✓ Crowd report submitted"}</span>
          <button
            onClick={() => { setSubmitted(false); setSelectedOption(null); }}
            style={{
              marginLeft: 'auto',
              background: 'none',
              border: 'none',
              color: '#6B5E55',
              fontSize: '0.75rem',
              textDecoration: 'underline',
              cursor: 'pointer'
            }}
          >
            {tCrowd.reportAgain || "Report again"}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.6rem'
          }}>
            {CROWD_OPTIONS.map((opt) => {
              const isSelected = selectedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedOption(opt.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '10px',
                    border: isSelected ? `2px solid ${opt.color}` : '1px solid var(--border-light)',
                    background: isSelected ? opt.bg : 'white',
                    color: '#2A1E17',
                    fontSize: '0.85rem',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? '0 2px 8px rgba(0,0,0,0.06)' : 'none'
                  }}
                >
                  <span style={{ fontSize: '0.85rem' }}>{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!selectedOption}
              className="btn"
              style={{
                padding: '0.5rem 1.25rem',
                fontSize: '0.85rem',
                opacity: selectedOption ? 1 : 0.55,
                cursor: selectedOption ? 'pointer' : 'not-allowed',
                background: selectedOption ? 'linear-gradient(135deg, #C85A17, #9A3412)' : '#9CA3AF',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <Send size={14} />
              <span>{tCrowd.reportBtn || "Report Crowd"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

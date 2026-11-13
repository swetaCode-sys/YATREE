import React from 'react';
import { Eye, Calendar, Utensils } from 'lucide-react';

export default function ImageAnalysisCard({ data, onSendQuickAction }) {
  if (!data) return null;

  const { image, identifiedLandmark, confidence } = data;

  return (
    <div className="veda-image-analysis-card" style={{
      background: '#FFFBEB',
      border: '1.5px solid #FCD34D',
      borderRadius: '14px',
      padding: '0.85rem',
      margin: '0.65rem 0',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.65rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#B45309', fontWeight: 700, fontSize: '0.82rem' }}>
        <Eye size={16} />
        <span>GROQ VISION MULTIMODAL ANALYSIS</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr', gap: '0.75rem', alignItems: 'start' }}>
        {image && (
          <img 
            src={image} 
            alt="Scanned Travel Subject" 
            style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #FDE68A' }}
          />
        )}
        
        <div>
          <div style={{ fontWeight: 800, fontSize: '1rem', color: '#451A03' }}>
            {identifiedLandmark || "Identified Landmark"}
          </div>
          
          <div style={{ display: 'inline-block', background: '#FEF3C7', color: '#B45309', fontSize: '0.68rem', fontWeight: 700, padding: '0.15rem 0.45rem', borderRadius: '4px', marginTop: '0.2rem' }}>
            Confidence: {confidence || "Likely match"}
          </div>
        </div>
      </div>

      {/* Quick Action Buttons for Identified Image */}
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.4rem' }}>
        <button
          onClick={() => onSendQuickAction && onSendQuickAction(`Plan a complete 1-day itinerary centered around ${identifiedLandmark}`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.3rem 0.65rem',
            background: 'linear-gradient(135deg, #C85A17, #D97706)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '6px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <Calendar size={12} /> Plan Day Around This
        </button>

        <button
          onClick={() => onSendQuickAction && onSendQuickAction(`What authentic local food and restaurants are near ${identifiedLandmark}?`)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.3rem 0.65rem',
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '6px',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#1E293B',
            cursor: 'pointer'
          }}
        >
          <Utensils size={12} color="#C85A17" /> Nearby Food
        </button>
      </div>
    </div>
  );
}

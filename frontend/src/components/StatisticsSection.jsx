import React from 'react';
import { Award, Landmark, MapPin, Sparkles } from 'lucide-react';
import { getTranslation } from '../data/translations';

export default function StatisticsSection({ currentLanguage = 'en' }) {
  const t = getTranslation(currentLanguage, 'stats');

  const stats = [
    { icon: Award, number: t.stat1Num || "42+", label: t.stat1Label || "UNESCO World Heritage Sites", detail: t.stat1Detail || "Inscribed cultural & natural monuments" },
    { icon: Landmark, number: t.stat2Num || "3,500+", label: t.stat2Label || "Years of Continuous History", detail: t.stat2Detail || "From Indus Valley to modern era" },
    { icon: MapPin, number: t.stat3Num || "28 States", label: t.stat3Label || "Cultural Regions Mapped", detail: t.stat3Detail || "Comprehensive geographic coverage" },
    { icon: Sparkles, number: t.stat4Num || "100%", label: t.stat4Label || "Open Digital Access", detail: t.stat4Detail || "Free educational & preservation archive" }
  ];

  return (
    <section style={{ padding: '4rem 0', background: 'var(--bg-sand-medium)', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <div 
                key={idx}
                style={{
                  background: 'white',
                  padding: '2rem 1.5rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-light)',
                  boxShadow: 'var(--shadow-sm)',
                  textAlign: 'center'
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  background: 'rgba(200, 90, 23, 0.1)',
                  color: '#C85A17',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem auto'
                }}>
                  <Icon size={24} />
                </div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2.4rem', fontWeight: 700, color: '#C85A17', lineHeight: 1.1, marginBottom: '0.35rem' }}>
                  {st.number}
                </div>
                <div style={{ fontWeight: 700, color: '#2A1E17', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  {st.label}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#6B5E55' }}>
                  {st.detail}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import { ShieldCheck, Cpu, Users, BookOpen, Globe2 } from 'lucide-react';
import { getTranslation } from '../data/translations';

export default function WhyPreservation({ currentLanguage = 'en' }) {
  const t = getTranslation(currentLanguage, 'preservation');

  const pillars = [
    {
      icon: Cpu,
      title: t.pillar1Title || "AI & 3D Laser Digitization",
      description: t.pillar1Desc || "Creating millimeter-accurate 3D point cloud models of ancient temples and stone reliefs to prevent loss from environmental weathering."
    },
    {
      icon: ShieldCheck,
      title: t.pillar2Title || "Preserving Vulnerable Structures",
      description: t.pillar2Desc || "Safeguarding ancient monuments, cave wall frescoes, and wooden chariots from structural degradation through continuous digital monitoring."
    },
    {
      icon: Users,
      title: t.pillar3Title || "Community & Artisan Empowerment",
      description: t.pillar3Desc || "Connecting local handicraft villages (like Pattachitra painters) and traditional performers directly with global heritage travelers."
    },
    {
      icon: BookOpen,
      title: t.pillar4Title || "Educational Heritage Access",
      description: t.pillar4Desc || "Democratizing access to Indian history, dynasty timelines, and temple architecture for students, researchers, and global enthusiasts."
    }
  ];

  return (
    <section style={{ padding: '5rem 0', background: 'var(--bg-dark-royal)', color: 'white', position: 'relative' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag" style={{ background: 'rgba(212, 175, 55, 0.2)', color: '#D4AF37' }}>
            <Globe2 size={15} />
            <span>{t.tag || "MISSION & IMPACT"}</span>
          </div>
          <h2 className="section-title" style={{ color: '#FAF6EE' }}>
            {t.title1 || "Why Digital Preservation"} <span className="text-gradient-gold">{t.title2 || "Matters"}</span>
          </h2>
          <p className="section-subtitle" style={{ color: '#D4C7B8' }}>
            {t.subtitle || "India’s architectural legacy spans thousands of years. Our mission is to bridge ancient wisdom with modern digital conservation."}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '2rem' }}>
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <div 
                key={idx}
                style={{
                  background: 'var(--bg-dark-card)',
                  padding: '2rem',
                  borderRadius: '20px',
                  border: '1px solid var(--border-gold)',
                  boxShadow: 'var(--shadow-md)',
                  transition: 'transform 0.3s ease'
                }}
              >
                <div style={{
                  width: '52px',
                  height: '52px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(200, 90, 23, 0.3))',
                  border: '1px solid #D4AF37',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#D4AF37',
                  marginBottom: '1.25rem'
                }}>
                  <Icon size={26} />
                </div>

                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#FAF6EE', marginBottom: '0.75rem' }}>
                  {pillar.title}
                </h3>

                <p style={{ fontSize: '0.92rem', color: '#D4C7B8', lineHeight: 1.6 }}>
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

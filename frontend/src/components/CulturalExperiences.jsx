import React, { useState } from 'react';
import { Sparkles, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { CULTURAL_EXPERIENCES, CULTURAL_CATEGORIES, getTranslatedCulturalExperience } from '../data/culturalData';
import { getTranslation } from '../data/translations';

const CATEGORY_MAP = {
  "All Categories": { hi: "सभी श्रेणियां", or: "ସମସ୍ତ ଶ୍ରେଣୀ", as: "সকলো শ্ৰেণী", mr: "सर्व श्रेणी", bn: "সকল বিভাগ", pa: "ਸਭ ਸ਼੍ਰੇਣੀਆਂ", gu: "બધી શ્રેણીઓ", kn: "ಎಲ್ಲಾ ವರ್ಗಗಳು", ml: "എല്ലാ വിഭാഗങ്ങളും", ta: "அனைத்து பிரிவுகளும்", te: "అన్ని రకాలు" },
  "Festivals": { hi: "त्यौहार", or: "ପର୍ବପର୍ବାଣି", as: "ଉତ୍ସବ", mr: "सण उत्सव", bn: "উৎসব", pa: "ਤਿਉਹਾਰ", gu: "તહેવારો", kn: "ହಬ್ಬಗಳು", ml: "ഉത്സവങ്ങൾ", ta: "திருவிழாக்கள்", te: "పండుగలు" },
  "Handicrafts & Arts": { hi: "हस्तशिल्प और कलाएं", or: "ହସ୍ତଶିଳ୍ପ ଓ କଳା", as: "ହସ୍ତଶିଳ୍ପ আৰু কলা", mr: "हस्तकला व कला", bn: "হস্তশিল্প ও শিল্প", pa: "ਹਸਤਕਲਾ ਅਤੇ ਕਲਾ", gu: "હસ્તકળા અને કળા", kn: "ହସ୍ତಶಿಲ್ಪ ಮತ್ತು ಕಲೆ", ml: "ഹസ്തകലാ കലകൾ", ta: "கைவினை & கலைகள்", te: "హస్తకళలు & కళలు" },
  "Dance": { hi: "नृत्य", or: "ନୃତ୍ୟ", as: "ନୃତ୍ୟ", mr: "नृत्य", bn: "ନୃତ୍ୟ", pa: "ਨਾਚ", gu: "નૃત્ય", kn: "ನೃತ್ಯ", ml: "നൃത്തം", ta: "நடனம்", te: "నృత్యం" },
  "Music": { hi: "संगीत", or: "ସଙ୍ଗୀତ", as: "ସଂଗୀତ", mr: "संगीत", bn: "সঙ্গীত", pa: "ਸੰਗੀਤ", gu: "સંગીત", kn: "ସଙ୍ଗୀତ", ml: "സംഗീതം", ta: "இசை", te: "సంగీతం" },
  "Culinary Heritage": { hi: "व्यंजन और खानपान", or: "ଖାଦ୍ୟ ପରମ୍ପରା", as: "ଆহাৰ পৰম্পରା", mr: "पाककला वारसा", bn: "রন্ধন ঐতিহ্য", pa: "ਭੋਜਨ ਵਿਰਸਾ", gu: "વાનગી વારસો", kn: "ಪಾಕಪದ್ಧತಿ పరంపರೆ", ml: "ഭക്ഷണ പാരമ്പര്യം", ta: "உணவுப் பாரம்பரியம்", te: "వంటల వారసత్వం" }
};

export default function CulturalExperiences({ currentLanguage = 'en' }) {
  const t = getTranslation(currentLanguage, 'culture');

  const [activeCategory, setActiveCategory] = useState("All Categories");
  const [selectedExperience, setSelectedExperience] = useState(null);

  const ALL_CATEGORY_IDS = [
    "rath-yatra",
    "pattachitra-art",
    "bharatanatyam",
    "carnatic-hindustani-music",
    "hornbill-festival"
  ];

  const rawFiltered = activeCategory === "All Categories"
    ? CULTURAL_EXPERIENCES.filter(exp => ALL_CATEGORY_IDS.includes(exp.id))
    : CULTURAL_EXPERIENCES.filter(exp => exp.category === activeCategory);

  const filteredExperiences = rawFiltered.map(exp => getTranslatedCulturalExperience(exp, currentLanguage));
  const activeModalExp = selectedExperience ? getTranslatedCulturalExperience(selectedExperience, currentLanguage) : null;

  return (
    <section style={{ padding: '4rem 0', background: 'var(--bg-sand-medium)' }}>
      <div className="container">
        <div className="section-header">
          <div className="section-tag">
            <Sparkles size={15} />
            <span>{t.tag || "LIVING HERITAGE & TRADITIONS"}</span>
          </div>
          <h2 className="section-title">{t.title || "Cultural Experiences of India"}</h2>
          <p className="section-subtitle">
            {t.subtitle || "Immerse yourself in grand chariot festivals, ancient raga soundscapes, sacred thali culinary arts, and centuries-old scroll painting."}
          </p>
        </div>

        {/* Category Tabs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
          {CULTURAL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.6rem 1.25rem',
                borderRadius: '9999px',
                border: activeCategory === cat ? '1px solid #C85A17' : '1px solid rgba(200, 90, 23, 0.2)',
                background: activeCategory === cat ? 'linear-gradient(135deg, #C85A17, #D97706)' : 'white',
                color: activeCategory === cat ? 'white' : '#2A1E17',
                fontWeight: 600,
                fontSize: '0.9rem',
                cursor: 'pointer',
                boxShadow: activeCategory === cat ? '0 4px 14px rgba(200, 90, 23, 0.25)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              {CATEGORY_MAP[cat]?.[currentLanguage] || cat}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="heritage-grid">
          {filteredExperiences.map((exp) => (
            <div 
              key={exp.id}
              className="heritage-card"
              onClick={() => setSelectedExperience(exp)}
              style={{ cursor: 'pointer' }}
            >
              <div className="heritage-card-media">
                <img 
                  src={exp.image} 
                  alt={exp.title} 
                  className="heritage-card-img"
                />
                <div className="heritage-card-badges">
                  <span className="badge badge-category">{exp.category}</span>
                </div>
              </div>

              <div className="heritage-card-content">
                <div className="heritage-card-location" style={{ color: '#FFFFFF' }}>
                  <MapPin size={14} color="#FFFFFF" />
                  <span style={{ color: '#FFFFFF' }}>{exp.region}</span>
                </div>

                <h3 className="heritage-card-title" style={{ color: '#FFFFFF' }}>{exp.title}</h3>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#FFFFFF', marginBottom: '0.75rem' }}>
                  <Calendar size={13} color="#FFFFFF" />
                  <span style={{ color: '#FFFFFF' }}>{exp.period}</span>
                </div>

                <p className="heritage-card-desc">{exp.shortSummary}</p>

                <div className="heritage-card-footer">
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#FFFFFF' }}>
                    {exp.category}
                  </span>

                  <button 
                    className="btn btn-outline" 
                    style={{ padding: '0.45rem 1rem', fontSize: '0.85rem', color: '#FFFFFF', borderColor: 'rgba(255, 255, 255, 0.4)' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedExperience(exp);
                    }}
                  >
                    {t.readStory || "Read Story"}
                    <ArrowRight size={14} color="#FFFFFF" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Story Modal */}
        {activeModalExp && (
          <div className="modal-backdrop" onClick={() => setSelectedExperience(null)}>
            <div className="modal-content animate-fade-in" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '750px' }}>
              <div style={{ position: 'relative', height: '300px' }}>
                <img src={activeModalExp.image} alt={activeModalExp.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', bottom: 0, inset: 'auto 0 0 0', padding: '2rem', background: 'linear-gradient(to top, rgba(26, 12, 11, 0.95), transparent)', color: 'white' }}>
                  <span className="badge badge-category" style={{ marginBottom: '0.5rem' }}>{activeModalExp.category}</span>
                  <h2 style={{ fontSize: '2rem', fontFamily: 'var(--font-serif)' }}>{activeModalExp.title}</h2>
                  <div style={{ fontSize: '0.9rem', color: '#D4C7B8' }}>{activeModalExp.region} • {activeModalExp.period}</div>
                </div>
              </div>

              <div style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.25rem', fontFamily: 'var(--font-serif)', color: '#4A1A17', marginBottom: '0.75rem' }}>{t.aboutTradition || "About this Tradition"}</h3>
                <p style={{ color: '#2A1E17', lineHeight: 1.7, fontSize: '0.98rem', marginBottom: '1.5rem' }}>
                  {activeModalExp.description}
                </p>

                <h3 style={{ fontSize: '1.15rem', fontFamily: 'var(--font-serif)', color: '#B45309', marginBottom: '0.75rem' }}>{t.culturalHighlights || "Cultural Highlights"}</h3>
                <ul style={{ paddingLeft: '1.25rem', color: '#6B5E55', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.92rem' }}>
                  {activeModalExp.keyHighlights.map((hl, idx) => (
                    <li key={idx}>{hl}</li>
                  ))}
                </ul>

                <div style={{ marginTop: '2rem', textAlign: 'right' }}>
                  <button className="btn btn-primary" onClick={() => setSelectedExperience(null)}>
                    {t.closeStory || "Close Story"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

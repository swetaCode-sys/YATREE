import { SITE_TRANSLATIONS } from '../data/siteTranslations';

const CATEGORY_TRANSLATIONS = {
  "Temples & Sacred Sites": {
    hi: "मंदिर और पवित्र स्थल",
    or: "ମନ୍ଦିର ଓ ପବିତ୍ର ପୀଠ",
    mr: "मंदिरे व पवित्र स्थळे",
    bn: "মন্দির ও পবিত্র স্থান",
    ta: "கோவில்கள் & புனித தலங்கள்",
    te: "దేవాలయాలు & పవిత్ర స్థలాలు",
    gu: "મંદિરો અને પવિત્ર સ્થાનો",
    kn: "ದೇವಾಲಯಗಳು ಮತ್ತು ಪವಿತ್ರ ಸ್ಥಳಗಳು",
    ml: "ക്ഷേത്രങ്ങളും പുണ്യസ്ഥലങ്ങളും",
    pa: "ਮੰਦਰ ਅਤੇ ਪਵਿੱਤਰ ਸਥਾਨ",
    ur: "مندر اور مقدس مقامات"
  },
  "Forts & Palaces": {
    hi: "किले और राजमहल",
    or: "ଦୁର୍ଗ ଓ ରାଜପ୍ରାସାଦ",
    mr: "किल्ले व राजवाडे",
    bn: "দুর্গ ও রাজপ্রাসাদ",
    ta: "கோட்டைகள் & அரண்மனைகள்",
    te: "కోటలు & రాజప్రసాదాలు",
    gu: "કિલ્લાઓ અને રાજમહેલો",
    kn: "ಕೋಟೆಗಳು ಮತ್ತು ಅರಮನೆಗಳು",
    ml: "കോട്ടകളും കൊട്ടാരങ്ങളും",
    pa: "ਕਿਲ੍ਹੇ ਅਤੇ ਮਹਿਲ",
    ur: "قلعے اور محل"
  },
  "Cave Architecture": {
    hi: "गुफा वास्तुकला",
    or: "ଗୁମ୍ଫା ସ୍ଥାପତ୍ୟ",
    mr: "गुंफा वास्तुकला",
    bn: "গুহা স্থাপত্য",
    ta: "குகைக் கட்டிடக்கலை",
    te: "గుహ వాస్తుశిల్పం",
    gu: "ગુફા વાસ્તુશિલ્પ",
    kn: "ಗುಹೆ ವಾಸ್ತುಶಿಲ್ಪ",
    ml: "ഗുഹാ വാസ്തുവിദ്യ",
    pa: "ਗੁਫਾ ਵਾਸਤੂਕਲਾ",
    ur: "غار کا فن تعمیر"
  },
  "Classical Monuments": {
    hi: "शास्त्रीय स्मारक",
    or: "ଶାସ୍ତ୍ରୀୟ କୀର୍ତ୍ତିରାଜି",
    mr: "शास्त्रीय स्मारके",
    bn: "ধ্রুপদী স্মারক",
    ta: "செம்மொழிச் சின்னங்கள்",
    te: "ప్రాచీన కట్టడాలు",
    gu: "પ્રાચીન સ્મારકો",
    kn: "ಪ್ರಾಚೀನ ಸ್ಮಾರಕಗಳು",
    ml: "ക്ലാസിക്കൽ സ്മാരകങ്ങൾ",
    pa: "ਸ਼ਾਸਤਰੀ ਸਮਾਰਕ",
    ur: "کلاسیکی یادگاریں"
  }
};

/**
 * Returns a translated copy of a heritage site object based on the currentLanguage code.
 * Falls back gracefully to original English values if a translation field is omitted.
 */
export function getTranslatedSite(site, langCode = 'en') {
  if (!site) return null;
  if (!langCode || langCode === 'en') return site;

  const translation = SITE_TRANSLATIONS[site.id]?.[langCode] || {};
  const translatedCategory = CATEGORY_TRANSLATIONS[site.category]?.[langCode] || site.category;

  return {
    ...site,
    category: translation.category || translatedCategory,
    name: translation.name || site.name,
    location: translation.location || site.location,
    shortDescription: translation.shortDescription || site.shortDescription,
    fullDescription: translation.fullDescription || site.fullDescription,
    historicalSignificance: translation.historicalSignificance || site.historicalSignificance,
    architectureStyle: translation.architectureStyle || site.architectureStyle,
    rulerDynasty: translation.rulerDynasty || site.rulerDynasty,
    builtCentury: translation.builtCentury || site.builtCentury,
    importantFacts: translation.importantFacts || site.importantFacts,
    architecturalHighlights: translation.architecturalHighlights || site.architecturalHighlights,
    timeline: translation.timeline || site.timeline,
    nearbyAttractions: translation.nearbyAttractions || site.nearbyAttractions,
    visitInfo: {
      ...site.visitInfo,
      ...(translation.visitInfo || {})
    },
    marketplace: translation.marketplace || site.marketplace,
    food: translation.food || site.food,
    accessibility: translation.accessibility || site.accessibility,
    verifiedSources: translation.verifiedSources || site.verifiedSources,
    crowdStatus: site.crowdStatus ? {
      ...site.crowdStatus,
      ...(translation.crowdStatus || {})
    } : undefined
  };
}

export async function fetchSupportedLanguages() {
  try {
    const res = await fetch("/api/translator/languages");
    if (!res.ok) return getDefaultLanguages();
    const data = await res.json();
    return data.languages || getDefaultLanguages();
  } catch (err) {
    return getDefaultLanguages();
  }
}

export async function fetchTourismTerms() {
  try {
    const res = await fetch("/api/translator/terms");
    if (!res.ok) return {};
    const data = await res.json();
    return data.terms || {};
  } catch (err) {
    return {};
  }
}

export async function processConversationTurn(
  sourceLanguage,
  targetLanguage,
  text,
  audioBase64,
  audioMimeType
) {
  try {
    const res = await fetch("/api/translator/conversation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        audio_base64: audioBase64,
        audio_mime_type: audioMimeType,
        source_language: sourceLanguage,
        target_language: targetLanguage,
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      return {
        success: false,
        error: errJson.detail || `Server error (${res.status})`,
      };
    }

    const data = await res.json();
    return {
      success: true,
      sourceTranscript: data.sourceTranscript || text || "",
      translatedText: data.translatedText || "",
      normalizedText: data.normalizedText || data.translatedText || "",
      ttsAudioBase64: data.ttsAudioBase64,
      ttsAudioMimeType: data.ttsAudioMimeType || "audio/wav",
      providerUsed: data.providerUsed || "Sarvam AI",
    };
  } catch (err) {
    console.error("[CONVERSATION TURN ERROR]:", err);
    return {
      success: false,
      error: "Translation network error. Please try again.",
    };
  }
}

export async function translateText(text, sourceLanguage, targetLanguage) {
  try {
    const res = await fetch("/api/translator/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        source_language: sourceLanguage,
        target_language: targetLanguage,
      }),
    });

    if (!res.ok) {
      throw new Error(`Translation status (${res.status})`);
    }

    return await res.json();
  } catch (err) {
    console.error("[TRANSLATE TEXT ERROR]:", err);
    throw err;
  }
}

export async function playTtsAudio(audioBase64, mimeType = "audio/wav", fallbackText = "", languageCode = "en-IN") {
  if (audioBase64) {
    return new Promise((resolve) => {
      try {
        const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
        audio.onended = () => resolve();
        audio.onerror = () => {
          fallbackSpeechSynthesis(fallbackText, languageCode).then(resolve);
        };
        audio.play().catch(() => {
          fallbackSpeechSynthesis(fallbackText, languageCode).then(resolve);
        });
      } catch (err) {
        fallbackSpeechSynthesis(fallbackText, languageCode).then(resolve);
      }
    });
  } else if (fallbackText) {
    return fallbackSpeechSynthesis(fallbackText, languageCode);
  }
}

function fallbackSpeechSynthesis(text, langCode) {
  return new Promise((resolve) => {
    if (!("speechSynthesis" in window) || !text) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode || "en-IN";
    utterance.rate = 0.95;

    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();

    window.speechSynthesis.speak(utterance);
  });
}

function getDefaultLanguages() {
  return [
    { code: "hi-IN", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
    { code: "en-IN", name: "English", nativeName: "English", flag: "🇬🇧" },
    { code: "or-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳" },
    { code: "bn-IN", name: "Bengali", nativeName: "বাংলা", flag: "🇮🇳" },
    { code: "ta-IN", name: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳" },
    { code: "te-IN", name: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳" },
    { code: "kn-IN", name: "Kannada", nativeName: "କନ୍ନଡ", flag: "🇮🇳" },
    { code: "ml-IN", name: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳" },
    { code: "mr-IN", name: "Marathi", nativeName: "ମରାଠୀ", flag: "🇮🇳" },
    { code: "gu-IN", name: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳" },
    { code: "pa-IN", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳" },
    { code: "as-IN", name: "Assamese", nativeName: "অসমীয়া", flag: "🇮🇳" },
    { code: "ur-IN", name: "Urdu", nativeName: "اردو", flag: "🇮🇳" },
  ];
}

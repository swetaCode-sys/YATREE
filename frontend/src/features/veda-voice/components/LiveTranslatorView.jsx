import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  ArrowRightLeft,
  Volume2,
  Trash2,
  Sparkles,
  BookOpen,
  AlertCircle,
  Copy,
  Check,
  RotateCcw,
  Bot,
} from 'lucide-react';
import {
  fetchSupportedLanguages,
  fetchTourismTerms,
  processConversationTurn,
  playTtsAudio,
  translateText,
} from '../services/vedaVoiceService';
import { AudioRecorder } from '../utils/audioRecorder';
import { normalizeEnglishText } from '../utils/textNormalizer';
import { MicrophoneButton } from './MicrophoneButton';

export const LiveTranslatorView = ({ onSwitchToCopilot }) => {
  // Languages & State
  const [languages, setLanguages] = useState([]);
  const [langA, setLangA] = useState('hi-IN');
  const [langB, setLangB] = useState('en-IN');
  const [activeSpeaker, setActiveSpeaker] = useState('Person A');

  const [state, setState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState(null);

  // Live Transcripts
  const [sourceTranscript, setSourceTranscript] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [normalizedText, setNormalizedText] = useState('');
  const [lastAudioBase64, setLastAudioBase64] = useState(null);

  // Manual Input Fallback
  const [manualText, setManualText] = useState('');

  // Tourism Dictionary & History
  const [terms, setTerms] = useState({});
  const [history, setHistory] = useState([]);
  const [copiedId, setCopiedId] = useState(null);

  // Audio Recorder & Execution Refs
  const recorderRef = useRef(null);
  const isRecordingRef = useRef(false);

  // Load Metadata
  useEffect(() => {
    fetchSupportedLanguages().then((langs) => {
      if (langs && langs.length > 0) setLanguages(langs);
    });
  }, []);

  // Determine Source and Target Language based on Active Speaker
  const currentSourceLang = activeSpeaker === 'Person A' ? langA : langB;
  const currentTargetLang = activeSpeaker === 'Person A' ? langB : langA;

  const currentSourceInfo = languages.find((l) => l.code === currentSourceLang) || {
    flag: '🇮🇳',
    name: currentSourceLang,
  };
  const currentTargetInfo = languages.find((l) => l.code === currentTargetLang) || {
    flag: '🇬🇧',
    name: currentTargetLang,
  };

  // Swap Languages Handler
  const handleSwapLanguages = () => {
    const temp = langA;
    setLangA(langB);
    setLangB(temp);
  };

  // Start Mic Recording
  const startListening = async () => {
    if (isRecordingRef.current) return;
    setErrorMessage(null);
    try {
      if (!recorderRef.current) {
        recorderRef.current = new AudioRecorder();
      }
      isRecordingRef.current = true;
      await recorderRef.current.start();
      setState('listening');
    } catch (err) {
      isRecordingRef.current = false;
      console.error('Microphone start error:', err);
      setState('error');
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access in your browser settings.'
          : 'Could not access microphone. Please check your audio recording device.'
      );
    }
  };

  // Stop Mic Recording and Run Translation Turn
  const stopListeningAndProcess = async () => {
    if (!recorderRef.current || !isRecordingRef.current) return;
    isRecordingRef.current = false;

    try {
      setState('transcribing');
      const { base64, mimeType } = await recorderRef.current.stop();

      setState('translating');
      const turnResult = await processConversationTurn(
        currentSourceLang,
        currentTargetLang,
        undefined,
        base64,
        mimeType
      );

      if (turnResult && turnResult.success) {
        setSourceTranscript(turnResult.sourceTranscript || '');
        setTranslatedText(turnResult.translatedText || '');
        setNormalizedText(turnResult.normalizedText || turnResult.translatedText || '');
        setLastAudioBase64(turnResult.ttsAudioBase64 || null);

        // Add Turn to Session History
        const newTurn = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          speaker: activeSpeaker,
          sourceLanguage: currentSourceLang,
          targetLanguage: currentTargetLang,
          sourceTranscript: turnResult.sourceTranscript,
          translatedText: turnResult.translatedText,
          normalizedText: turnResult.normalizedText || turnResult.translatedText,
          audioBase64: turnResult.ttsAudioBase64,
          providerUsed: turnResult.providerUsed,
        };
        setHistory((prev) => [newTurn, ...prev]);

        // Automatically Play TTS Audio if available
        if (turnResult.ttsAudioBase64) {
          setState('speaking');
          await playTtsAudio(turnResult.ttsAudioBase64, turnResult.ttsAudioMimeType || 'audio/wav', turnResult.translatedText, currentTargetLang);
        }

        setState('idle');
      } else {
        setState('error');
        const userMsg = turnResult?.error || turnResult?.translatedText || 'Speech recognition or translation failed.';
        setErrorMessage(userMsg);
      }
    } catch (err) {
      console.error('Processing error:', err);
      setState('error');
      setErrorMessage('Translation processing failed. Please try again.');
    }
  };

  // Execute Manual Text Translation
  const handleManualTranslate = async () => {
    if (!manualText.trim()) return;
    setErrorMessage(null);
    setState('translating');

    try {
      const turnResult = await processConversationTurn(
        currentSourceLang,
        currentTargetLang,
        manualText.trim(),
        undefined
      );

      if (turnResult && turnResult.success) {
        setSourceTranscript(turnResult.sourceTranscript || manualText);
        setTranslatedText(turnResult.translatedText || '');
        setNormalizedText(turnResult.normalizedText || turnResult.translatedText || '');
        setLastAudioBase64(turnResult.ttsAudioBase64 || null);

        const newTurn = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          speaker: activeSpeaker,
          sourceLanguage: currentSourceLang,
          targetLanguage: currentTargetLang,
          sourceTranscript: turnResult.sourceTranscript || manualText,
          translatedText: turnResult.translatedText,
          normalizedText: turnResult.normalizedText || turnResult.translatedText,
          audioBase64: turnResult.ttsAudioBase64,
          providerUsed: turnResult.providerUsed,
        };
        setHistory((prev) => [newTurn, ...prev]);

        if (turnResult.ttsAudioBase64) {
          setState('speaking');
          await playTtsAudio(turnResult.ttsAudioBase64, turnResult.ttsAudioMimeType || 'audio/wav', turnResult.translatedText, currentTargetLang);
        }
        setState('idle');
        setManualText('');
      } else {
        setState('error');
        setErrorMessage('Manual text translation failed.');
      }
    } catch (err) {
      setState('error');
      setErrorMessage('Translation error occurred.');
    }
  };

  // Replay TTS Audio
  const handlePlayAudio = async (base64Audio) => {
    const audioToPlay = base64Audio || lastAudioBase64;
    if (!audioToPlay && !normalizedText && !translatedText) return;

    try {
      setState('speaking');
      await playTtsAudio(audioToPlay, 'audio/wav', normalizedText || translatedText, currentTargetLang);
      setState('idle');
    } catch (err) {
      console.error('Audio playback failed:', err);
      setState('idle');
    }
  };

  // Copy helper
  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div style={{ maxWidth: "1050px", margin: "0 auto", padding: "1.5rem 1rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* 1. Header Banner */}
      <div style={{ background: "linear-gradient(135deg, rgba(26, 12, 11, 0.95), rgba(74, 26, 23, 0.95))", border: "1px solid rgba(212, 175, 55, 0.35)", borderRadius: "20px", padding: "1.5rem 1.75rem", boxShadow: "0 12px 32px rgba(0,0,0,0.5)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#D4AF37", fontWeight: 800, fontSize: "0.8rem", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
              <Sparkles size={16} />
              <span>Real-Time Two-Way Conversation Mode</span>
            </div>
            <h1 style={{ margin: 0, fontSize: "2rem", fontFamily: "var(--font-serif, serif)", color: "#FAF6EE", fontWeight: 800 }}>
              LIVE TRANSLATOR
            </h1>
            <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#D4C7B8" }}>
              Instant voice translation between Indian languages & English with Sarvam AI.
            </p>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {onSwitchToCopilot && (
              <button
                onClick={onSwitchToCopilot}
                style={{
                  background: "rgba(200, 90, 23, 0.2)",
                  border: "1px solid #C85A17",
                  color: "#FFD700",
                  padding: "8px 16px",
                  borderRadius: "12px",
                  fontSize: "0.82rem",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Bot size={16} />
                <span>Switch to Voice Copilot</span>
              </button>
            )}

            <div style={{ background: "rgba(0, 0, 0, 0.4)", padding: "6px 12px", borderRadius: "10px", border: "1px solid rgba(212, 175, 55, 0.3)", fontSize: "0.78rem", fontWeight: 700, color: "#FFD700" }}>
              Two-Way Active
            </div>
          </div>
        </div>
      </div>

      {/* 2. Error Alert Banner */}
      {errorMessage && (
        <div style={{ background: "rgba(239, 68, 68, 0.15)", border: "1px solid #ef4444", color: "#f87171", padding: 14, borderRadius: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} style={{ background: "none", border: "none", color: "#FAF6EE", cursor: "pointer", fontWeight: 700, fontSize: "0.8rem" }}>
            Dismiss
          </button>
        </div>
      )}

      {/* 3. Language Selector & Large Swap Languages Button */}
      <div style={{ background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(212, 175, 55, 0.25)", borderRadius: "18px", padding: "1.25rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, alignItems: "center" }}>
          {/* Person A Language Select */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: 800, color: "#D4C7B8", textTransform: "uppercase" }}>
                PERSON A LANGUAGE
              </label>
              {activeSpeaker === 'Person A' && (
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#FFD700", background: "rgba(212, 175, 55, 0.2)", padding: "2px 6px", borderRadius: 6, border: "1px solid rgba(212, 175, 55, 0.4)" }}>
                  Speaking Now
                </span>
              )}
            </div>
            <select
              value={langA}
              onChange={(e) => setLangA(e.target.value)}
              style={{ background: "#2A1E17", color: "#FAF6EE", border: "1px solid rgba(212, 175, 55, 0.4)", borderRadius: 10, padding: "10px 12px", fontSize: "0.9rem", fontWeight: 700, outline: "none" }}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", paddingTop: 16 }}>
            <button
              onClick={handleSwapLanguages}
              style={{ background: "linear-gradient(135deg, #D4AF37, #F59E0B)", border: "none", borderRadius: "50%", width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center", color: "#1A0C0B", cursor: "pointer", boxShadow: "0 4px 12px rgba(0,0,0,0.3)" }}
              title="Swap Languages"
            >
              <ArrowRightLeft size={18} />
            </button>
          </div>

          {/* Person B Language Select */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: 800, color: "#D4C7B8", textTransform: "uppercase" }}>
                PERSON B LANGUAGE
              </label>
              {activeSpeaker === 'Person B' && (
                <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "#FFD700", background: "rgba(212, 175, 55, 0.2)", padding: "2px 6px", borderRadius: 6, border: "1px solid rgba(212, 175, 55, 0.4)" }}>
                  Speaking Now
                </span>
              )}
            </div>
            <select
              value={langB}
              onChange={(e) => setLangB(e.target.value)}
              style={{ background: "#2A1E17", color: "#FAF6EE", border: "1px solid rgba(212, 175, 55, 0.4)", borderRadius: 10, padding: "10px 12px", fontSize: "0.9rem", fontWeight: 700, outline: "none" }}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.name} ({l.nativeName})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Speaker Toggle */}
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <span style={{ fontSize: "0.8rem", color: "#D4C7B8", fontWeight: 600 }}>
            Active Speaker Selection:
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => setActiveSpeaker('Person A')}
              style={{ padding: "6px 14px", borderRadius: 8, border: activeSpeaker === 'Person A' ? "1px solid #D4AF37" : "1px solid rgba(255,255,255,0.1)", background: activeSpeaker === 'Person A' ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent", color: activeSpeaker === 'Person A' ? "#1A0C0B" : "#D4C7B8", fontWeight: 800, fontSize: "0.78rem", cursor: "pointer" }}
            >
              Person A ({languages.find((l) => l.code === langA)?.name || 'Language A'})
            </button>
            <button
              onClick={() => setActiveSpeaker('Person B')}
              style={{ padding: "6px 14px", borderRadius: 8, border: activeSpeaker === 'Person B' ? "1px solid #D4AF37" : "1px solid rgba(255,255,255,0.1)", background: activeSpeaker === 'Person B' ? "linear-gradient(135deg, #D4AF37, #F59E0B)" : "transparent", color: activeSpeaker === 'Person B' ? "#1A0C0B" : "#D4C7B8", fontWeight: 800, fontSize: "0.78rem", cursor: "pointer" }}
            >
              Person B ({languages.find((l) => l.code === langB)?.name || 'Language B'})
            </button>
          </div>
        </div>
      </div>

      {/* 4. Real-time UX State Indicator & Recording Microphone Controls */}
      <div style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(212, 175, 55, 0.25)", borderRadius: "24px", padding: "2.25rem 1.5rem", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.4)", padding: "6px 16px", borderRadius: 9999, border: "1px solid rgba(212, 175, 55, 0.3)", marginBottom: 20 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: state === 'listening' ? '#ef4444' : state === 'speaking' ? '#4ade80' : '#D4AF37' }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 800, textTransform: "uppercase", color: "#FAF6EE" }}>
            {state === 'listening' && '🎤 Listening to speech...'}
            {state === 'transcribing' && '📝 Transcribing speech to text...'}
            {state === 'translating' && '🌐 Translating to target language...'}
            {state === 'speaking' && '🔊 Speaking translated audio...'}
            {state === 'idle' && 'READY TO TRANSLATE'}
            {state === 'error' && 'NOTICE / STANDBY'}
          </span>
        </div>

        <MicrophoneButton
          state={state}
          onStart={startListening}
          onStop={stopListeningAndProcess}
          sourceLangName={currentSourceInfo.name}
          sourceLangFlag={currentSourceInfo.flag}
          targetLangName={currentTargetInfo.name}
          targetLangFlag={currentTargetInfo.flag}
        />

        {/* Manual Input Fallback */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,0.08)", maxWidth: "600px", margin: "20px auto 0", display: "flex", gap: 8 }}>
          <input
            type="text"
            placeholder={`Or type text in ${currentSourceInfo.name}...`}
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleManualTranslate()}
            style={{ flex: 1, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(212, 175, 55, 0.3)", borderRadius: 10, padding: "8px 12px", color: "#FAF6EE", fontSize: "0.85rem", outline: "none" }}
          />
          <button
            onClick={handleManualTranslate}
            disabled={!manualText.trim() || state !== 'idle'}
            style={{ background: "linear-gradient(135deg, #C85A17, #9A3412)", color: "#FAF6EE", border: "none", borderRadius: 10, padding: "8px 16px", fontWeight: 800, fontSize: "0.82rem", cursor: "pointer" }}
          >
            Translate
          </button>
        </div>
      </div>

      {/* 5. Real-Time Transcript Display Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
        {/* Source Transcript */}
        <div style={{ background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(212, 175, 55, 0.25)", borderRadius: "18px", padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "160px" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#D4C7B8", textTransform: "uppercase" }}>{currentSourceInfo.flag} SOURCE TRANSCRIPT</span>
              <span style={{ fontSize: "0.75rem", color: "#FFD700", fontWeight: 700 }}>{currentSourceInfo.name}</span>
            </div>
            <div style={{ fontSize: "1.05rem", color: "#FAF6EE", minHeight: "60px", lineHeight: 1.5 }}>
              {sourceTranscript || <span style={{ color: "#6B5E55", fontStyle: "italic", fontSize: "0.9rem" }}>Spoken transcript will appear here...</span>}
            </div>
          </div>
          {sourceTranscript && (
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
              <button onClick={() => handleCopyText(sourceTranscript, 'source')} style={{ background: "none", border: "none", color: "#D4C7B8", cursor: "pointer", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 4 }}>
                {copiedId === 'source' ? <Check size={14} color="#4ade80" /> : <Copy size={14} />}
                <span>{copiedId === 'source' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Translated Output */}
        <div style={{ background: "linear-gradient(135deg, rgba(200, 90, 23, 0.15), rgba(212, 175, 55, 0.12))", border: "1.5px solid #D4AF37", borderRadius: "18px", padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between", minHeight: "160px" }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: "0.78rem", fontWeight: 800, color: "#FFD700", textTransform: "uppercase" }}>{currentTargetInfo.flag} TRANSLATED OUTPUT</span>
              <span style={{ fontSize: "0.75rem", color: "#FFD700", fontWeight: 700 }}>{currentTargetInfo.name}</span>
            </div>
            <div style={{ fontSize: "1.15rem", color: "#FAF6EE", fontWeight: 700, minHeight: "60px", lineHeight: 1.5 }}>
              {normalizedText || translatedText || <span style={{ color: "#8C7B70", fontStyle: "italic", fontSize: "0.9rem", fontWeight: 400 }}>Translated result will appear here...</span>}
            </div>
          </div>
          {(normalizedText || translatedText) && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
              <button onClick={() => handlePlayAudio()} style={{ background: "linear-gradient(135deg, #D4AF37, #F59E0B)", color: "#1A0C0B", border: "none", borderRadius: "8px", padding: "6px 12px", fontWeight: 800, fontSize: "0.8rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
                <Volume2 size={15} /> <span>Play Translation</span>
              </button>
              <button onClick={() => handleCopyText(normalizedText || translatedText, 'target')} style={{ background: "none", border: "none", color: "#D4C7B8", cursor: "pointer", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 4 }}>
                {copiedId === 'target' ? <Check size={14} color="#4ade80" /> : <Copy size={14} />}
                <span>{copiedId === 'target' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 6. Conversation History Log */}
      <div style={{ background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(212, 175, 55, 0.25)", borderRadius: "20px", padding: "1.25rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.08)", paddingBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 800, color: "#FAF6EE" }}>
            CONVERSATION HISTORY ({history.length})
          </h3>
          {history.length > 0 && (
            <button onClick={() => setHistory([])} style={{ background: "none", border: "none", color: "#f87171", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
              <Trash2 size={14} /> <span>Clear History</span>
            </button>
          )}
        </div>
        {history.length === 0 ? (
          <div style={{ textAlign: "center", color: "#D4C7B8", padding: 20, fontSize: "0.85rem" }}>
            No translation history yet. Start speaking to record conversation turns.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 300, overflowY: "auto" }}>
            {history.map((turn) => (
              <div key={turn.id} style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(212,175,55,0.2)", borderRadius: 12, padding: 12, fontSize: "0.82rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", color: "#D4C7B8", marginBottom: 6 }}>
                  <span><strong style={{ color: "#FFD700" }}>{turn.speaker}</strong> • {turn.timestamp}</span>
                  {turn.audioBase64 && (
                    <button onClick={() => playTtsAudio(turn.audioBase64, 'audio/wav', turn.normalizedText || turn.translatedText)} style={{ background: "none", border: "none", color: "#4ade80", cursor: "pointer", fontWeight: 700 }}>
                      🔊 Replay
                    </button>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <div><strong style={{ color: "#D4C7B8" }}>Source:</strong> {turn.sourceTranscript}</div>
                  <div><strong style={{ color: "#4ade80" }}>Translation:</strong> {turn.normalizedText || turn.translatedText}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

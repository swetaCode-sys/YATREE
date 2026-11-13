import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MessageSquare, X, Send, Mic, MicOff, Bot, User, Loader2, Compass, Maximize2, Minimize2, Volume2, RotateCcw, AlertCircle } from 'lucide-react';
import { getTranslation } from '../data/translations';
import { sendCanonicalMessage } from '../services/chatPipeline';
import { startAudioRecording, stopAudioRecording, transcribeAudio } from '../services/speechService';
import VedaStandaloneProduct from './VedaStandaloneProduct';
import VedaMessage from './veda/VedaMessage';

export default function AIAssistant({ currentLanguage = 'en', setToast, onNavigate, selectedSite = null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  // Mic state machine: 'IDLE' | 'REQUESTING' | 'LISTENING' | 'PROCESSING' | 'SPEAKING' | 'ERROR'
  const [micState, setMicState] = useState('IDLE');
  const [micErrorMessage, setMicErrorMessage] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  
  const messagesEndRef = useRef(null);
  const activeAudioRef = useRef(null);

  const t = getTranslation(currentLanguage, 'aiAssistant');
  const targetLangCode = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'or' ? 'or-IN' : 'en-IN';

  // Initialize initial greeting when component mounts or selectedSite changes
  useEffect(() => {
    let text = t.greeting || "Namaste! I am your Ask VEDA AI Guide. Ask me anything about India's ancient monuments, temple architecture, travel tips, or digital preservation!";
    if (selectedSite?.name) {
      text = `Namaste! I see you are viewing **${selectedSite.name}** (${selectedSite.location || ''}). Ask me anything about its history, ruler dynasty, architectural features, or best visiting times!`;
    }
    setMessages([
      {
        id: 'msg_welcome',
        sender: 'bot',
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [currentLanguage, selectedSite]);

  // Auto-scroll message list to bottom
  useEffect(() => {
    if (isOpen && !isMaximized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping, micState, isMaximized]);

  // Helper to play Sarvam TTS Audio response
  const playSarvamTtsAudio = async (textToSpeak) => {
    try {
      console.log('[TTS] Sarvam Bulbul v3');
      setMicState('SPEAKING');

      const res = await fetch('/api/translator/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToSpeak,
          target_language: targetLangCode
        })
      });

      if (!res.ok) {
        setMicState('IDLE');
        return;
      }

      const data = await res.json();
      if (data.success && data.audioBase64) {
        console.log('[AUDIO] Playback started');
        const audio = new Audio(`data:${data.audioMimeType || 'audio/wav'};base64,${data.audioBase64}`);
        activeAudioRef.current = audio;
        
        audio.onended = () => {
          setMicState('IDLE');
          activeAudioRef.current = null;
        };
        audio.onerror = () => {
          setMicState('IDLE');
          activeAudioRef.current = null;
        };

        await audio.play().catch((err) => {
          console.warn("[AUDIO] Playback prevented:", err.message);
          setMicState('IDLE');
        });
      } else {
        setMicState('IDLE');
      }
    } catch (err) {
      console.warn("[TTS ERROR]:", err.message);
      setMicState('IDLE');
    }
  };

  const handleSend = async (textToSend, isVoiceQuery = false) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isTyping) return;

    const userMsg = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsTyping(true);

    try {
      console.log('[LLM] Processing request');
      const activeContext = {
        destination: selectedSite?.name ? `${selectedSite.name}, ${selectedSite.location || ''}` : 'Konark, Odisha'
      };

      const response = await sendCanonicalMessage({
        message: text,
        conversation: messages,
        context: activeContext
      });

      if (response.success) {
        const botMsgText = response.message;
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_bot_${Date.now()}`,
            sender: 'bot',
            text: botMsgText,
            responseData: response,
            isInterrupted: response.isInterrupted || false,
            generationStatus: response.generationStatus || 'completed',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);

        if (isVoiceQuery) {
          await playSarvamTtsAudio(botMsgText);
        }
      } else {
        throw new Error(response.message || 'API failure');
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'bot',
          isError: true,
          text: t.errorResponse || "I am having trouble connecting right now. Please try asking again!",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setMicState('IDLE');
    } finally {
      setIsTyping(false);
    }
  };

  const handleMicClick = async () => {
    // If speaking, stop playback
    if (micState === 'SPEAKING' && activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
      setMicState('IDLE');
      return;
    }

    // If currently listening, stop recording and process STT
    if (micState === 'LISTENING') {
      setMicState('PROCESSING');
      try {
        const audioBlob = await stopAudioRecording();
        setToast && setToast({ message: "Transcribing your voice query with Sarvam STT...", type: 'info' });
        
        const transcribedText = await transcribeAudio(audioBlob, targetLangCode);
        if (transcribedText) {
          setInputMessage(transcribedText);
          handleSend(transcribedText, true);
        } else {
          throw new Error("Voice input could not be processed. Please try again.");
        }
      } catch (err) {
        console.error("[STT Error]:", err.message);
        setMicState('ERROR');
        setMicErrorMessage(err.message || "Voice input could not be processed. Please try again.");
        setToast && setToast({ message: err.message || "Voice input could not be processed. Please try again.", type: 'warning' });
      }
      return;
    }

    // Otherwise, start recording session
    setMicErrorMessage('');
    setMicState('REQUESTING');

    try {
      await startAudioRecording();
      setMicState('LISTENING');
      setToast && setToast({ message: "Listening... Speak your query clearly.", type: 'info' });
    } catch (err) {
      console.error("[MIC Error]:", err.message);
      setMicState('ERROR');
      setMicErrorMessage(err.message || "Microphone access was denied. Please allow microphone access and try again.");
      setToast && setToast({ message: err.message || "Microphone access was denied.", type: 'warning' });
    }
  };

  const handleStopListening = async () => {
    if (micState === 'LISTENING') {
      try { await stopAudioRecording(); } catch (e) {}
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    setMicState('IDLE');
    setMicErrorMessage('');
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const suggestedQueries = selectedSite?.name ? [
    `Who built ${selectedSite.name}?`,
    `Best time to visit ${selectedSite.name}?`,
    `Tell me about ${selectedSite.name} architecture.`
  ] : [
    t.suggest1 || "Best time to visit Konark Sun Temple?",
    t.suggest2 || "How do I use the Interactive Map?",
    t.suggest3 || "Tell me about 3D Digital Preservation."
  ];

  return (
    <>
      {/* Maximized Full AI Workspace Overlay */}
      {isMaximized && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 99999,
          background: 'var(--bg-sand-light, #FDFBF7)',
          overflowY: 'auto'
        }}>
          <div style={{
            position: 'fixed',
            top: '16px',
            right: '24px',
            zIndex: 100000,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <button
              onClick={() => setIsMaximized(false)}
              className="btn btn-outline"
              style={{
                background: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontWeight: 700
              }}
            >
              <Minimize2 size={16} /> Minimize to Floating Panel
            </button>
            <button
              onClick={() => { setIsMaximized(false); setIsOpen(false); }}
              className="btn"
              style={{
                background: '#4A1A17',
                color: '#FFFFFF',
                borderRadius: '50%',
                width: '38px',
                height: '38px',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}
            >
              <X size={20} />
            </button>
          </div>

          <VedaStandaloneProduct 
            initialSite={selectedSite} 
            onMinimize={() => setIsMaximized(false)} 
          />
        </div>
      )}

      {/* Floating Action Button (FAB) at Bottom-Right */}
      {!isMaximized && (
        <button
          className="ai-fab-button scan-monument-btn"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={t.toggleAssistant || "Ask VEDA AI"}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 999,
            padding: isOpen ? '0.75rem' : '0.65rem 1.15rem',
            borderRadius: '9999px',
            background: 'linear-gradient(135deg, #1A0C0B, #4A1A17)',
            color: '#FFD700',
            border: '1.5px solid #D4AF37',
            display: 'flex',
            alignItems: 'center',
            gap: '0.55rem',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(74, 26, 23, 0.4)',
            fontWeight: 700,
            fontSize: '0.9rem',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        >
          {isOpen ? (
            <X size={22} />
          ) : (
            <>
              <Sparkles size={20} style={{ color: '#FFD700' }} />
              <span>Ask VEDA AI</span>
            </>
          )}
        </button>
      )}

      {/* Floating Chat Drawer Panel */}
      {isOpen && !isMaximized && (
        <div
          className="ai-chat-panel sm-modal-card"
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '24px',
            zIndex: 998,
            width: '420px',
            maxWidth: 'calc(100vw - 32px)',
            height: '560px',
            maxHeight: 'calc(100vh - 120px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header Bar with Maximize Toggle */}
          <div className="sm-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="sm-header-brand">
              <div className="sm-header-icon">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="sm-header-title">{t.title || "Ask VEDA AI"}</h3>
                <p className="sm-header-sub">{selectedSite?.name ? `Context: ${selectedSite.name}` : (t.subtitle || "Heritage & Travel Intelligence")}</p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <button
                className="sm-close-btn"
                onClick={() => setIsMaximized(true)}
                title="Maximize into Full AI Workspace & Travel Planner"
                aria-label="Maximize to Full Workspace"
                style={{ padding: '0.35rem', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: 'none', cursor: 'pointer' }}
              >
                <Maximize2 size={16} />
              </button>
              <button
                className="sm-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label={t.closeAssistant || "Close Assistant"}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Chat Messages Scroll Container */}
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', background: 'var(--bg-sand-light, #FDFBF7)', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {messages.map((msg) => (
              <VedaMessage 
                key={msg.id} 
                msg={msg} 
                onCopy={handleCopy} 
                copiedId={copiedId} 
                onSendQuickAction={(txt) => handleSend(txt)}
              />
            ))}

            {/* Typing / Processing Indicator */}
            {isTyping && (
              <div style={{ display: 'flex', gap: '0.55rem', alignSelf: 'flex-start', alignItems: 'center' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#4A1A17', color: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Bot size={16} />
                </div>
                <div style={{ padding: '0.55rem 0.85rem', background: '#FFFFFF', borderRadius: '1rem', border: '1px solid #E2E8F0', fontSize: '0.8rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Loader2 size={14} className="animate-spin" />
                  <span>{t.thinking || "Ask VEDA AI is thinking..."}</span>
                </div>
              </div>
            )}

            {/* Microphone Voice Status Banner Overlay */}
            {micState !== 'IDLE' && (
              <div style={{
                padding: '0.65rem 0.85rem',
                borderRadius: '12px',
                fontSize: '0.82rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                background: micState === 'ERROR' ? '#FEF2F2' : micState === 'SPEAKING' ? '#F0FDF4' : '#FFFBEB',
                border: micState === 'ERROR' ? '1px solid #FCA5A5' : micState === 'SPEAKING' ? '1px solid #86EFAC' : '1px solid #FDE68A',
                color: micState === 'ERROR' ? '#991B1B' : micState === 'SPEAKING' ? '#166534' : '#92400E'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {micState === 'REQUESTING' && <Loader2 size={15} className="animate-spin" />}
                  {micState === 'LISTENING' && <Mic size={15} className="animate-pulse" color="#DC2626" />}
                  {micState === 'PROCESSING' && <Loader2 size={15} className="animate-spin" color="#D97706" />}
                  {micState === 'SPEAKING' && <Volume2 size={15} className="animate-bounce" color="#16A34A" />}
                  {micState === 'ERROR' && <AlertCircle size={15} color="#DC2626" />}
                  
                  <span>
                    {micState === 'REQUESTING' && "Allow microphone access..."}
                    {micState === 'LISTENING' && "Listening... Click mic to finish"}
                    {micState === 'PROCESSING' && "Understanding your voice query..."}
                    {micState === 'SPEAKING' && "VEDA AI is speaking..."}
                    {micState === 'ERROR' && (micErrorMessage || "Voice input error. Please try again.")}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {micState === 'ERROR' && (
                    <button
                      onClick={handleMicClick}
                      style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: '6px', padding: '0.2rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                    >
                      <RotateCcw size={12} /> Retry
                    </button>
                  )}
                  <button
                    onClick={handleStopListening}
                    style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: '0.1rem' }}
                    title="Dismiss"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Suggested Queries Chips (Show only when 1 message) */}
            {messages.length === 1 && !isTyping && micState === 'IDLE' && (
              <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {t.suggestedHeader || "Suggested Questions:"}
                </div>
                {suggestedQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(query)}
                    style={{
                      textAlign: 'left',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      padding: '0.45rem 0.75rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.8rem',
                      color: '#C85A17',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    💡 {query}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input & Microphone Control Bar */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{
              padding: '0.75rem',
              background: '#FFFFFF',
              borderTop: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            {/* Microphone Button */}
            <button
              type="button"
              onClick={handleMicClick}
              title={
                micState === 'LISTENING' ? "Click to Stop & Transcribe" :
                micState === 'SPEAKING' ? "Click to Mute Voice" :
                micState === 'ERROR' ? "Click to Retry Microphone" : "Voice Input (Sarvam STT)"
              }
              style={{
                background: micState === 'LISTENING' ? '#FEF2F2' : micState === 'SPEAKING' ? '#F0FDF4' : micState === 'ERROR' ? '#FEF2F2' : '#F1F5F9',
                border: micState === 'LISTENING' ? '1px solid #FCA5A5' : micState === 'SPEAKING' ? '1px solid #86EFAC' : micState === 'ERROR' ? '1px solid #FCA5A5' : '1px solid #CBD5E1',
                color: micState === 'LISTENING' ? '#DC2626' : micState === 'SPEAKING' ? '#16A34A' : micState === 'ERROR' ? '#DC2626' : '#64748B',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0,
                transition: 'all 0.2s ease'
              }}
            >
              {micState === 'LISTENING' ? <MicOff size={18} /> : micState === 'SPEAKING' ? <Volume2 size={18} /> : <Mic size={18} />}
            </button>

            {/* Message Text Input */}
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={selectedSite?.name ? `Ask VEDA about ${selectedSite.name}...` : (t.placeholder || "Ask VEDA AI about monuments...")}
              style={{
                flex: 1,
                padding: '0.55rem 0.85rem',
                borderRadius: '9999px',
                border: '1px solid #CBD5E1',
                background: '#F8FAFC',
                fontSize: '0.86rem',
                color: '#1E293B',
                outline: 'none'
              }}
            />

            {/* Maximize Icon Quick Action */}
            <button
              type="button"
              onClick={() => setIsMaximized(true)}
              title="Expand to Full AI Travel Workspace"
              style={{
                background: '#F1F5F9',
                border: '1px solid #CBD5E1',
                color: '#C85A17',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <Maximize2 size={16} />
            </button>

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputMessage.trim() || isTyping}
              title={t.sendTooltip || "Send Message"}
              style={{
                background: inputMessage.trim() && !isTyping ? 'linear-gradient(135deg, #C85A17, #D97706)' : '#E2E8F0',
                border: 'none',
                color: '#FFFFFF',
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputMessage.trim() && !isTyping ? 'pointer' : 'not-allowed',
                flexShrink: 0,
                transition: 'all 0.2s ease'
              }}
              aria-label={t.sendTooltip || "Send Message"}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

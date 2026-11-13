import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Camera, Play, ExternalLink, BookOpen, MapPin, Info, MessageSquare, Send, Bot, User, Loader2, AlertCircle } from 'lucide-react';
import { ApiClient } from '../services/apiClient';
import MarkdownRenderer from './MarkdownRenderer';

const blobToBase64 = (blob) => {
  return new Promise((resolve) => {
    if (!blob || !(blob instanceof Blob)) return resolve(null);
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
};

export default function VEDAResult({
  resultData,
  capturedImage,
  onLaunchAR,
  onWatchHistory,
  onExploreDetails,
  onTryAgain,
  onClarify
}) {
  const [activeTab, setActiveTab] = useState('seeing'); // 'seeing' | 'history' | 'chat'

  // Chatbot State
  const [chatMessages, setChatMessages] = useState([]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const chatBottomRef = useRef(null);

  const safeResultData = resultData || {};
  const { recognized, recognition, monument } = safeResultData;
  const item = monument || recognition || {};

  // Extract all alias fields safely
  const whatSeeContent = item.whatYouSee || item.whatYouAreSeeing || item.reason || item.description || '';
  const historyContent = item.history || item.historicalContext || item.summary || '';
  const whyMattersContent = item.whyItMatters || item.whyItWasCreated || item.culturalSignificance || '';
  const didYouKnowContent = item.didYouKnow || item.interestingFact || '';
  const locationText = item.location || item.origin || '';
  const traditionText = item.tradition || item.communityOrCulture || item.dynasty || item.style || '';

  // Subtle confidence badge calculation
  const rawLevel = String(item.identificationLevel || '').toUpperCase();
  const numericConfidence = Number(item.confidence);
  const confidenceLevel = Number.isFinite(numericConfidence) ? (numericConfidence >= 0.8 ? 'HIGH CONFIDENCE' : numericConfidence >= 0.55 ? 'LIKELY' : 'VISUAL INTERPRETATION') : rawLevel;
  const badgeText = confidenceLevel.includes('EXACT') || confidenceLevel.includes('HIGH') ? 'HIGH CONFIDENCE' : confidenceLevel.includes('LIKELY') || confidenceLevel.includes('MEDIUM') ? 'LIKELY' : 'VISUAL INTERPRETATION';
  const badgeColor = badgeText === 'HIGH CONFIDENCE' ? '#4ADE80' : badgeText === 'LIKELY' ? '#FBBF24' : '#FB923C';

  const has3DModel = Boolean(item.modelSrc);
  const sources = Array.isArray(item.sources) ? item.sources.slice(0, 3) : [];
  const clarification = item.clarificationQuestion;
  const clarificationOptions = Array.isArray(clarification?.options) ? clarification.options.slice(0, 4) : [];

  // Genuine API Failure check
  const isApiFailure = recognized === false || (!whatSeeContent && !historyContent && !item.name);

  if (!resultData) return null;

  // Initialize Chat greeting when switching to chat tab
  useEffect(() => {
    if (activeTab === 'chat' && chatMessages.length === 0) {
      setChatMessages([
        {
          role: 'assistant',
          content: `Namaste! I am VEDA AI. Ask me any doubts or questions about **${item.name || 'this subject'}** (${locationText || 'India'}).`
        }
      ]);
    }
  }, [activeTab, chatMessages.length, item.name, locationText]);

  // Scroll to bottom of chat when new message arrives
  useEffect(() => {
    if (activeTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab, isSendingChat]);

  // Send Question to Backend (With Current Image + User Question)
  const handleSendQuestion = async (presetQuestion = null) => {
    const query = (presetQuestion || inputQuestion).trim();
    if (!query || isSendingChat) return;

    const userMsg = { role: 'user', content: query };
    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages(updatedHistory);
    setInputQuestion('');
    setIsSendingChat(true);

    try {
      let imageBase64 = null;
      if (capturedImage) {
        imageBase64 = await blobToBase64(capturedImage);
      }

      const response = await ApiClient.chatAboutHeritage(item, updatedHistory, query, imageBase64);
      if (response.success && response.answer) {
        setChatMessages([...updatedHistory, { role: 'assistant', content: response.answer }]);
      } else {
        setChatMessages([...updatedHistory, { role: 'assistant', content: 'I could not retrieve an answer at this time. Please try again!' }]);
      }
    } catch (err) {
      console.error("[VEDA CHAT UI] Error:", err);
      setChatMessages([
        ...updatedHistory,
        {
          role: 'assistant',
          content: `I'm having trouble connecting to VEDA AI chat server. (${err.message || 'Make sure API key is set.'})`
        }
      ]);
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(12px)',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        alignItems: 'center'
      }}
    >
      {/* Top Header Bar */}
      <header
        style={{
          position: 'absolute',
          top: 'calc(env(safe-area-inset-top) + 16px)',
          left: '16px',
          right: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 110
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn-icon" onClick={onTryAgain} title="Back to Scanner" style={{ minWidth: 44, minHeight: 44, background: 'rgba(0,0,0,0.6)', border: '1px solid var(--color-gold)' }}>
            &larr;
          </button>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--color-gold-bright)', fontWeight: 700, letterSpacing: '1px' }}>
            YATREE
          </span>
        </div>
      </header>

      {/* Main Bottom Sheet Modal Container */}
      <div
        className="animate-slide-up"
        style={{
          width: 'calc(100% - 20px)',
          maxWidth: '520px',
          maxHeight: '88dvh',
          marginBottom: 'calc(env(safe-area-inset-bottom) + 8px)',
          borderRadius: '28px',
          background: 'rgba(20, 17, 15, 0.96)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(212, 175, 55, 0.45)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.9)',
          color: '#FFF',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        {isApiFailure ? (
          /* Actual API Error State */
          <div style={{ padding: '32px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
            <AlertCircle size={36} color="#F87171" />
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#FFF', fontFamily: 'var(--font-serif)' }}>
              Analysis Unavailable
            </h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#E2DAD0', lineHeight: '1.45' }}>
              VEDA couldn't analyze this image. Try capturing the subject more clearly.
            </p>
            <button className="btn-primary" onClick={onTryAgain} style={{ marginTop: '8px', minHeight: '44px', padding: '10px 24px', borderRadius: '20px' }}>
              RETRY SCAN
            </button>
          </div>
        ) : (
          <>
            {/* Header Title & Subtle Confidence */}
            <div style={{ padding: '18px 20px 10px 20px', borderBottom: '1px solid rgba(212, 175, 55, 0.15)', background: 'rgba(212, 175, 55, 0.04)', textAlign: 'center' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '1px', color: badgeColor, textTransform: 'uppercase' }}>
                • {badgeText} •
              </span>
              <h2 style={{ fontSize: 'clamp(1.3rem, 4.5vw, 1.65rem)', fontFamily: 'var(--font-serif)', margin: '4px 0 0 0', lineHeight: '1.25', color: '#FFF' }}>
                {item.name || 'Indian Cultural Subject'}
              </h2>
            </div>

            {item.needsClarification && clarification?.question && (
              <div style={{ padding: '12px 16px', background: 'rgba(251,191,36,0.08)', borderBottom: '1px solid rgba(212,175,55,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#FBBF24', fontSize: '0.78rem', fontWeight: 700, marginBottom: '8px' }}>
                  <AlertCircle size={15} /> NEED A QUICK CLUE
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '0.84rem', lineHeight: 1.35, color: '#FFF' }}>{clarification.question}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' }}>
                  {clarificationOptions.map((option) => (
                    <button key={option} className="toolbar-btn" onClick={() => onClarify?.(option)} disabled={isSendingChat} style={{ padding: '8px 10px', minHeight: 38 }}>
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tab Selection Bar (3 Tabs: What You See | History | Ask VEDA) */}
            <div style={{ display: 'flex', borderBottom: '1px solid rgba(212, 175, 55, 0.15)', background: 'rgba(0,0,0,0.3)' }}>
              <button
                onClick={() => setActiveTab('seeing')}
                style={{
                  flex: 1,
                  padding: '10px 2px',
                  border: 'none',
                  background: activeTab === 'seeing' ? 'rgba(212, 175, 55, 0.18)' : 'transparent',
                  borderBottom: activeTab === 'seeing' ? '2px solid var(--color-gold)' : 'none',
                  color: activeTab === 'seeing' ? 'var(--color-gold-bright)' : 'var(--color-text-muted)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                👁 WHAT YOU SEE
              </button>
              <button
                onClick={() => setActiveTab('history')}
                style={{
                  flex: 1,
                  padding: '10px 2px',
                  border: 'none',
                  background: activeTab === 'history' ? 'rgba(212, 175, 55, 0.18)' : 'transparent',
                  borderBottom: activeTab === 'history' ? '2px solid var(--color-gold)' : 'none',
                  color: activeTab === 'history' ? 'var(--color-gold-bright)' : 'var(--color-text-muted)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                📜 HISTORY
              </button>
              <button
                onClick={() => setActiveTab('chat')}
                style={{
                  flex: 1,
                  padding: '10px 2px',
                  border: 'none',
                  background: activeTab === 'chat' ? 'rgba(212, 175, 55, 0.18)' : 'transparent',
                  borderBottom: activeTab === 'chat' ? '2px solid var(--color-gold)' : 'none',
                  color: activeTab === 'chat' ? 'var(--color-gold-bright)' : 'var(--color-text-muted)',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px'
                }}
              >
                <MessageSquare size={13} style={{ color: 'var(--color-gold-bright)' }} />
                <span>ASK VEDA</span>
              </button>
            </div>

            {/* Scrollable Crisp Body Content */}
            <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activeTab === 'seeing' && (
                <>
                  {/* 1. What You See (Max 2 sentences) */}
                  {whatSeeContent && (
                    <div style={{ background: 'rgba(212, 175, 55, 0.06)', border: '1px solid rgba(212, 175, 55, 0.25)', padding: '14px', borderRadius: '16px' }}>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '0.82rem', color: 'var(--color-gold-bright)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Info size={15} />
                        <span>WHAT YOU SEE</span>
                      </h4>
                      <MarkdownRenderer content={whatSeeContent} />
                    </div>
                  )}

                  {/* 2. Precise Location & Tradition Meta Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {locationText && (
                      <span style={{ background: 'rgba(212, 175, 55, 0.15)', border: '1px solid var(--color-gold)', color: '#FFF', fontSize: '0.76rem', padding: '6px 12px', borderRadius: '16px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <MapPin size={13} style={{ color: 'var(--color-gold-bright)' }} />
                        <span>{locationText}</span>
                      </span>
                    )}
                    {traditionText && (
                      <span style={{ background: 'rgba(212, 175, 55, 0.15)', border: '1px solid var(--color-gold)', color: '#FFF', fontSize: '0.76rem', padding: '6px 12px', borderRadius: '16px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <span>🛕 {traditionText}</span>
                      </span>
                    )}
                  </div>

                  {/* 3. Why It Matters (Max 2 sentences) */}
                  {whyMattersContent && (
                    <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '14px', borderRadius: '16px' }}>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '0.82rem', color: '#FBBF24', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Sparkles size={14} />
                        <span>WHY IT MATTERS</span>
                      </h4>
                      <MarkdownRenderer content={whyMattersContent} />
                    </div>
                  )}

                  {/* 4. Did You Know (Exactly 1 fact) */}
                  {didYouKnowContent && (
                    <div style={{ background: 'rgba(34, 139, 34, 0.08)', border: '1px solid rgba(34, 139, 34, 0.3)', padding: '12px 14px', borderRadius: '16px' }}>
                      <span style={{ fontSize: '0.72rem', color: '#4ADE80', fontWeight: 700, letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>
                        💡 DID YOU KNOW?
                      </span>
                      <MarkdownRenderer content={didYouKnowContent} />
                    </div>
                  )}
                </>
              )}

              {activeTab === 'history' && (
                <>
                  {/* Short History (Max 2-3 sentences) */}
                  {historyContent && (
                    <div style={{ background: 'rgba(212, 175, 55, 0.06)', border: '1px solid rgba(212, 175, 55, 0.25)', padding: '14px', borderRadius: '16px' }}>
                      <h4 style={{ margin: '0 0 6px 0', fontSize: '0.82rem', color: 'var(--color-gold-bright)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <BookOpen size={15} />
                        <span>HISTORICAL CONTEXT</span>
                      </h4>
                      <MarkdownRenderer content={historyContent} />
                    </div>
                  )}

                  {/* Top 2-3 Grounded Sources */}
                  {sources.length > 0 && (
                    <div style={{ background: 'rgba(0, 0, 0, 0.4)', border: '1px solid rgba(212, 175, 55, 0.2)', padding: '14px', borderRadius: '16px' }}>
                      <h4 style={{ margin: '0 0 8px 0', fontSize: '0.8rem', color: 'var(--color-gold-bright)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <ExternalLink size={13} />
                        <span>VERIFIED SOURCES</span>
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {sources.map((src, idx) => (
                          <a
                            key={idx}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: '0.76rem',
                              color: '#60A5FA',
                              textDecoration: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              wordBreak: 'break-all'
                            }}
                          >
                            <span>• {src.title || src.url}</span>
                            <ExternalLink size={12} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'chat' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '10px' }}>
                  {/* Quick Preset Question Pills */}
                  <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
                    <button
                      onClick={() => handleSendQuestion(`Tell me more about the story behind ${item.name || 'this'}`)}
                      style={{ whiteSpace: 'nowrap', fontSize: '0.72rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', color: 'var(--color-gold-bright)', borderRadius: '14px', padding: '4px 10px', cursor: 'pointer' }}
                    >
                      📖 Tell me more
                    </button>
                    <button
                      onClick={() => handleSendQuestion(`What does this symbol mean?`)}
                      style={{ whiteSpace: 'nowrap', fontSize: '0.72rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', color: 'var(--color-gold-bright)', borderRadius: '14px', padding: '4px 10px', cursor: 'pointer' }}
                    >
                      ✨ Symbol meaning
                    </button>
                    <button
                      onClick={() => handleSendQuestion(`Who created or built ${item.name || 'this'}?`)}
                      style={{ whiteSpace: 'nowrap', fontSize: '0.72rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', color: 'var(--color-gold-bright)', borderRadius: '14px', padding: '4px 10px', cursor: 'pointer' }}
                    >
                      🏛️ Who built it?
                    </button>
                  </div>

                  {/* Chat Messages List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '180px', maxHeight: '280px', overflowY: 'auto', paddingRight: '4px' }}>
                    {chatMessages.map((msg, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          gap: '8px',
                          alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                          maxWidth: '92%'
                        }}
                      >
                        {msg.role === 'assistant' && (
                          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', shrink: 0 }}>
                            <Bot size={15} color="#000" />
                          </div>
                        )}

                        <div
                          style={{
                            background: msg.role === 'user' ? 'linear-gradient(135deg, var(--color-gold) 0%, var(--color-terracotta) 100%)' : 'rgba(255, 255, 255, 0.06)',
                            border: msg.role === 'user' ? 'none' : '1px solid rgba(212, 175, 55, 0.25)',
                            color: msg.role === 'user' ? '#000' : '#E2DAD0',
                            fontWeight: msg.role === 'user' ? 600 : 400,
                            padding: '10px 14px',
                            borderRadius: '16px',
                            fontSize: '0.82rem',
                            lineHeight: '1.45'
                          }}
                        >
                          {msg.role === 'user' ? msg.content : <MarkdownRenderer content={msg.content} />}
                        </div>

                        {msg.role === 'user' && (
                          <div style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', shrink: 0 }}>
                            <User size={15} color="#FFF" />
                          </div>
                        )}
                      </div>
                    ))}

                    {isSendingChat && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-gold-bright)', fontSize: '0.78rem', fontStyle: 'italic', padding: '6px' }}>
                        <Loader2 size={16} className="animate-spin" />
                        <span>VEDA AI is researching your question...</span>
                      </div>
                    )}
                    <div ref={chatBottomRef} />
                  </div>

                  {/* Chat Input Box */}
                  <form
                    onSubmit={(e) => { e.preventDefault(); handleSendQuestion(); }}
                    style={{ display: 'flex', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}
                  >
                    <input
                      type="text"
                      value={inputQuestion}
                      onChange={(e) => setInputQuestion(e.target.value)}
                      placeholder={`Ask VEDA AI about ${item.name || 'this picture'}...`}
                      disabled={isSendingChat}
                      style={{
                        flex: 1,
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid rgba(212, 175, 55, 0.4)',
                        borderRadius: '20px',
                        padding: '10px 16px',
                        color: '#FFF',
                        fontSize: '0.82rem',
                        outline: 'none'
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!inputQuestion.trim() || isSendingChat}
                      style={{
                        background: 'var(--color-gold)',
                        border: 'none',
                        borderRadius: '50%',
                        width: 40,
                        height: 40,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#000',
                        cursor: inputQuestion.trim() && !isSendingChat ? 'pointer' : 'not-allowed',
                        opacity: inputQuestion.trim() && !isSendingChat ? 1 : 0.5
                      }}
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Fixed Action Footer */}
            <div style={{ padding: '12px 20px 18px 20px', borderTop: '1px solid rgba(212, 175, 55, 0.15)', background: 'rgba(15, 12, 10, 0.98)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {has3DModel ? (
                <button className="btn-start-ar" onClick={onLaunchAR} style={{ minHeight: '48px', borderRadius: '16px' }}>
                  <Camera size={18} />
                  <span>EXPERIENCE IN AR OVERLAY</span>
                </button>
              ) : (
                <button className="btn-start-ar" onClick={onExploreDetails || onWatchHistory} style={{ minHeight: '48px', borderRadius: '16px' }}>
                  <BookOpen size={18} />
                  <span>EXPLORE FULL HERITAGE ARCHIVE</span>
                </button>
              )}

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={onWatchHistory}
                  style={{
                    flex: 1,
                    minHeight: '40px',
                    background: 'rgba(212, 175, 55, 0.1)',
                    border: '1px solid rgba(212, 175, 55, 0.4)',
                    color: 'var(--color-gold-bright)',
                    borderRadius: '12px',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Play size={15} />
                  <span>RECONSTRUCTION</span>
                </button>

                <button
                  onClick={onTryAgain}
                  style={{
                    flex: 1,
                    minHeight: '40px',
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: 'var(--color-text-muted)',
                    borderRadius: '12px',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>SCAN ANOTHER</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

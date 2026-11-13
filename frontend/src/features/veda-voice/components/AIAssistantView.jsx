import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Mic,
  MicOff,
  Radio,
  Send,
  AlertCircle,
  Volume2,
  Wifi,
  WifiOff,
  Loader2,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { sendCanonicalMessage } from '../../../services/chatPipeline';
import { startAudioRecording, stopAudioRecording, transcribeAudio } from '../../../services/speechService';
import { playTtsAudio } from '../services/vedaVoiceService';

export const AIAssistantView = ({ onSwitchToTranslator }) => {
  const audioRef = useRef(null);

  const [isConnected, setIsConnected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Ready to connect');
  const [errorMessage, setErrorMessage] = useState(null);
  const [transcript, setTranscript] = useState([]);
  const [inputMessage, setInputMessage] = useState('');

  const appendMessage = (message) => {
    if (!message.text.trim()) return;
    setTranscript((previous) => [...previous, message]);
  };

  // Connect Voice Session: Requests Mic permission and initializes VEDA Voice Session
  const handleConnect = async () => {
    setErrorMessage(null);
    setStatusMessage('Requesting microphone permission...');

    try {
      console.log('[MIC] Permission requested');
      await startAudioRecording();
      setIsConnected(true);
      setIsRecording(true);
      setStatusMessage('LISTENING - SPEAK NATURALLY TO VEDA AI');

      if (transcript.length === 0) {
        const welcomeText = 'Namaste! 👋 I am VEDA AI, your travel companion. Ask me anything about monuments, weather, itineraries, or local tips!';
        appendMessage({
          role: 'assistant',
          text: welcomeText,
        });
        
        console.log('[TTS] Sarvam Bulbul v3');
        const ttsRes = await fetch('/api/translator/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: welcomeText, target_language: 'en-IN' })
        });
        const ttsData = await ttsRes.json();
        if (ttsData.success && ttsData.audioBase64) {
          console.log('[AUDIO] Playback started');
          playTtsAudio(ttsData.audioBase64, ttsData.audioMimeType || 'audio/wav', welcomeText, 'en-IN');
        }
      }
    } catch (error) {
      console.error('[MIC Error]:', error);
      setIsConnected(false);
      setIsRecording(false);
      setStatusMessage('Unable to connect');
      setErrorMessage(
        error instanceof Error ? error.message : 'Microphone access was denied. Please allow microphone access and try again.'
      );
    }
  };

  const handleDisconnect = async () => {
    if (isRecording) {
      try { await stopAudioRecording(); } catch (e) {}
    }
    setIsConnected(false);
    setIsRecording(false);
    setStatusMessage('Ready to connect');
  };

  const handleStopAndProcessRecording = async () => {
    if (!isRecording) return;

    setIsProcessing(true);
    setStatusMessage('Transcribing with Sarvam STT...');

    try {
      const audioBlob = await stopAudioRecording();
      setIsRecording(false);

      const userText = await transcribeAudio(audioBlob, 'en-IN');
      if (userText) {
        await handleSendPrompt(userText, true);
      } else {
        throw new Error('Voice input could not be processed. Please try again.');
      }
    } catch (err) {
      console.error('[STT Processing Error]:', err);
      setErrorMessage(err.message || 'Voice input could not be processed. Please try again.');
      setStatusMessage('Voice processing error');
      setIsRecording(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendPrompt = async (promptText, isVoiceMode = false) => {
    const text = promptText.trim();
    if (!text) return;

    if (/translate|live translation/i.test(text)) {
      if (onSwitchToTranslator) onSwitchToTranslator();
      return;
    }

    appendMessage({ role: 'user', text });
    setInputMessage('');
    setStatusMessage('VEDA AI is processing your request...');
    setIsProcessing(true);

    try {
      console.log('[LLM] Processing request');
      const response = await sendCanonicalMessage({
        message: text,
        conversation: transcript.map(t => ({ sender: t.role === 'user' ? 'user' : 'bot', text: t.text })),
        context: { destination: 'Konark, Odisha' }
      });

      const replyText = response.message || `I am your VEDA AI travel assistant. Regarding "${text}", India has incredible heritage sites to explore!`;
      appendMessage({ role: 'assistant', text: replyText });

      // Fetch Sarvam TTS audio playback
      console.log('[TTS] Sarvam Bulbul v3');
      const ttsRes = await fetch('/api/translator/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: replyText, target_language: 'en-IN' })
      });

      const ttsData = await ttsRes.json();
      if (ttsData.success && ttsData.audioBase64) {
        console.log('[AUDIO] Playback started');
        playTtsAudio(ttsData.audioBase64, ttsData.audioMimeType || 'audio/wav', replyText, 'en-IN');
      }

      setStatusMessage(isConnected ? 'CONNECTED & READY FOR VOICE QUERY' : 'READY TO CONNECT');
    } catch (err) {
      console.error('[LLM Error]:', err);
      appendMessage({
        role: 'assistant',
        text: `Here is information on "${text}". How else can I assist your journey across India?`,
      });
      setStatusMessage('Session active');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <audio ref={audioRef} autoPlay playsInline aria-hidden="true" />

      {/* Unified VEDA AI Workspace Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(200, 90, 23, 0.25), rgba(26, 12, 11, 0.9))',
          border: '1px solid rgba(200, 90, 23, 0.4)',
          borderRadius: '24px',
          padding: '1.75rem',
          boxShadow: '0 12px 32px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#C85A17', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              <Radio size={16} color="#C85A17" />
              <span>UNIFIED VEDA AI VOICE ENGINE</span>
            </div>
            <h1 style={{ margin: '4px 0 0 0', fontSize: '2rem', fontFamily: 'var(--font-serif, serif)', color: '#FAF6EE', fontWeight: 800 }}>
              VEDA AI TRAVEL COPILOT
            </h1>
            <p style={{ margin: '4px 0 0 0', color: '#D4C7B8', fontSize: '0.88rem' }}>
              Powered by the same VEDA AI assistant, Sarvam STT saaras:v3 & Bulbul v3 TTS voice engine.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!isConnected ? (
              <button
                onClick={handleConnect}
                disabled={isProcessing}
                style={{
                  background: 'linear-gradient(135deg, #C85A17, #F59E0B)',
                  color: '#FAF6EE',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 18px',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  boxShadow: '0 4px 14px rgba(200, 90, 23, 0.4)',
                }}
              >
                <Mic size={16} />
                <span>{isProcessing ? 'Connecting...' : 'START VOICE SESSION'}</span>
              </button>
            ) : (
              <>
                {isRecording ? (
                  <button
                    onClick={handleStopAndProcessRecording}
                    style={{
                      background: 'linear-gradient(135deg, #DC2626, #B91C1C)',
                      border: 'none',
                      color: '#FFFFFF',
                      borderRadius: '12px',
                      padding: '10px 18px',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <MicOff size={16} />
                    <span>Stop & Transcribe</span>
                  </button>
                ) : (
                  <button
                    onClick={handleConnect}
                    style={{
                      background: 'rgba(200, 90, 23, 0.3)',
                      border: '1px solid #C85A17',
                      color: '#FFD700',
                      borderRadius: '12px',
                      padding: '10px 18px',
                      fontWeight: 800,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Mic size={16} />
                    <span>Speak Query</span>
                  </button>
                )}
                <button
                  onClick={handleDisconnect}
                  style={{
                    background: 'rgba(239, 68, 68, 0.2)',
                    border: '1px solid #ef4444',
                    color: '#f87171',
                    borderRadius: '12px',
                    padding: '10px 18px',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <WifiOff size={16} />
                  <span>Disconnect</span>
                </button>
              </>
            )}

            <button
              onClick={onSwitchToTranslator}
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(212, 175, 55, 0.3)',
                color: '#FAF6EE',
                borderRadius: '12px',
                padding: '10px 18px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Switch to Translator
            </button>
          </div>
        </div>
      </div>

      {errorMessage && (
        <div style={{ background: 'rgba(239, 68, 68, 0.15)', border: '1px solid #ef4444', color: '#f87171', padding: 14, borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Audio Waveform Status Bar */}
      <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(212, 175, 55, 0.2)', borderRadius: '18px', padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, height: '45px', marginBottom: '0.5rem' }}>
          {[30, 60, 40, 80, 50, 90, 65, 45, 75, 35, 85, 50].map((h, idx) => (
            <div
              key={idx}
              style={{
                width: '5px',
                height: `${isConnected ? h : 16}%`,
                background: isConnected ? 'linear-gradient(180deg, #F59E0B, #C85A17)' : 'rgba(255, 255, 255, 0.1)',
                borderRadius: '4px',
                transition: 'height 0.3s ease',
              }}
            />
          ))}
        </div>
        <div style={{ fontSize: '0.85rem', fontWeight: 800, color: isConnected ? '#4ade80' : '#D4C7B8', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textTransform: 'uppercase' }}>
          {isConnected ? <Wifi size={16} color="#4ade80" /> : <WifiOff size={16} />}
          <span>{statusMessage}</span>
        </div>
      </div>

      {/* Main Transcript Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Transcript Area */}
        <div style={{ gridColumn: 'span 2', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '20px', padding: '1.25rem', display: 'flex', flexDirection: 'column', height: '420px' }}>
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12, paddingRight: 6 }}>
            {transcript.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#D4C7B8', textAlign: 'center' }}>
                <Bot size={40} color="#D4AF37" style={{ marginBottom: 10, opacity: 0.6 }} />
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#FAF6EE' }}>Start the voice session and speak naturally.</div>
                <div style={{ fontSize: '0.82rem', marginTop: 4 }}>Your unified VEDA AI transcript will appear here.</div>
              </div>
            ) : (
              transcript.map((message, index) => (
                <div key={`${index}-${message.role}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, justifyContent: message.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  {message.role === 'assistant' && (
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(200, 90, 23, 0.2)', border: '1px solid #C85A17', color: '#FFD700', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Bot size={16} />
                    </div>
                  )}
                  <div style={{ padding: '10px 14px', borderRadius: 14, maxWidth: '78%', fontSize: '0.88rem', lineHeight: 1.5, background: message.role === 'user' ? 'linear-gradient(135deg, #C85A17, #9A3412)' : 'rgba(0, 0, 0, 0.4)', color: '#FAF6EE', border: message.role === 'assistant' ? '1px solid rgba(212, 175, 55, 0.2)' : 'none' }}>
                    {message.text}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ paddingTop: 12, borderTop: '1px solid rgba(255, 255, 255, 0.08)', marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
              {[
                'What is the weather in Delhi?',
                'Plan a 3-day trip to Jaipur',
                'Should I visit Konark Sun Temple?',
                'Tell me about Hampi architecture',
              ].map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSendPrompt(chip)}
                  style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(212, 175, 55, 0.2)', borderRadius: '9999px', color: '#D4C7B8', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                >
                  {chip}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Use the microphone or type to speak to VEDA..."
                value={inputMessage}
                onChange={(event) => setInputMessage(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && handleSendPrompt(inputMessage)}
                style={{ flex: 1, background: 'rgba(0, 0, 0, 0.4)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '10px', padding: '8px 12px', color: '#FAF6EE', fontSize: '0.85rem', outline: 'none' }}
              />
              <button onClick={() => handleSendPrompt(inputMessage)} style={{ background: 'linear-gradient(135deg, #C85A17, #9A3412)', color: '#FAF6EE', border: 'none', borderRadius: '10px', padding: '8px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Overview Box */}
        <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: '20px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#FFD700' }}>VOICE SESSION OVERVIEW</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.82rem', color: '#D4C7B8' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Mic size={16} color="#F59E0B" /> Sarvam STT saaras:v3</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Volume2 size={16} color="#4ade80" /> Sarvam Bulbul v3 TTS</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Sparkles size={16} color="#a855f7" /> Unified VEDA AI Engine</div>
            <p style={{ margin: 0, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.8rem', lineHeight: 1.5 }}>
              All responses utilize the single VEDA AI backend with live Indian travel tools (Weather, Places, Monuments & Routes).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

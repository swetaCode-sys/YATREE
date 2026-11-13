import React, { useState, useRef, useEffect } from 'react';
import { Send, Camera, X, Image as ImageIcon, Loader2, Mic, MicOff, Globe, Square } from 'lucide-react';
import { 
  ensurePuterLoaded, 
  startAudioRecording, 
  stopAudioRecording, 
  transcribeAudioWithPuter, 
  LANGUAGE_OPTIONS 
} from '../../services/speechService';

export default function VedaInput({ onSend, onSendVision, isTyping }) {
  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  
  // Voice Recording State - Default Hindi (hi-IN)
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('hi-IN');
  const [voiceError, setVoiceError] = useState('');
  const [isPuterReady, setIsPuterReady] = useState(false);

  // Camera Modal State
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    ensurePuterLoaded()
      .then(() => setIsPuterReady(true))
      .catch((err) => {
        console.warn("[VOICE WARNING] Puter.js script load warning:", err.message);
        setIsPuterReady(true);
      });

    return () => {
      stopCameraStream();
    };
  }, []);

  // Voice Toggle Handler
  const handleToggleVoice = async () => {
    setVoiceError('');

    if (isTranscribing) return;

    // Capture explicit selected language at the moment of action
    const currentLang = selectedLanguage || 'hi-IN';

    if (isRecording) {
      // STOP RECORDING & TRANSCRIBE
      setIsRecording(false);
      setIsTranscribing(true);
      try {
        const audioBlob = await stopAudioRecording();
        const transcript = await transcribeAudioWithPuter(audioBlob, currentLang);
        
        console.log(`[VOICE 13] transcript inserted into VEDA input: "${transcript}"`);
        setInputMessage(transcript);
      } catch (err) {
        console.error('[VOICE ERROR] Voice transcription handler caught error:', err);
        setVoiceError(err.message || "VEDA couldn't process your voice. Please try again.");
      } finally {
        setIsTranscribing(false);
      }
    } else {
      // START RECORDING
      try {
        await startAudioRecording();
        setIsRecording(true);
      } catch (err) {
        console.error('[VOICE ERROR] Voice recording handler caught error:', err);
        setVoiceError(err.message || "Microphone access is required for voice input.");
        setIsRecording(false);
      }
    }
  };

  const handleOpenLiveCamera = async () => {
    setCameraError('');
    setShowCameraModal(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setCameraError("Unable to access camera. Please check permissions or select an image file.");
    }
  };

  const handleCloseCameraModal = () => {
    stopCameraStream();
    setShowCameraModal(false);
    setCameraError('');
  };

  const handleCaptureRealtimePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);

    stopCameraStream();
    setSelectedImage(dataUrl);
    setShowCameraModal(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setSelectedImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isTyping || isTranscribing) return;

    if (selectedImage) {
      const prompt = inputMessage.trim() || "Identify this monument or travel landmark, explain its architecture, and provide travel details.";
      onSendVision(selectedImage, prompt);
      setSelectedImage(null);
      setInputMessage('');
    } else if (inputMessage.trim()) {
      onSend(inputMessage.trim());
      setInputMessage('');
    }
  };

  return (
    <div className="veda-input-container" style={{ background: '#FFFFFF', padding: '0.75rem 1rem', borderTop: '1px solid rgba(200, 90, 23, 0.15)', position: 'relative' }}>
      
      {/* Selected Image Preview Box */}
      {selectedImage && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', background: '#FFFBEB', border: '1px solid #FCD34D', padding: '0.4rem 0.6rem', borderRadius: '8px' }}>
          <img src={selectedImage} alt="Travel Photo Preview" style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #F59E0B' }} />
          <div style={{ flex: 1, fontSize: '0.75rem', fontWeight: 600, color: '#92400E' }}>
            Photo attached. Ask VEDA AI to identify or plan around this place!
          </div>
          <button 
            type="button"
            onClick={() => setSelectedImage(null)} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#92400E' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Voice Recording State Banner */}
      {isRecording && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem', background: '#FEF2F2', border: '1px solid #FCA5A5', color: '#DC2626', padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#EF4444', animation: 'pulse 1s infinite' }}></span>
            <span>🔴 Listening... Speak now (tap mic to stop & transcribe)</span>
          </div>
          <button 
            type="button"
            onClick={handleToggleVoice}
            style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: '4px', padding: '0.2rem 0.5rem', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
          >
            <Square size={10} fill="#FFFFFF" /> Stop
          </button>
        </div>
      )}

      {/* Voice Transcribing State Banner */}
      {isTranscribing && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem', background: '#FEF3C7', border: '1px solid #FCD34D', color: '#B45309', padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 700 }}>
          <Loader2 size={14} className="veda-spinner" color="#B45309" />
          <span>⏳ VEDA AI is understanding your voice...</span>
        </div>
      )}

      {/* Voice Error Notification */}
      {voiceError && (
        <div style={{ fontSize: '0.74rem', color: '#DC2626', marginBottom: '0.4rem', fontWeight: 600 }}>
          {voiceError}
        </div>
      )}

      {/* Message Composer Form */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'flex-end', gap: '0.4rem', background: '#FDFBF7', border: '1.5px solid rgba(200, 90, 23, 0.25)', borderRadius: '12px', padding: '0.4rem 0.6rem' }}>
        
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
        />

        {/* Upload Image Button */}
        <button 
          type="button" 
          onClick={() => fileInputRef.current?.click()}
          title="Upload Photo File"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: selectedImage ? '#C85A17' : '#8C7A6B', padding: '0.25rem' }}
        >
          <ImageIcon size={18} />
        </button>

        {/* Real-time Camera Button */}
        <button 
          type="button" 
          onClick={handleOpenLiveCamera}
          title="Snap Real-Time Photo with Camera"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: showCameraModal ? '#D97706' : '#8C7A6B', padding: '0.25rem' }}
        >
          <Camera size={18} />
        </button>

        {/* Speech-to-Text Microphone Button */}
        <button 
          type="button" 
          onClick={handleToggleVoice}
          disabled={isTranscribing}
          title={isRecording ? "Stop Recording" : "Voice Input (Puter.js STT)"}
          style={{ 
            background: isRecording ? '#FEF2F2' : 'none', 
            border: isRecording ? '1px solid #EF4444' : 'none', 
            borderRadius: '50%',
            cursor: isTranscribing ? 'not-allowed' : 'pointer', 
            color: isRecording ? '#DC2626' : '#8C7A6B', 
            padding: '0.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {isTranscribing ? (
            <Loader2 size={18} className="veda-spinner" color="#D97706" />
          ) : isRecording ? (
            <MicOff size={18} color="#DC2626" />
          ) : (
            <Mic size={18} />
          )}
        </button>

        {/* Explicit Language Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.15rem 0.35rem' }}>
          <Globe size={13} color="#94A3B8" />
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            style={{ border: 'none', background: 'transparent', fontSize: '0.72rem', fontWeight: 700, color: '#1E293B', outline: 'none', cursor: 'pointer' }}
          >
            {LANGUAGE_OPTIONS.map(opt => (
              <option key={opt.code} value={opt.code}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Text Area */}
        <textarea
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            outline: 'none',
            fontFamily: 'Outfit, sans-serif',
            fontSize: '0.9rem',
            color: '#2A1E17',
            resize: 'none',
            maxHeight: '100px',
            padding: '0.2rem'
          }}
          placeholder={selectedImage ? "Ask VEDA AI about this image..." : (isRecording ? "Listening..." : "Ask VEDA AI anything...")}
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              e.stopPropagation();
              handleSubmit(e);
            }
          }}
          rows={1}
        />

        <button 
          type="submit" 
          disabled={(!inputMessage.trim() && !selectedImage) || isTyping || isTranscribing}
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #C85A17, #D97706)',
            color: '#FFFFFF',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: (!inputMessage.trim() && !selectedImage) || isTyping || isTranscribing ? 'not-allowed' : 'pointer',
            opacity: (!inputMessage.trim() && !selectedImage) || isTyping || isTranscribing ? 0.6 : 1
          }}
        >
          {isTyping ? <Loader2 size={16} className="veda-spinner" /> : <Send size={16} />}
        </button>
      </form>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Real-time Camera Modal */}
      {showCameraModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 20000,
          background: 'rgba(15, 8, 7, 0.85)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}>
          <div style={{
            background: '#1A0C0B',
            border: '2px solid #D4AF37',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            overflow: 'hidden',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.85rem 1.1rem', background: '#2B1513', borderBottom: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#FAF6EE', fontWeight: 700, fontSize: '0.92rem', fontFamily: 'Cinzel, serif' }}>
                <Camera size={18} color="#D97706" />
                <span>Snap Real-Time Photo</span>
              </div>
              <button onClick={handleCloseCameraModal} style={{ background: 'none', border: 'none', color: '#D4C7B8', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ position: 'relative', width: '100%', height: '320px', background: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {cameraError ? (
                <div style={{ color: '#FCA5A5', padding: '1rem', textAlign: 'center', fontSize: '0.84rem' }}>
                  {cameraError}
                </div>
              ) : (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}

              <div style={{ position: 'absolute', inset: '24px', border: '2px dashed rgba(212, 175, 55, 0.6)', borderRadius: '12px', pointerEvents: 'none' }}></div>
            </div>

            <div style={{ padding: '0.85rem 1.1rem', background: '#1A0C0B', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                type="button" 
                onClick={handleCloseCameraModal} 
                style={{ background: 'none', border: '1px solid #4B5563', color: '#D1D5DB', padding: '0.45rem 0.85rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Cancel
              </button>

              <button 
                type="button" 
                onClick={handleCaptureRealtimePhoto}
                disabled={Boolean(cameraError)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: 'linear-gradient(135deg, #C85A17, #D97706)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '0.5rem 1.25rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: 700,
                  cursor: cameraError ? 'not-allowed' : 'pointer'
                }}
              >
                <Camera size={16} /> Snap Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

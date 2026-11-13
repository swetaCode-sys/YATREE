/**
 * VEDA AI Speech Service Module (Sarvam STT saaras:v3 Pipeline)
 * Fully Instrumented Microphone Capture & Speech-to-Text Integration
 */

export const LANGUAGE_OPTIONS = [
  { label: "हिन्दी", code: "hi-IN" },
  { label: "English", code: "en-IN" },
  { label: "বাংলা", code: "bn-IN" },
  { label: "ଓଡ଼ିଆ", code: "or-IN" },
  { label: "தமிழ்", code: "ta-IN" },
  { label: "తెలుగు", code: "te-IN" },
  { label: "मराठी", code: "mr-IN" },
  { label: "ગુજરાતી", code: "gu-IN" },
  { label: "କନ୍ନଡ", code: "kn-IN" },
  { label: "മലയാളം", code: "ml-IN" },
  { label: "ପੰਜਾਬୀ", code: "pa-IN" },
  { label: "اردو", code: "ur-IN" },
  { label: "Auto", code: "auto" }
];

let mediaRecorder = null;
let audioChunks = [];
let mediaStream = null;

export function ensurePuterLoaded() {
  return Promise.resolve(window.puter);
}

/**
 * Detect best supported MediaRecorder MIME type
 */
function getSupportedMimeType() {
  const candidateMimeTypes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg'
  ];

  for (const mime of candidateMimeTypes) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(mime)) {
      return mime;
    }
  }
  return '';
}

/**
 * Start MediaRecorder audio capture from user microphone
 */
export async function startAudioRecording() {
  const isMediaRecorderSupported = typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia);

  if (!isMediaRecorderSupported) {
    console.error('[MIC] Microphone is unavailable on this device.');
    throw new Error("Microphone is unavailable on this device.");
  }

  if (mediaRecorder && mediaRecorder.state === 'recording') {
    console.warn('[MIC] MediaRecorder is already recording.');
    return;
  }

  try {
    console.log('[MIC] Permission requested');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    console.log('[MIC] Permission granted');
    console.log('[MIC] Stream started');
    
    mediaStream = stream;
    audioChunks = [];

    const selectedMime = getSupportedMimeType();
    const options = selectedMime ? { mimeType: selectedMime } : {};

    mediaRecorder = new MediaRecorder(stream, options);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.start(250); // Collect 250ms chunks
    console.log('[MIC] Recording started');
  } catch (err) {
    if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
      console.error('[MIC] Permission denied by user');
      throw new Error("Microphone access was denied. Please allow microphone access and try again.");
    }
    console.error('[MIC] Device or stream error:', err.name, err.message);
    throw new Error("Microphone is unavailable on this device.");
  }
}

/**
 * Stop MediaRecorder and return captured Audio Blob
 */
export function stopAudioRecording() {
  return new Promise((resolve, reject) => {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') {
      cleanupRecordingStream();
      console.warn('[MIC] No active recording session.');
      reject(new Error("No active recording session."));
      return;
    }

    mediaRecorder.onstop = () => {
      console.log('[MIC] Recording stopped');
      const mimeType = mediaRecorder.mimeType || 'audio/webm';
      const audioBlob = new Blob(audioChunks, { type: mimeType });

      cleanupRecordingStream();

      if (audioBlob.size === 0) {
        console.error('[MIC] Captured audio blob size is 0 bytes.');
        reject(new Error("Voice input could not be processed. Please try again."));
        return;
      }

      resolve(audioBlob);
    };

    try {
      mediaRecorder.stop();
    } catch (err) {
      console.error('[MIC] Error stopping MediaRecorder:', err);
      cleanupRecordingStream();
      reject(err);
    }
  });
}

/**
 * Transcribe Audio Blob using VEDA Backend (Sarvam saaras:v3 primary)
 */
export async function transcribeAudio(audioBlob, languageCode = 'hi-IN') {
  if (!audioBlob || audioBlob.size === 0) {
    console.error('[STT] Null or empty audio blob received');
    throw new Error("Voice input could not be processed. Please try again.");
  }

  console.log('[STT] Request started');
  console.log('[STT] Sarvam processing');

  try {
    const sttRes = await fetch(`/api/veda/stt?lang=${encodeURIComponent(languageCode)}`, {
      method: 'POST',
      headers: { 
        'Content-Type': audioBlob.type || 'audio/webm',
        'x-speech-language': languageCode 
      },
      body: audioBlob
    });

    if (!sttRes.ok) {
      throw new Error(`STT HTTP error (${sttRes.status})`);
    }

    const sttData = await sttRes.json();
    console.log('[STT] Transcript received');

    if (sttData.success && sttData.text) {
      const detected = sttData.languageUsed || languageCode;
      console.log(`[LANGUAGE] Detected language: ${detected}`);
      return sttData.text.trim();
    }

    throw new Error(sttData.error || "Voice input could not be processed. Please try again.");

  } catch (err) {
    console.error('[STT] Sarvam processing failed:', err.message || err);
    throw new Error("Voice input could not be processed. Please try again.");
  }
}

// Backward compatibility alias
export const transcribeAudioWithPuter = transcribeAudio;

function cleanupRecordingStream() {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => track.stop());
    mediaStream = null;
  }
  mediaRecorder = null;
  audioChunks = [];
}

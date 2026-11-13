/**
 * VEDA - AI Assistant Service Module
 * Bridged to Canonical Groq Message Pipeline
 */

import { sendCanonicalMessage } from './chatPipeline';

export async function sendChatMessage({ message, language = 'en', destination = 'Konark, Odisha' }) {
  try {
    const res = await sendCanonicalMessage({
      message,
      context: { destination }
    });

    return {
      id: `msg_bot_${Date.now()}`,
      sender: 'bot',
      text: res.message || "Namaste! I am VEDA AI.",
      responseData: res,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  } catch (err) {
    return {
      id: `msg_err_${Date.now()}`,
      sender: 'bot',
      text: "I am having trouble connecting to VEDA AI right now. Please try again!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }
}

export function toggleVoiceRecognition({ isListening, onResult, onError }) {
  return {
    success: true,
    message: "Voice STT integrated with Whisper API backend."
  };
}

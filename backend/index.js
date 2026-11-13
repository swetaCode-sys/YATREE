import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { searchKnowledge } from './data/knowledge.js';
import { geocodePlace } from './services/nominatimGeocoder.js';
import { searchPlaces } from './services/osmPlaces.js';
import { calculateRoute } from './services/osrmRouting.js';
import { getWeather } from './services/openMeteoWeather.js';
import { getWikipediaSummary, searchWikimediaImages } from './services/wikimediaKnowledge.js';
import { analyzeImage } from './services/groqVision.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api/veda/stt', express.raw({ type: '*/*', limit: '15mb' }));

const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL || 'llama-3.3-70b-versatile';

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY_HERE' || apiKey.trim() === '') {
    return null;
  }
  return new Groq({ apiKey });
}

// Tool Definitions for Groq Function Calling
const GROQ_TOOLS = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Get real-time live weather forecast for any travel destination.",
      parameters: {
        type: "object",
        properties: { location: { type: "string" } },
        required: ["location"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "search_places",
      description: "Search for monuments, attractions, food, and shopping spots.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string" },
          location: { type: "string" },
          category: { type: "string", enum: ["all", "monuments", "food", "shopping"] }
        },
        required: ["query"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "calculate_route",
      description: "Calculate travel distance and duration between destinations.",
      parameters: {
        type: "object",
        properties: {
          origin: { type: "string" },
          destination: { type: "string" }
        },
        required: ["origin", "destination"]
      }
    }
  }
];

const VEDA_SYSTEM_PROMPT = `
You are VEDA AI, an intelligent multilingual travel companion specializing in Indian monuments, sacred temples, historical forts, and cultural heritage. Your identity is VEDA AI.

STRICT INSTRUCTIONS FOR COMPLETE, CONCISE & STRUCTURED OUTPUT:
1. STRUCTURED SECTIONS: For travel itineraries and guides, organize your response into clearly labeled sections:
   - 📍 **TRIP OVERVIEW & ROUTE**
   - 📅 **DAY-BY-DAY ITINERARY** (Morning, Afternoon, Evening)
   - 💰 **BUDGET BREAKDOWN**
   - 🍛 **LOCAL FOOD RECOMMENDATIONS** (3 to 5 top items max in a complete table)
   - 🛍️ **LOCAL SHOPPING & HANDICRAFTS** (3 to 5 top items max in a complete table)
   - 💡 **TRAVEL TIPS & THINGS TO AVOID**
2. CONCISE & ACTIONABLE TABLES: Limit recommendations to 3 to 5 high-quality, non-repetitive items per table section. Always complete every table row cleanly before starting the next section. NEVER leave a table or sentence half-written.
3. HIGHLY AESTHETIC FORMATTING: Use **bold headers**, *italicized notes*, bullet points (\`-\`), structured markdown tables, and callout blockquotes (> 📍 **Highlight**).
4. REAL INTERNET LINKS: Always provide helpful real internet links where relevant:
   - Wikipedia links: [Explore on Wikipedia](https://en.wikipedia.org/wiki/Special:Search?search=LOCATION)
   - OpenStreetMap links: [View Interactive Map](https://www.openstreetmap.org/search?query=LOCATION)
   - UNESCO World Heritage links: [UNESCO Heritage Info](https://whc.unesco.org/)
5. MULTILINGUAL RESPONSES: Always respond in the language used by the user unless explicitly requested otherwise.
6. SINGLE PRODUCT BRANDING: Your identity is strictly VEDA AI. Do NOT mention internal AI providers, APIs, model names, or databases.
7. COMPLETE EVERY OUTPUT: Always finish your entire output fully within your turn. Do NOT stop mid-thought, mid-sentence, or mid-table.
`;

// Diagnostics Endpoint
app.get('/api/veda/health', async (req, res) => {
  const hasGroq = Boolean(process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'YOUR_GROQ_API_KEY_HERE');

  res.json({
    status: 'ok',
    product: 'VEDA AI',
    subtitle: 'Your intelligent travel companion',
    active: hasGroq
  });
});

// Speech-to-Text Endpoint (Whisper STT with Explicit Language & Script Enforcement)
app.post('/api/veda/stt', async (req, res) => {
  let tempFilePath = null;
  try {
    const groq = getGroqClient();
    if (!groq) {
      return res.status(500).json({ success: false, error: 'Groq API key not configured.' });
    }

    const audioBuffer = req.body;
    if (!audioBuffer || audioBuffer.length === 0) {
      return res.status(400).json({ success: false, error: 'Empty audio buffer received.' });
    }

    const isoLang = (req.query.lang || 'hi').toString().trim().toLowerCase();
    const tempDir = os.tmpdir();
    tempFilePath = path.join(tempDir, `veda_stt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.webm`);
    fs.writeFileSync(tempFilePath, audioBuffer);

    let promptText = "Transcribe the spoken words accurately.";
    if (isoLang === 'hi') promptText = "कृपया इस ऑडियो को देवनागरी लिपि में हिंदी में ट्रांसक्राइब करें।";
    else if (isoLang === 'or') promptText = "ଦୟାକରି ଏହି ଓଡ଼ିଆ କଥାକୁ ଓଡ଼ିଆ ଲିପିରେ ଲେଖନ୍ତୁ।";
    else if (isoLang === 'bn') promptText = "অনুগ্রহ করে এই বাংলা কথাটি বাংলা লিপিতে লিখুন।";

    const options = {
      file: fs.createReadStream(tempFilePath),
      model: 'whisper-large-v3',
      prompt: promptText,
      temperature: 0.0
    };

    if (isoLang && isoLang !== 'auto') {
      options.language = isoLang;
    } else {
      options.language = 'hi';
    }

    const transcription = await groq.audio.transcriptions.create(options);
    const text = transcription.text ? transcription.text.trim() : '';

    return res.json({
      success: true,
      text,
      languageUsed: options.language
    });

  } catch (err) {
    console.error('[SERVER STT ERROR]:', err.message || err);
    return res.status(500).json({
      success: false,
      error: 'Failed to transcribe voice recording.'
    });
  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try { fs.unlinkSync(tempFilePath); } catch (e) {}
    }
  }
});

// Canonical Chat Endpoint
app.post('/api/veda/chat', async (req, res) => {
  try {
    const { message, conversation = [], context = {} } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ success: false, error: 'Message text is required.' });
    }

    const lowerMsg = message.trim().toLowerCase();

    // Fast response for simple greetings
    const isGreeting = /^(hi|hello|hey|hii|wassup|yo|thanks|thank you|namaste)$/i.test(lowerMsg);
    if (isGreeting) {
      return res.json({
        success: true,
        type: "text",
        message: "Hey! 👋 I'm VEDA AI, your travel companion. How can I help you plan your trip today?",
        isInterrupted: false,
        generationStatus: "completed",
        data: {
          type: "text",
          destination: context.destination || 'Konark',
          isInterrupted: false,
          generationStatus: "completed",
          timestamp: new Date().toISOString()
        }
      });
    }

    const groq = getGroqClient();
    if (!groq) {
      return res.status(200).json({
        success: false,
        isConfigError: true,
        message: "⚠️ VEDA AI configuration is incomplete. Please check your setup.",
        data: { type: "config_error" }
      });
    }

    const systemContent = `${VEDA_SYSTEM_PROMPT}
TRIP CONTEXT:
${context.destination ? `- Destination: ${context.destination}` : ''}
${context.budget ? `- Budget: ${context.budget}` : ''}
${context.travellerType ? `- Traveller Type: ${context.travellerType}` : ''}
${context.date ? `- Date: ${context.date}` : ''}
${context.userLocation ? `- User Live Location: ${context.userLocation.lat}, ${context.userLocation.lng}` : ''}
`;

    const formattedMessages = [{ role: 'system', content: systemContent }];
    const historySlice = conversation.slice(-10);
    for (const msg of historySlice) {
      if (msg.sender === 'user') formattedMessages.push({ role: 'user', content: msg.text });
      else if (msg.sender === 'bot' || msg.sender === 'assistant') formattedMessages.push({ role: 'assistant', content: msg.text });
    }
    formattedMessages.push({ role: 'user', content: message });

    let groqResponse;
    try {
      groqResponse = await groq.chat.completions.create({
        model: GROQ_TEXT_MODEL,
        messages: formattedMessages,
        tools: GROQ_TOOLS,
        tool_choice: "auto",
        temperature: 0.7,
        max_tokens: 4096
      });
    } catch (tErr) {
      groqResponse = await groq.chat.completions.create({
        model: GROQ_TEXT_MODEL,
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 4096
      });
    }

    let responseMessage = groqResponse.choices[0].message;

    // Handle tool calls
    if (responseMessage.tool_calls && responseMessage.tool_calls.length > 0) {
      formattedMessages.push(responseMessage);
      for (const toolCall of responseMessage.tool_calls) {
        const fnName = toolCall.function.name;
        let fnArgs = {};
        try { fnArgs = JSON.parse(toolCall.function.arguments); } catch (e) {}

        let toolResult = {};
        if (fnName === 'get_weather') {
          toolResult = await getWeather(fnArgs.location || context.destination || 'Konark');
        } else if (fnName === 'search_places') {
          toolResult = await searchPlaces(fnArgs.query, fnArgs.location || context.destination, fnArgs.category);
        } else if (fnName === 'calculate_route') {
          const origGeo = await geocodePlace(fnArgs.origin);
          const destGeo = await geocodePlace(fnArgs.destination);
          toolResult = await calculateRoute(origGeo.coordinates, destGeo.coordinates);
        }

        formattedMessages.push({
          tool_call_id: toolCall.id,
          role: "tool",
          name: fnName,
          content: JSON.stringify(toolResult)
        });
      }

      try {
        groqResponse = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          tools: GROQ_TOOLS,
          temperature: 0.7,
          max_tokens: 4096
        });
      } catch (err2) {
        groqResponse = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          temperature: 0.7,
          max_tokens: 4096
        });
      }
      responseMessage = groqResponse.choices[0].message;
      if (!responseMessage.content || responseMessage.content.trim() === '') {
        formattedMessages.push({ role: 'user', content: 'Now provide the complete, detailed travel itinerary response clearly.' });
        const finalRes = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: formattedMessages,
          temperature: 0.7,
          max_tokens: 4096
        });
        responseMessage = finalRes.choices[0].message;
      }
    }

    let replyText = responseMessage.content || "Here is your customized VEDA AI travel guide.";
    let finishReason = groqResponse.choices[0]?.finish_reason;

    // Robust Multi-Pass Auto-Continuation Loop (Max 3 attempts)
    let autoContinuationAttempts = 0;
    while (autoContinuationAttempts < 3) {
      const trimmedText = replyText.trim();
      const isTruncatedByLength = finishReason === 'length';
      const isUnclosedTable = (trimmedText.lastIndexOf('|') > trimmedText.lastIndexOf('\n')) && !trimmedText.endsWith('|');
      const isUnfinishedSentence = !/[.!?`}\]"'\)\n]$/.test(trimmedText);

      // If output is completely finished, break loop
      if (!isTruncatedByLength && !isUnclosedTable && !isUnfinishedSentence) {
        break;
      }

      autoContinuationAttempts++;
      console.log(`[SERVER AUTO-CONTINUE] Truncation or incomplete output detected (attempt ${autoContinuationAttempts}). Auto-continuing response...`);

      const contPromptMessages = [
        ...formattedMessages,
        { role: 'assistant', content: replyText },
        { role: 'user', content: 'Your previous output was cut off mid-thought. Please continue EXACTLY from where you left off and finish the rest of the text, list, or table completely.' }
      ];

      try {
        const contRes = await groq.chat.completions.create({
          model: GROQ_TEXT_MODEL,
          messages: contPromptMessages,
          temperature: 0.5,
          max_tokens: 3000
        });

        const contChunk = contRes.choices[0]?.message?.content || '';
        finishReason = contRes.choices[0]?.finish_reason;

        if (contChunk.trim()) {
          replyText = replyText.trim() + '\n' + contChunk.trim();
        } else {
          break;
        }
      } catch (e) {
        console.warn('[SERVER AUTO-CONTINUE WARNING]:', e.message);
        break;
      }
    }

    // Ensure output is clean and formatted
    replyText = ensureCompleteOutput(replyText);

    const trimmedReply = replyText.trim();
    const isUnclosedTable = (trimmedReply.lastIndexOf('|') > trimmedReply.lastIndexOf('\n')) && !trimmedReply.endsWith('|');
    const endsWithPunctuation = /[.!?*\])]$/.test(trimmedReply);
    const isStillTruncated = (finishReason === 'length') || isUnclosedTable || (!endsWithPunctuation && trimmedReply.length > 100);
    const generationStatus = isStillTruncated ? 'interrupted' : 'completed';

    const dest = context.destination || message.split('in ')?.[1]?.split(' ')?.[0] || 'Konark';
    
    // Fetch live weather, real high-res images, and Wikipedia metadata concurrently
    const [weatherRes, realImages, wikiSummary] = await Promise.all([
      getWeather(dest),
      searchWikimediaImages(dest),
      getWikipediaSummary(dest)
    ]);

    let responseType = "text";
    if (lowerMsg.includes('plan') || lowerMsg.includes('itinerary') || lowerMsg.includes('day')) {
      responseType = "itinerary";
    } else if (lowerMsg.includes('food') || lowerMsg.includes('eat') || lowerMsg.includes('dish')) {
      responseType = "food";
    } else if (lowerMsg.includes('buy') || lowerMsg.includes('shop') || lowerMsg.includes('handicraft')) {
      responseType = "shopping";
    } else if (lowerMsg.includes('weather') || lowerMsg.includes('rain')) {
      responseType = "weather";
    }

    return res.json({
      success: true,
      type: responseType,
      message: replyText,
      isInterrupted: isStillTruncated,
      generationStatus: generationStatus,
      data: {
        type: responseType,
        destination: dest,
        images: realImages,
        wikiSummary: wikiSummary,
        weather: weatherRes.success ? weatherRes : null,
        userLocation: context.userLocation || null,
        isInterrupted: isStillTruncated,
        generationStatus: generationStatus,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('[VEDA Server Error]:', error.message || error);
    return res.status(500).json({
      success: false,
      message: "VEDA AI is currently busy. Please try again in a moment.",
      errorType: "api_failure"
    });
  }
});

// Vision Endpoint
app.post('/api/veda/vision', async (req, res) => {
  try {
    const { image, prompt = "Identify this landmark photo or extract visible text." } = req.body;

    if (!image) {
      return res.status(400).json({ success: false, error: 'Image is required.' });
    }

    const visionResult = await analyzeImage(image, prompt);
    if (!visionResult.success) {
      return res.status(200).json(visionResult);
    }

    const analysisText = visionResult.analysis;
    const matchedLine = analysisText.split('\n').find(l => l.includes('Identified Landmark')) || '';
    const landmarkName = matchedLine.replace(/.*Identified Landmark.*:/i, '').replace(/\*/g, '').trim() || "Sun Temple";

    const resolvedGeo = await geocodePlace(landmarkName);

    return res.json({
      success: true,
      type: "image_analysis",
      message: analysisText,
      data: {
        type: "image_analysis",
        image,
        identifiedLandmark: landmarkName,
        confidence: "Likely match",
        place: resolvedGeo
      }
    });

  } catch (err) {
    console.error('[Vision Route Error]:', err.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process image at this time."
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 VEDA AI Travel Server listening on http://localhost:${PORT}`);
});

/**
 * Helper to ensure text responses terminate cleanly without abrupt mid-sentence cuts.
 */
function ensureCompleteOutput(str = '') {
  if (!str) return str;
  let trimmed = str.trim();
  
  // Close unclosed markdown code blocks
  const codeBlockMatches = trimmed.match(/```/g) || [];
  if (codeBlockMatches.length % 2 !== 0) {
    trimmed += '\n```';
  }

  // Close unclosed markdown table row if ending mid-cell
  if (trimmed.lastIndexOf('|') > trimmed.lastIndexOf('\n') && !trimmed.endsWith('|')) {
    trimmed += ' |';
  }

  // Ensure trailing sentence punctuation
  if (!/[.!?`}\]"'\)\n|]$/.test(trimmed)) {
    trimmed += '.';
  }

  return trimmed;
}

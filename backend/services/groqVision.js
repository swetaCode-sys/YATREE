import Groq from 'groq-sdk';

/**
 * Groq Vision API Service Module
 * Uses Groq's supported multimodal vision model (qwen/qwen3.6-27b)
 * for monument photo analysis, landmark identification, and image OCR text translation.
 */

function getGroqClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'YOUR_GROQ_API_KEY_HERE' || apiKey.trim() === '') {
    return null;
  }
  return new Groq({ apiKey });
}

export async function analyzeImage(imageBase64, prompt = "Analyze this travel image") {
  const groq = getGroqClient();
  if (!groq) {
    return {
      success: false,
      isConfigError: true,
      message: "Groq API key is not configured. Please add `GROQ_API_KEY` to `.env`."
    };
  }

  const visionModelsToTry = [
    process.env.GROQ_VISION_MODEL || 'qwen/qwen3.6-27b',
    'qwen/qwen3.6-27b',
    'openai/gpt-oss-120b'
  ];

  const formattedImage = imageBase64.startsWith('data:image') 
    ? imageBase64 
    : `data:image/jpeg;base64,${imageBase64}`;

  const systemPrompt = `
You are VEDA AI Vision Concierge. Your job is to analyze uploaded travel photos of Indian monuments, architecture, food, and cultural artifacts, or extract visible text from signboards/menus.

Structure your response into:
1. **Identified Landmark / Subject**: Name of the monument, object, or signboard text.
2. **Confidence Level**: Specify "Likely match", "Possible match", or "Unable to verify".
3. **Architecture & History / OCR Translation**: Historical period, dynasty, or translated text.
4. **Visitor Insight**: Summary for a traveller.
  `;

  for (const modelName of visionModelsToTry) {
    try {
      const response = await groq.chat.completions.create({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: formattedImage } }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.5
      });

      const replyText = response.choices[0]?.message?.content;
      if (replyText) {
        return {
          success: true,
          analysis: replyText,
          modelUsed: modelName
        };
      }
    } catch (err) {
      console.warn(`[Groq Vision Model ${modelName} warning]:`, err.message);
    }
  }

  return {
    success: false,
    message: "Image analysis is currently unavailable. Please check image format or try again."
  };
}

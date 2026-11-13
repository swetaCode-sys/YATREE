import { getApiBaseUrl } from '../config/api';

async function readJsonSafe(res) {
  const text = await res.text();
  try { return text ? JSON.parse(text) : {}; } catch { return { message: text || `HTTP ${res.status}` }; }
}

function errorFromResponse(res, data) {
  const errObj = data?.error || {};
  let category = errObj?.code || data?.error || 'BACKEND_ERROR';
  
  if (res.status === 401) category = 'GEMINI_AUTH_ERROR';
  else if (res.status === 400) category = 'BAD_REQUEST';
  else if (res.status === 403) category = 'PERMISSION_ERROR';
  else if (res.status === 413) category = 'IMAGE_TOO_LARGE';
  else if (res.status === 429) category = 'RATE_LIMIT';
  else if (res.status === 500) category = 'VEDA_SERVER_ERROR';
  else if (res.status === 503) category = 'SERVICE_UNAVAILABLE';

  const err = new Error(errObj?.message || data?.message || `Server returned HTTP ${res.status}.`);
  err.category = category;
  err.status = res.status;
  err.details = data;
  return err;
}

export class ApiClient {
  static async checkHealth() {
    const baseUrl = getApiBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/health`, { cache: 'no-store' });
      const data = await readJsonSafe(res);
      if (!res.ok) throw errorFromResponse(res, data);
      return { success: true, status: 'healthy', baseUrl, data };
    } catch (err) {
      return { success: false, status: 'offline', category: err.category || 'NETWORK_ERROR', baseUrl, message: err.message };
    }
  }

  static async testGroq() {
    const baseUrl = getApiBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/groq-test`, { cache: 'no-store' });
      const data = await readJsonSafe(res);
      if (!res.ok) throw errorFromResponse(res, data);
      return data;
    } catch (err) {
      return { success: false, error: err.category || 'NETWORK_ERROR', status: err.status || 0, message: err.message };
    }
  }

  static async debugImage(imageBlob) {
    const baseUrl = getApiBaseUrl();
    const formData = new FormData();
    formData.append('image', imageBlob, 'capture.jpg');
    try {
      const res = await fetch(`${baseUrl}/debug-image`, { method: 'POST', body: formData });
      const data = await readJsonSafe(res);
      if (!res.ok) throw errorFromResponse(res, data);
      return data;
    } catch (err) {
      return { success: false, error: err.category || 'NETWORK_ERROR', status: err.status || 0, message: err.message };
    }
  }

  static async analyzeHeritageImage(imageBlob, cropBlob = null, userClue = null) {
    const baseUrl = getApiBaseUrl();
    const formData = new FormData();
    formData.append('image', imageBlob, 'capture.jpg');
    if (cropBlob) {
      formData.append('cropImage', cropBlob, 'crop.jpg');
    }
    if (userClue) {
      formData.append('userClue', userClue);
    }

    let res;
    try {
      res = await fetch(`${baseUrl}/heritage/analyze`, { method: 'POST', body: formData, cache: 'no-store' });
    } catch (err) {
      const network = new Error(`Cannot reach YATREE VEDA server at ${baseUrl}.`);
      network.category = 'NETWORK_ERROR';
      network.cause = err;
      throw network;
    }
    if (res.status === 404) {
      try {
        res = await fetch(`${baseUrl}/recognize`, { method: 'POST', body: formData, cache: 'no-store' });
      } catch (fallbackErr) {
        const network = new Error(`Cannot reach YATREE VEDA server at ${baseUrl}.`);
        network.category = 'NETWORK_ERROR';
        network.cause = fallbackErr;
        throw network;
      }
    }
    const data = await readJsonSafe(res);
    if (!res.ok) throw errorFromResponse(res, data);
    return data;
  }

  static async chatAboutHeritage(monumentData, conversationHistory = [], question = '', imageBase64 = null) {
    const baseUrl = getApiBaseUrl();
    try {
      const res = await fetch(`${baseUrl}/heritage/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monument: monumentData,
          history: conversationHistory,
          question: question,
          image: imageBase64
        })
      });
      const data = await readJsonSafe(res);
      if (!res.ok) throw errorFromResponse(res, data);
      return data;
    } catch (err) {
      console.error("[API CLIENT] Heritage Chat failed:", err);
      throw err;
    }
  }

  static async recognizeImage(imageBlob, cropBlob = null, userClue = null) {
    return this.analyzeHeritageImage(imageBlob, cropBlob, userClue);
  }

  static async getMonuments() {
    const res = await fetch(`${getApiBaseUrl()}/monuments`, { cache: 'no-store' });
    const data = await readJsonSafe(res);
    if (!res.ok) throw errorFromResponse(res, data);
    return data;
  }

  static async getMonumentById(id) {
    const res = await fetch(`${getApiBaseUrl()}/monuments/${encodeURIComponent(id)}`);
    const data = await readJsonSafe(res);
    if (!res.ok) throw errorFromResponse(res, data);
    return data;
  }

  static async getVideoAsset(id, language = 'en') {
    const res = await fetch(`${getApiBaseUrl()}/monuments/${encodeURIComponent(id)}/video?lang=${encodeURIComponent(language)}`);
    const data = await readJsonSafe(res);
    if (!res.ok) throw errorFromResponse(res, data);
    return data;
  }

  static async getARConfig(id) {
    const res = await fetch(`${getApiBaseUrl()}/monuments/${encodeURIComponent(id)}/ar`);
    const data = await readJsonSafe(res);
    if (!res.ok) throw errorFromResponse(res, data);
    return data;
  }
}

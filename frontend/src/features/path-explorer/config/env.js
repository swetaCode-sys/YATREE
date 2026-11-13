// Centralized Environment Configuration supporting Vite & React App env vars

const rawKey =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_MAPPLS_API_KEY) ||
  (typeof process !== "undefined" && process.env && (process.env.VITE_MAPPLS_API_KEY || process.env.REACT_APP_MAPPLS_API_KEY));

export const MAPPLS_CONFIG = {
  apiKey: rawKey && rawKey !== "YOUR_MAPPLS_API_KEY" ? rawKey : null,
  isConfigured: Boolean(rawKey && rawKey !== "YOUR_MAPPLS_API_KEY"),
};

export const validateMapplsConfig = () => {
  if (!MAPPLS_CONFIG.isConfigured) {
    console.warn("Mappls API status: Key missing or using placeholder in environment variables.");
    return false;
  }
  console.log("Mappls API status: Key configured");
  return true;
};

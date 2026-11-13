import { MAPPLS_CONFIG, validateMapplsConfig } from "../config/env";

/**
 * Mappls (MapmyIndia) Service Layer
 * Centralizes Mappls Map SDK initialization & REST API integrations.
 */

export const initMapplsSDK = (callback) => {
  if (!validateMapplsConfig()) {
    console.warn("Mappls SDK not loaded: Key not configured in environment variables.");
    if (callback) callback(false);
    return;
  }

  const scriptId = "mappls-sdk-script";
  if (document.getElementById(scriptId)) {
    if (callback) callback(true);
    return;
  }

  const script = document.createElement("script");
  script.id = scriptId;
  script.src = `https://apis.mappls.com/advancedmaps/v1/${MAPPLS_CONFIG.apiKey}/map_load?v=3.0`;
  script.async = true;
  script.onload = () => {
    console.log("Mappls SDK loaded successfully");
    if (callback) callback(true);
  };
  script.onerror = () => {
    console.error("Failed to load Mappls SDK");
    if (callback) callback(false);
  };

  document.head.appendChild(script);
};

export const fetchMapplsNearbyPlaces = async (lat, lng, category = "hotel") => {
  if (!MAPPLS_CONFIG.isConfigured) {
    return null;
  }

  try {
    const res = await fetch(
      `https://apis.mappls.com/advancedmaps/v1/${MAPPLS_CONFIG.apiKey}/still_map?center=${lat},${lng}&keywords=${encodeURIComponent(category)}`
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error("Mappls Nearby API Error:", error.message);
    return null;
  }
};

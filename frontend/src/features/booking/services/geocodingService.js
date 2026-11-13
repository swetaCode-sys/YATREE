/**
 * Geocoding & POI Discovery Service
 * Uses Geoapify (VITE_GEOAPIFY_API_KEY) with debounced Nominatim fallback.
 */

let debounceTimer = null;

export async function geocodeSearch(query) {
  if (!query || !query.trim()) return [];

  const apiKey = import.meta.env.VITE_GEOAPIFY_API_KEY;

  // 1. Try Geoapify API if configured
  if (apiKey && apiKey !== 'your_geoapify_key') {
    try {
      const geoapifyUrl = `https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(query)}&countrycodes=in&apiKey=${apiKey}`;
      const res = await fetch(geoapifyUrl);
      if (res.ok) {
        const data = await res.json();
        return (data.features || []).map((f) => ({
          name: f.properties.name || f.properties.formatted,
          city: f.properties.city || f.properties.county || 'All India',
          state: f.properties.state || 'India',
          lat: f.geometry.coordinates[1],
          lng: f.geometry.coordinates[0],
          formatted: f.properties.formatted
        }));
      }
    } catch (e) {
      console.warn('Geoapify geocoding failed, falling back to Nominatim', e);
    }
  }

  // 2. Nominatim OpenStreetMap Fallback with 500ms Debounce
  return new Promise((resolve) => {
    if (debounceTimer) clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
      try {
        const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=in&limit=5`;
        const res = await fetch(nomUrl, {
          headers: { 'User-Agent': 'VedaAITravelPlatform/1.0' }
        });
        if (res.ok) {
          const data = await res.json();
          const results = data.map((item) => ({
            name: item.display_name.split(',')[0],
            city: item.display_name.split(',')[1]?.trim() || 'All India',
            state: item.display_name.split(',')[2]?.trim() || 'India',
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            formatted: item.display_name
          }));
          resolve(results);
        } else {
          resolve([]);
        }
      } catch (err) {
        console.warn('Nominatim geocoding error:', err);
        resolve([]);
      }
    }, 400);
  });
}

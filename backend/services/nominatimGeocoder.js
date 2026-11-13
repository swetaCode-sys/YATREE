/**
 * Nominatim Geocoding Provider Service
 * 
 * Provides forward and reverse geocoding via OpenStreetMap Nominatim.
 * Complies with Nominatim usage policy:
 * - Server-side proxy calls only
 * - Custom identifying User-Agent header
 * - In-memory response caching
 */

const NOMINATIM_BASE = process.env.NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';

// In-memory cache for geocoding queries
const geocodeCache = new Map();

export async function geocodePlace(placeName = '') {
  if (!placeName || placeName.trim() === '') return null;

  const query = placeName.trim().toLowerCase();
  if (geocodeCache.has(query)) {
    return geocodeCache.get(query);
  }

  try {
    const url = `${NOMINATIM_BASE}/search?q=${encodeURIComponent(placeName)}&format=json&limit=1&addressdetails=1`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'VirasatBharatVedaConcierge/1.0 (contact@virasatbharat.org)'
      }
    });

    if (res.ok) {
      const data = await res.json();
      if (data && data.length > 0) {
        const item = data[0];
        const result = {
          placeId: `osm_${item.osm_type}_${item.osm_id}`,
          name: item.display_name.split(',')[0],
          fullName: item.display_name,
          coordinates: {
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          },
          address: item.address?.city || item.address?.state || item.display_name,
          category: item.type || 'attraction',
          osmUrl: `https://www.openstreetmap.org/${item.osm_type}/${item.osm_id}`
        };

        geocodeCache.set(query, result);
        return result;
      }
    }
  } catch (err) {
    console.warn('[Nominatim Geocoder Warning]:', err.message);
  }

  // Approx fallback coordinates for major Indian heritage cities
  return getApproxCoordinates(placeName);
}

export async function reverseGeocode(lat, lng) {
  try {
    const url = `${NOMINATIM_BASE}/reverse?lat=${lat}&lon=${lng}&format=json`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'VirasatBharatVedaConcierge/1.0 (contact@virasatbharat.org)'
      }
    });

    if (res.ok) {
      const item = await res.json();
      return {
        name: item.display_name.split(',')[0],
        fullName: item.display_name,
        address: item.address?.city || item.address?.state || item.display_name
      };
    }
  } catch (err) {
    console.warn('[Nominatim Reverse Warning]:', err.message);
  }
  return { name: "Current Location", fullName: "Selected Location" };
}

function getApproxCoordinates(cityName = '') {
  const c = cityName.toLowerCase();
  let coords = { lat: 20.2961, lng: 85.8245 };

  if (c.includes('konark')) coords = { lat: 19.8876, lng: 86.0945 };
  else if (c.includes('puri')) coords = { lat: 19.8135, lng: 85.8312 };
  else if (c.includes('bhubaneswar')) coords = { lat: 20.2961, lng: 85.8245 };
  else if (c.includes('jaipur')) coords = { lat: 26.9124, lng: 75.7873 };
  else if (c.includes('hampi')) coords = { lat: 15.3350, lng: 76.4600 };
  else if (c.includes('delhi')) coords = { lat: 28.6139, lng: 77.2090 };

  return {
    placeId: `approx_${Date.now()}`,
    name: cityName,
    fullName: cityName,
    coordinates: coords,
    address: cityName,
    category: "Attraction",
    osmUrl: `https://www.openstreetmap.org/#map=12/${coords.lat}/${coords.lng}`
  };
}

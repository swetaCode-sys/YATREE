import { searchKnowledge } from '../data/knowledge.js';

/**
 * Google Places API (New) Service Layer
 * 
 * Interacts with Google Places API endpoints when `GOOGLE_MAPS_SERVER_KEY` is set.
 * Provides fallback to local verified heritage dataset when Google key is not present.
 */

const GOOGLE_SERVER_KEY = process.env.GOOGLE_MAPS_SERVER_KEY;

function isGooglePlacesAvailable() {
  return Boolean(
    GOOGLE_SERVER_KEY && 
    GOOGLE_SERVER_KEY !== 'YOUR_GOOGLE_SERVER_KEY_HERE' && 
    GOOGLE_SERVER_KEY.trim() !== ''
  );
}

/**
 * Search places by text or category using Google Places API (New) or fallback dataset
 */
export async function searchPlaces(query, location = '', category = 'all') {
  if (isGooglePlacesAvailable()) {
    try {
      const textQuery = location ? `${query} in ${location}` : query;
      const url = 'https://places.googleapis.com/v1/places:searchText';
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_SERVER_KEY,
          'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.photos,places.types'
        },
        body: JSON.stringify({ textQuery, maxResultCount: 5 })
      });

      if (response.ok) {
        const data = await response.json();
        const rawPlaces = data.places || [];
        return rawPlaces.map(p => ({
          placeId: p.id,
          name: p.displayName?.text || query,
          address: p.formattedAddress || location,
          rating: p.rating || 4.5,
          reviewsCount: p.userRatingCount || 100,
          coordinates: {
            lat: p.location?.latitude || 20.2961,
            lng: p.location?.longitude || 85.8245
          },
          photoUrl: p.photos?.[0] ? `https://places.googleapis.com/v1/${p.photos[0].name}/media?key=${GOOGLE_SERVER_KEY}&maxHeightPx=400` : null,
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.displayName?.text || query)}&query_place_id=${p.id}`,
          category: category !== 'all' ? category : (p.types?.[0] || 'Attraction')
        }));
      }
    } catch (err) {
      console.warn('[Google Places API Warning, fallback active]:', err.message);
    }
  }

  // Fallback to verified local custom dataset
  const localData = searchKnowledge(query, category);
  const places = [];

  // Convert local monument knowledge to Place schema
  (localData.monuments || []).forEach(m => {
    places.push({
      placeId: m.id,
      name: m.name,
      address: m.location,
      rating: 4.8,
      reviewsCount: 1250,
      coordinates: getApproxCoordinates(m.city),
      photoUrl: null,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.name + ' ' + m.location)}`,
      category: "Monument",
      description: m.significance,
      bestTimeToVisit: m.bestTimeToVisit,
      tips: m.tips
    });
  });

  // Convert local food knowledge
  (localData.food || []).forEach(reg => {
    reg.dishes.forEach(d => {
      places.push({
        placeId: `food_${d.name.toLowerCase().replace(/\s+/g, '_')}`,
        name: d.name,
        address: reg.region,
        rating: 4.7,
        reviewsCount: 450,
        coordinates: getApproxCoordinates(reg.region),
        photoUrl: null,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.name + ' ' + reg.region)}`,
        category: "Restaurant / Food",
        description: d.description,
        avgPrice: d.avgPrice,
        type: d.type
      });
    });
  });

  return places;
}

/**
 * Resolve single place details by Place ID or name
 */
export async function resolvePlace(placeName, location = '') {
  const results = await searchPlaces(placeName, location, 'all');
  if (results.length > 0) return results[0];

  return {
    placeId: `custom_${Date.now()}`,
    name: placeName,
    address: location || "India",
    rating: 4.5,
    coordinates: getApproxCoordinates(location),
    photoUrl: null,
    googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeName + ' ' + location)}`,
    category: "Attraction"
  };
}

/**
 * Helper for approximate fallback coordinates
 */
function getApproxCoordinates(cityName = '') {
  const c = cityName.toLowerCase();
  if (c.includes('konark')) return { lat: 19.8876, lng: 86.0945 };
  if (c.includes('puri')) return { lat: 19.8135, lng: 85.8312 };
  if (c.includes('bhubaneswar')) return { lat: 20.2961, lng: 85.8245 };
  if (c.includes('jaipur')) return { lat: 26.9124, lng: 75.7873 };
  if (c.includes('hampi')) return { lat: 15.3350, lng: 76.4600 };
  if (c.includes('delhi')) return { lat: 28.6139, lng: 77.2090 };
  if (c.includes('varanasi')) return { lat: 25.3176, lng: 82.9739 };
  if (c.includes('agra')) return { lat: 27.1767, lng: 78.0081 };
  return { lat: 20.2961, lng: 85.8245 };
}

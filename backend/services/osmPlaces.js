import { geocodePlace } from './nominatimGeocoder.js';
import { searchKnowledge } from '../data/knowledge.js';

/**
 * Place Discovery Provider Service
 */

const OVERPASS_ENDPOINT = process.env.OVERPASS_ENDPOINT || 'https://overpass-api.de/api/interpreter';

// Curated Heritage Image Mapping
const PLACE_PHOTO_MAP = {
  'konark sun temple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Konark_Sun_Temple_2024.jpg/800px-Konark_Sun_Temple_2024.jpg',
  'shree jagannath temple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Jagnnath_Temple%2C_Puri.jpg/800px-Jagnnath_Temple%2C_Puri.jpg',
  'puri jagannath temple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Jagnnath_Temple%2C_Puri.jpg/800px-Jagnnath_Temple%2C_Puri.jpg',
  'lingaraj temple': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Lingaraj_Temple_Bhubaneswar.jpg/800px-Lingaraj_Temple_Bhubaneswar.jpg',
  'amer fort': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Amer_Fort_Jaipur.jpg/800px-Amer_Fort_Jaipur.jpg',
  'amber fort': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Amer_Fort_Jaipur.jpg/800px-Amer_Fort_Jaipur.jpg',
  'qutub minar': 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Qutub_Minar_2022.jpg/800px-Qutub_Minar_2022.jpg',
  'hampi': 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Hampi_chariot_structure.jpg/800px-Hampi_chariot_structure.jpg',
  'taj mahal': 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/TAJ_MAHAL_2.jpg/800px-TAJ_MAHAL_2.jpg',
  'chandrabhaga beach': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Chandrabhaga_Beach_Konark.jpg/800px-Chandrabhaga_Beach_Konark.jpg'
};

export async function searchPlaces(query, location = '', category = 'all') {
  // Check local verified dataset first
  const localData = searchKnowledge(query, category);
  const places = [];

  (localData.monuments || []).forEach(m => {
    const pKey = m.name.toLowerCase();
    places.push({
      placeId: m.id,
      name: m.name,
      address: m.location,
      rating: 4.8,
      coordinates: getApproxCoordinates(m.city),
      photoUrl: PLACE_PHOTO_MAP[pKey] || m.photoUrl || null,
      category: "Monument",
      description: m.significance,
      bestTimeToVisit: m.bestTimeToVisit,
      tips: m.tips
    });
  });

  (localData.food || []).forEach(reg => {
    reg.dishes.forEach(d => {
      places.push({
        placeId: `food_${d.name.toLowerCase().replace(/\s+/g, '_')}`,
        name: d.name,
        address: reg.region,
        rating: 4.7,
        coordinates: getApproxCoordinates(reg.region),
        photoUrl: null,
        category: "Restaurant / Local Delicacy",
        description: d.description,
        avgPrice: d.avgPrice
      });
    });
  });

  if (places.length > 0) {
    return places;
  }

  // Fallback to geocoding lookup
  try {
    const geo = await geocodePlace(location || query);
    if (geo && geo.coordinates) {
      const pKey = (geo.name || query).toLowerCase();
      return [{
        placeId: `geo_${Date.now()}`,
        name: geo.name || query,
        address: geo.address || location,
        rating: 4.6,
        coordinates: geo.coordinates,
        photoUrl: PLACE_PHOTO_MAP[pKey] || null,
        category: "Attraction",
        description: `Popular heritage landmark in ${location || query}.`
      }];
    }
  } catch (err) {
    console.warn('[Geocode Lookup Warning]:', err.message);
  }

  return [];
}

function getApproxCoordinates(cityName = '') {
  const c = cityName.toLowerCase();
  if (c.includes('konark')) return { lat: 19.8876, lng: 86.0945 };
  if (c.includes('puri')) return { lat: 19.8135, lng: 85.8312 };
  if (c.includes('bhubaneswar')) return { lat: 20.2961, lng: 85.8245 };
  if (c.includes('jaipur')) return { lat: 26.9124, lng: 75.7873 };
  if (c.includes('hampi')) return { lat: 15.3350, lng: 76.4600 };
  if (c.includes('delhi')) return { lat: 28.6139, lng: 77.2090 };
  if (c.includes('agra')) return { lat: 27.1767, lng: 78.0081 };
  return { lat: 19.8876, lng: 86.0945 };
}

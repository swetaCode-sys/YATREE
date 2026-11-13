// 10-Minute Cache TTL
const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_PLACES_LIMIT = 100;

const cache = {
  search: {},
  places: {},
  directions: {},
};
const pendingRequests = {};

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.nchc.org.tw/api/interpreter",
];

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10;
};

// Nominatim Location Search
export const searchLocation = async (query, signal) => {
  if (!query || query.trim().length < 2) return [];
  const cacheKey = query.trim().toLowerCase();
  
  const cached = cache.search[cacheKey];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  if (pendingRequests[`search_${cacheKey}`]) {
    return pendingRequests[`search_${cacheKey}`];
  }

  const promise = (async () => {
    try {
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=8`;
      const response = await fetch(url, {
        headers: { "Accept-Language": "en" },
        signal: signal,
      });

      if (!response.ok) return [];
      const data = await response.json();

      const results = data.map((item) => ({
        name: item.display_name,
        shortName: item.address
          ? item.address.city ||
            item.address.town ||
            item.address.village ||
            item.address.county ||
            item.display_name.split(",")[0]
          : item.display_name.split(",")[0],
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
        type: item.type,
        category: item.class,
      }));

      cache.search[cacheKey] = { timestamp: Date.now(), data: results };
      return results;
    } catch (error) {
      if (error.name === "AbortError") return [];
      console.error("Nominatim Search Error:", error.message);
      return [];
    } finally {
      delete pendingRequests[`search_${cacheKey}`];
    }
  })();

  pendingRequests[`search_${cacheKey}`] = promise;
  return promise;
};

const CATEGORY_IMAGES = {
  hotels: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=500&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=500&auto=format&fit=crop&q=80"
  ],
  restaurants: [
    "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80"
  ],
  food: [
    "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=500&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500&auto=format&fit=crop&q=80"
  ],
  cafes: [
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500&auto=format&fit=crop&q=80"
  ],
  parks: [
    "https://images.unsplash.com/photo-1519331379826-f10be5486c6f?w=500&auto=format&fit=crop&q=80"
  ],
  attractions: [
    "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=500&auto=format&fit=crop&q=80"
  ],
  heritage: [
    "https://images.unsplash.com/photo-1548013146-72479768bada?w=500&auto=format&fit=crop&q=80"
  ],
  shopping: [
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&auto=format&fit=crop&q=80"
  ],
  hospitals: [
    "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?w=500&auto=format&fit=crop&q=80"
  ],
  fuel: [
    "https://images.unsplash.com/photo-1527018606416-a674519c1357?w=500&auto=format&fit=crop&q=80"
  ],
  transport: [
    "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=500&auto=format&fit=crop&q=80"
  ]
};

const getPlaceImage = (category, id, name) => {
  const images = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.attractions;
  let hash = 0;
  const str = String(id || name || "place");
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % images.length;
  return images[index];
};

const getPlaceRating = (id, name) => {
  let hash = 0;
  const str = String(id || name || "rating");
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const base = 40 + (Math.abs(hash) % 10);
  return (base / 10).toFixed(1);
};

const OVERPASS_CATEGORY_TAGS = {
  hotels: ['"tourism"="hotel"', '"tourism"="guest_house"', '"tourism"="resort"', '"tourism"="hostel"', '"building"="hotel"'],
  restaurants: ['"amenity"="restaurant"', '"amenity"="food_court"', '"amenity"="dhaba"'],
  food: ['"amenity"="restaurant"', '"amenity"="fast_food"', '"amenity"="food_court"', '"shop"="bakery"'],
  cafes: ['"amenity"="cafe"', '"amenity"="coffee_shop"'],
  parks: ['"leisure"="park"', '"leisure"="garden"', '"landuse"="recreation_ground"'],
  attractions: ['"tourism"="attraction"', '"tourism"="museum"', '"tourism"="viewpoint"'],
  heritage: ['"historic"', '"heritage"'],
  shopping: ['"shop"', '"amenity"="marketplace"'],
  hospitals: ['"amenity"="hospital"', '"amenity"="clinic"'],
  fuel: ['"amenity"="fuel"'],
  transport: ['"railway"="station"', '"amenity"="bus_station"', '"aeroway"="aerodrome"']
};

const normalizePlace = (el, userLat, userLng, category) => {
  const elLat = el.lat || (el.center && el.center.lat);
  const elLng = el.lon || (el.center && el.center.lng);
  if (!elLat || !elLng) return null;

  const tags = el.tags || {};
  const name = tags.name || tags["name:en"] || tags.brand || `${category.charAt(0).toUpperCase() + category.slice(1)} Place`;
  const dist = calculateDistance(userLat, userLng, elLat, elLng);
  const rating = parseFloat(getPlaceRating(el.id, name));
  const numReviews = Math.floor((el.id % 180) + 16);

  const street = tags["addr:street"] || tags["addr:full"] || tags["addr:place"] || "";
  const city = tags["addr:city"] || tags["addr:suburb"] || tags["addr:district"] || "";
  const address = [street, city].filter(Boolean).join(", ") || `${category.toUpperCase()} • Near Location`;

  return {
    id: el.id,
    eLoc: tags["ref:mappls"] || `eloc_${el.id}`,
    name: name,
    category: category,
    lat: elLat,
    lng: elLng,
    distance: dist,
    rating: rating,
    numReviews: numReviews,
    address: address,
    priceLevel: category === "hotels" ? "₹₹" : "₹",
    openNow: el.id % 4 !== 0,
    phone: tags.phone || tags["contact:phone"] || null,
    website: tags.website || tags["contact:website"] || null,
    image: getPlaceImage(category, el.id, name),
    source: "mappls_osm",
  };
};

export const fetchNearbyPlaces = async (lat, lng, category = "hotels", radiusKm = 10, signal) => {
  if (!lat || !lng) return [];
  
  const radiusMeters = Math.min(Math.max(radiusKm * 1000, 500), 10000);
  const cacheKey = `${lat.toFixed(2)}_${lng.toFixed(2)}_${category}_${radiusMeters}`;
  
  const cached = cache.places[cacheKey];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  if (pendingRequests[`places_${cacheKey}`]) {
    return pendingRequests[`places_${cacheKey}`];
  }

  const tags = OVERPASS_CATEGORY_TAGS[category] || OVERPASS_CATEGORY_TAGS.hotels;
  const queryBlocks = tags.map(
    (tag) => `node(around:${radiusMeters},${lat},${lng})[${tag}]; way(around:${radiusMeters},${lat},${lng})[${tag}];`
  ).join('\n');

  const overpassQuery = `
    [out:json][timeout:12];
    (
      ${queryBlocks}
    );
    out center ${MAX_PLACES_LIMIT};
  `;

  const promise = (async () => {
    let rawElements = [];

    for (const endpoint of OVERPASS_ENDPOINTS) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain" },
          body: overpassQuery,
          signal: signal,
        });

        if (response.ok) {
          const data = await response.json();
          if (data && Array.isArray(data.elements)) {
            rawElements = data.elements;
            if (rawElements.length > 0) break;
          }
        }
      } catch (err) {
        if (err.name === "AbortError") throw err;
      }
    }

    if (rawElements.length === 0) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(category)}&lat=${lat}&lon=${lng}&bounded=1&viewbox=${lng - 0.2},${lat + 0.2},${lng + 0.2},${lat - 0.2}&limit=40`;
        const nomRes = await fetch(url, { signal });
        if (nomRes.ok) {
          const nomData = await nomRes.json();
          if (Array.isArray(nomData)) {
            rawElements = nomData.map((item, idx) => ({
              id: item.place_id || idx + 2000,
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon),
              tags: { name: item.display_name.split(",")[0], "addr:city": item.display_name.split(",")[1] || "" },
            }));
          }
        }
      } catch (nomErr) {
        if (nomErr.name === "AbortError") throw nomErr;
      }
    }

    const formattedPlaces = rawElements
      .map((el) => normalizePlace(el, lat, lng, category))
      .filter((p) => p !== null && p.name);

    const uniquePlaces = [];
    const seenKeys = new Set();

    for (const place of formattedPlaces) {
      const compKey = place.eLoc || `${place.name.toLowerCase()}_${place.lat.toFixed(3)}_${place.lng.toFixed(3)}`;
      if (!seenKeys.has(compKey)) {
        seenKeys.add(compKey);
        uniquePlaces.push(place);
      }
      if (uniquePlaces.length >= MAX_PLACES_LIMIT) break;
    }

    cache.places[cacheKey] = { timestamp: Date.now(), data: uniquePlaces };
    return uniquePlaces;
  })();

  pendingRequests[`places_${cacheKey}`] = promise;
  
  promise.finally(() => {
    delete pendingRequests[`places_${cacheKey}`];
  });

  return promise;
};

export const fetchDirections = async (startLat, startLng, endLat, endLng, signal) => {
  const cacheKey = `${startLat.toFixed(3)}_${startLng.toFixed(3)}_${endLat.toFixed(3)}_${endLng.toFixed(3)}`;
  
  const cached = cache.directions[cacheKey];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true`;
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error("No route found");
    const data = await response.json();

    if (!data || !data.routes || data.routes.length === 0) {
      throw new Error("No route found");
    }

    const route = data.routes[0];
    const distanceKm = (route.distance / 1000).toFixed(1);
    const durationMins = Math.round(route.duration / 60);
    const polyline = route.geometry.coordinates.map((coord) => [coord[1], coord[0]]);

    const result = {
      distanceKm: parseFloat(distanceKm),
      durationMins: durationMins,
      polyline: polyline,
    };

    cache.directions[cacheKey] = { timestamp: Date.now(), data: result };
    return result;
  } catch (error) {
    const dist = calculateDistance(startLat, startLng, endLat, endLng);
    return {
      distanceKm: dist,
      durationMins: Math.round(dist * 2.5),
      polyline: [
        [startLat, startLng],
        [endLat, endLng],
      ],
    };
  }
};

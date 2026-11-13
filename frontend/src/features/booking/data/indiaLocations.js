// Comprehensive Pan-India State, City, & Geolocation Registry

export const INDIA_LOCATIONS = [
  {
    state: "Rajasthan",
    cities: [
      { name: "Jaipur", lat: 26.9124, lng: 75.7873, tagline: "Pink City Heritage & Forts" },
      { name: "Udaipur", lat: 24.5854, lng: 73.7125, tagline: "City of Lakes & Palaces" },
      { name: "Jodhpur", lat: 26.2389, lng: 73.0243, tagline: "Blue City & Mehrangarh" },
      { name: "Jaisalmer", lat: 26.9157, lng: 70.9083, tagline: "Golden Sand Dunes Safari" }
    ]
  },
  {
    state: "Maharashtra",
    cities: [
      { name: "Mumbai", lat: 19.0760, lng: 72.8777, tagline: "Financial & Coastal Metropolis" },
      { name: "Pune", lat: 18.5204, lng: 73.8567, tagline: "Cultural Hub & IT Gateway" },
      { name: "Nashik", lat: 19.9975, lng: 73.7898, tagline: "Wine Capital & Temple City" },
      { name: "Aurangabad", lat: 19.8762, lng: 75.3433, tagline: "Ajanta & Ellora Caves Gateway" }
    ]
  },
  {
    state: "Delhi NCR",
    cities: [
      { name: "New Delhi", lat: 28.6139, lng: 77.2090, tagline: "National Capital & Historic Monuments" },
      { name: "Old Delhi", lat: 28.6562, lng: 77.2410, tagline: "Heritage Markets & Mughlai Street Food" }
    ]
  },
  {
    state: "Karnataka",
    cities: [
      { name: "Bengaluru", lat: 12.9716, lng: 77.5946, tagline: "Silicon Valley & Garden City" },
      { name: "Mysuru", lat: 12.2958, lng: 76.6394, tagline: "Royal Palace & Silk Heritage" },
      { name: "Hampi", lat: 15.3350, lng: 76.4600, tagline: "UNESCO Vijayanagara Ruins" }
    ]
  },
  {
    state: "West Bengal",
    cities: [
      { name: "Kolkata", lat: 22.5726, lng: 88.3639, tagline: "City of Joy, Culture & Food" },
      { name: "Darjeeling", lat: 27.0410, lng: 88.2663, tagline: "Queen of the Hills & Tea Gardens" }
    ]
  },
  {
    state: "Uttar Pradesh",
    cities: [
      { name: "Agra", lat: 27.1767, lng: 78.0081, tagline: "Home of Taj Mahal" },
      { name: "Varanasi", lat: 25.3176, lng: 82.9739, tagline: "Spiritual Ghats & Ganga Aarti" },
      { name: "Lucknow", lat: 26.8467, lng: 80.9462, tagline: "Nawabi Heritage & Awadhi Cuisine" }
    ]
  },
  {
    state: "Odisha",
    cities: [
      { name: "Bhubaneswar", lat: 20.2961, lng: 85.8245, tagline: "Temple City of India" },
      { name: "Puri", lat: 19.8135, lng: 85.8312, tagline: "Lord Jagannath & Golden Beach" },
      { name: "Konark", lat: 19.8876, lng: 86.0945, tagline: "UNESCO Sun Temple Architecture" },
      { name: "Cuttack", lat: 20.4625, lng: 85.8828, tagline: "Silver City & Mahanadi Riverfront" }
    ]
  },
  {
    state: "Goa",
    cities: [
      { name: "Panaji", lat: 15.4909, lng: 73.8278, tagline: "Portuguese Heritage & River Cruises" },
      { name: "Calangute & Baga", lat: 15.5494, lng: 73.7535, tagline: "Water Sports & Beach Life" }
    ]
  },
  {
    state: "Kerala",
    cities: [
      { name: "Kochi", lat: 9.9312, lng: 76.2673, tagline: "Queen of Arabian Sea & Fort Kochi" },
      { name: "Munnar", lat: 10.0889, lng: 77.0595, tagline: "Misty Tea Plantations & Hills" },
      { name: "Alleppey", lat: 9.4981, lng: 76.3388, tagline: "Serene Backwaters & Houseboats" }
    ]
  },
  {
    state: "Tamil Nadu",
    cities: [
      { name: "Chennai", lat: 13.0827, lng: 80.2707, tagline: "Carnatic Music & Marina Beach" },
      { name: "Madurai", lat: 9.9252, lng: 78.1198, tagline: "Meenakshi Temple & Ancient City" }
    ]
  },
  {
    state: "Telangana",
    cities: [
      { name: "Hyderabad", lat: 17.3850, lng: 78.4867, tagline: "City of Pearls, Charminar & Biryani" }
    ]
  },
  {
    state: "Gujarat",
    cities: [
      { name: "Ahmedabad", lat: 23.0225, lng: 72.5714, tagline: "UNESCO World Heritage City" }
    ]
  },
  {
    state: "Himachal Pradesh",
    cities: [
      { name: "Manali", lat: 32.2432, lng: 77.1892, tagline: "Snow Peaks & Paragliding" },
      { name: "Shimla", lat: 31.1048, lng: 77.1734, tagline: "Colonial Ridge & Mall Road" }
    ]
  },
  {
    state: "Uttarakhand",
    cities: [
      { name: "Rishikesh", lat: 30.0869, lng: 78.2676, tagline: "Yoga Capital & White Water Rafting" }
    ]
  }
];

// Helper: Calculate distance between two lat/lng coordinates in km (Haversine Formula)
export function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10;
}

// Flat array of all cities for easy lookup
export const ALL_CITIES = INDIA_LOCATIONS.flatMap((loc) =>
  loc.cities.map((c) => ({ ...c, state: loc.state }))
);

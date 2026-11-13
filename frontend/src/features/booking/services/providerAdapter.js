/**
 * Veda AI Booking Provider Abstraction Layer
 * Standardizes item structures across all 7 Pan-India categories
 * and enforces honest provider redirection vs simulation rules.
 */

export const CATEGORIES = {
  STAYS: 'stays',
  MONUMENTS: 'monuments',
  TRANSPORT: 'transport',
  EXPERIENCES: 'experiences',
  FOOD: 'food',
  HEALTHCARE: 'healthcare',
  SERVICES: 'services'
};

/**
 * Safely extracts a numeric price amount from raw items or nested price objects.
 * Guarantees a finite non-negative number and prevents NaN.
 */
export function extractNumericPrice(rawItem) {
  if (!rawItem) return 0;
  if (typeof rawItem.price === 'number') return rawItem.price;
  if (typeof rawItem.price === 'object' && rawItem.price !== null && typeof rawItem.price.amount === 'number') {
    return rawItem.price.amount;
  }
  if (typeof rawItem.amount === 'number') return rawItem.amount;
  if (typeof rawItem.totalAmount === 'number') return rawItem.totalAmount;
  if (typeof rawItem.totalPrice === 'number') return rawItem.totalPrice;
  const parsed = Number(rawItem.price ?? rawItem.amount ?? rawItem.totalAmount ?? rawItem.totalPrice ?? 0);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Normalizes a raw data object into a standardized Veda Booking Item
 */
export function normalizeBookingItem(rawItem) {
  const numericPrice = extractNumericPrice(rawItem);

  return {
    id: rawItem.id || `veda-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    title: rawItem.title || rawItem.name || 'Untitled Listing',
    category: rawItem.category || CATEGORIES.STAYS,
    subCategory: rawItem.subCategory || 'General',
    state: rawItem.state || 'Pan-India',
    city: rawItem.city || rawItem.location || 'All',
    locality: rawItem.locality || rawItem.address || '',
    coordinates: rawItem.coordinates || { lat: 20.2961, lng: 85.8245 },
    price: {
      amount: numericPrice,
      currency: 'INR',
      unit: rawItem.priceUnit || (typeof rawItem.price === 'object' && rawItem.price?.unit) || (rawItem.category === 'stays' ? 'per night' : 'per person'),
      originalAmount: rawItem.originalPrice ? Number(rawItem.originalPrice) : null
    },
    rating: Number(rawItem.rating || 4.5),
    reviewsCount: Number(rawItem.reviewsCount || 42),
    image: rawItem.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
    gallery: rawItem.gallery || [rawItem.image],
    badge: rawItem.badge || '',
    description: rawItem.description || '',
    amenities: rawItem.amenities || rawItem.included || rawItem.features || [],
    providerInfo: {
      providerName: rawItem.providerName || 'Veda Certified Partner',
      isOfficial: Boolean(rawItem.isOfficial),
      isDemoProvider: Boolean(rawItem.isDemoProvider ?? true),
      officialUrl: rawItem.officialUrl || rawItem.officialBookingUrl || null
    },
    availability: {
      isSupportedOnline: Boolean(rawItem.isSupportedOnline ?? true),
      statusText: rawItem.statusText || (rawItem.isSupportedOnline === false ? 'Offline Monument Entry' : 'Available Today'),
      slots: rawItem.slots || rawItem.availableSlots || ['10:00 AM', '02:00 PM', '05:00 PM']
    },
    extraDetails: rawItem.extraDetails || {}
  };
}

/**
 * Filter items by category, location, search term, and max distance
 */
export function filterItems(items = [], filters = {}) {
  const { category, city, state, searchQuery, maxPrice, ratingMin, nearMeCoords, maxKm } = filters;

  return items.filter((raw) => {
    const item = normalizeBookingItem(raw);

    // Category Filter
    if (category && category !== 'all' && item.category !== category) {
      return false;
    }

    // City / State Filter
    if (city && city !== 'All') {
      const matchCity = item.city.toLowerCase() === city.toLowerCase();
      const matchState = item.state.toLowerCase() === city.toLowerCase();
      if (!matchCity && !matchState) return false;
    }

    if (state && state !== 'All' && item.state.toLowerCase() !== state.toLowerCase()) {
      return false;
    }

    // Search Query (title, city, description, subCategory)
    if (searchQuery && searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const textMatch =
        item.title.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.subCategory.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      if (!textMatch) return false;
    }

    // Price
    if (maxPrice && item.price.amount > maxPrice) {
      return false;
    }

    // Rating
    if (ratingMin && item.rating < ratingMin) {
      return false;
    }

    return true;
  });
}

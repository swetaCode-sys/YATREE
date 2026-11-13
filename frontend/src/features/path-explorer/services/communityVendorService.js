import { calculateDistance } from "../api/osmService";

const STORAGE_KEY = "yatree_community_vendors_v1";

// Initial Verified Community Vendors
const INITIAL_COMMUNITY_VENDORS = [
  {
    id: "cv_101",
    eLoc: "cv_eloc_101",
    name: "Ramesh Pattachitra Art Studio",
    category: "local_shops",
    subCategory: "handicrafts",
    lat: 20.2961,
    lng: 85.8245,
    address: "Raghurajpur Heritage Craft Village, Puri-Bhubaneswar Rd",
    rating: 4.9,
    numReviews: 42,
    priceLevel: "₹",
    source: "community_verified",
    openNow: true,
    phone: "+91 98610 12345",
    description: "Authentic handmade Palm Leaf Engravings and Pattachitra Paintings by State Awardee Artisan Ramesh Maharana.",
    image: "https://images.unsplash.com/photo-1548013146-72479768bada?w=500&auto=format&fit=crop&q=80",
  },
  {
    id: "cv_102",
    eLoc: "cv_eloc_102",
    name: "Sambalpuri Handloom Weavers Outlet",
    category: "local_shops",
    subCategory: "textiles",
    lat: 20.2985,
    lng: 85.8260,
    address: "Janpath Road, Near Master Canteen, Bhubaneswar",
    rating: 4.8,
    numReviews: 38,
    priceLevel: "₹₹",
    source: "community_verified",
    openNow: true,
    phone: "+91 94370 67890",
    description: "Direct weaver cooperative selling genuine Sambalpuri Ikkat Sarees, Dress Materials, and Handwoven Shawls.",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&auto=format&fit=crop&q=80",
  },
];

// Read community vendors from localStorage
export const getCommunityVendors = (userLat, userLng, radiusKm = 10) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let vendors = raw ? JSON.parse(raw) : INITIAL_COMMUNITY_VENDORS;

    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_COMMUNITY_VENDORS));
    }

    return vendors
      .map((v) => {
        const dist = calculateDistance(userLat, userLng, v.lat, v.lng);
        return { ...v, distance: dist };
      })
      .filter((v) => v.distance <= radiusKm);
  } catch (err) {
    console.error("Error reading community vendors:", err);
    return [];
  }
};

// Add new community vendor
export const addCommunityVendor = (vendorData) => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let vendors = raw ? JSON.parse(raw) : INITIAL_COMMUNITY_VENDORS;

    const newVendor = {
      id: `cv_${Date.now()}`,
      eLoc: `cv_eloc_${Date.now()}`,
      name: vendorData.name,
      category: "local_shops",
      subCategory: vendorData.subCategory || "local_shops",
      lat: parseFloat(vendorData.lat),
      lng: parseFloat(vendorData.lng),
      address: vendorData.address || "Local Address",
      rating: 5.0,
      numReviews: 1,
      priceLevel: "₹",
      source: "community_added",
      openNow: true,
      phone: vendorData.phone || null,
      description: vendorData.description || "User-submitted local business vendor.",
      image: vendorData.image || "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&auto=format&fit=crop&q=80",
    };

    vendors.unshift(newVendor);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vendors));
    return newVendor;
  } catch (err) {
    console.error("Error saving community vendor:", err);
    return null;
  }
};

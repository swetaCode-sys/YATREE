// Mock Hotel Data for Odisha Tourism Destinations
export const HOTELS_DATA = [
  {
    id: 1,
    name: "Kalinga Heritage Palace",
    location: "Bhubaneswar",
    tagline: "Royal Kalingan Hospitality in the Temple City",
    address: "74 Ekamra Marg, Near Old Town, Bhubaneswar, Odisha",
    rating: 4.8,
    reviewsCount: 324,
    price: 3499,
    originalPrice: 4299,
    badge: "Heritage Classic",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Nestled near the historic temples of Bhubaneswar, Kalinga Heritage Palace blends ancient architectural majesty with luxury hospitality. Enjoy authentic Odia cuisine, lush botanical courtyards, and tranquil spa retreats.",
    amenities: [
      "Free WiFi",
      "Buffet Breakfast",
      "Swimming Pool",
      "Air Conditioning",
      "Temple Tour Desk",
      "Free Parking",
      "Spa & Wellness",
      "24/7 Room Service"
    ],
    checkIn: "02:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r1-1",
        name: "Deluxe Heritage Room",
        price: 3499,
        originalPrice: 4299,
        maxGuests: 2,
        features: ["King Size Bed", "Temple View Balcony", "Complimentary Breakfast", "Free High-Speed WiFi"]
      },
      {
        id: "r1-2",
        name: "Royal Kalinga Suite",
        price: 5499,
        originalPrice: 6899,
        maxGuests: 4,
        features: ["Separate Living Area", "Jacuzzi Bath", "Private Butler Service", "Executive Lounge Access"]
      }
    ]
  },
  {
    id: 2,
    name: "Golden Bay Puri Resort",
    location: "Puri",
    tagline: "Serene Oceanfront Bliss near Lord Jagannath Temple",
    address: "Marine Drive Road, Swargadwar Beachfront, Puri, Odisha",
    rating: 4.7,
    reviewsCount: 480,
    price: 4199,
    originalPrice: 5200,
    badge: "Oceanfront",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Experience sun-kissed golden beaches and ocean breeze right from your balcony. Golden Bay Puri Resort provides direct beach access, sea view dining, and peaceful proximity to temple rituals.",
    amenities: [
      "Private Beach Access",
      "Free WiFi",
      "Sea View Restaurant",
      "Infinity Pool",
      "Air Conditioning",
      "Airport Pickup",
      "Laundry Service"
    ],
    checkIn: "01:00 PM",
    checkOut: "10:30 AM",
    roomTypes: [
      {
        id: "r2-1",
        name: "Ocean View Standard",
        price: 4199,
        originalPrice: 5200,
        maxGuests: 2,
        features: ["Private Balcony", "Sea Breeze View", "Breakfast Included", "Free WiFi"]
      },
      {
        id: "r2-2",
        name: "Presidential Beach Villa",
        price: 7999,
        originalPrice: 9999,
        maxGuests: 5,
        features: ["Direct Beach Access", "Private Pool", "Complimentary Dinner", "Personal Concierge"]
      }
    ]
  },
  {
    id: 3,
    name: "Sun Temple View Sanctuary",
    location: "Konark",
    tagline: "Architectural Wonders & Peaceful Coastal Retreat",
    address: "Main Sun Temple Boulevard, Konark, Odisha",
    rating: 4.6,
    reviewsCount: 195,
    price: 2899,
    originalPrice: 3600,
    badge: "Eco Heritage",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Located within walking distance of the world-famous Sun Temple UNESCO site. Sun Temple View Sanctuary features eco-friendly stone architecture, serene gardens, and guided heritage walking tours.",
    amenities: [
      "Free WiFi",
      "Organic Breakfast",
      "Bicycle Rental",
      "Air Conditioning",
      "Cultural Dance Nights",
      "Free Parking"
    ],
    checkIn: "02:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r3-1",
        name: "Garden View Deluxe",
        price: 2899,
        originalPrice: 3600,
        maxGuests: 2,
        features: ["Garden Patio", "Queen Bed", "Free WiFi", "Welcome Drink"]
      },
      {
        id: "r3-2",
        name: "Konark Family Suite",
        price: 4699,
        originalPrice: 5800,
        maxGuests: 4,
        features: ["2 Queen Beds", "Spacious Lounge", "Temple Sightseeing Guide", "Free Breakfast"]
      }
    ]
  },
  {
    id: 4,
    name: "Mahanadi Riverside Mansion",
    location: "Cuttack",
    tagline: "Historic Silver City Elegance along the Great River",
    address: "Cantonment Road, Near Barabati Fort, Cuttack, Odisha",
    rating: 4.5,
    reviewsCount: 210,
    price: 2699,
    originalPrice: 3300,
    badge: "Riverfront",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Overlooking the tranquil waters of the Mahanadi River, this classic hotel offers colonial-style grandeur, famous silver filigree craftsmanship exhibits, and delicious local food.",
    amenities: [
      "River View Dining",
      "Free High-Speed WiFi",
      "Conference Hall",
      "Air Conditioning",
      "Fitness Center",
      "Valet Parking"
    ],
    checkIn: "02:00 PM",
    checkOut: "12:00 PM",
    roomTypes: [
      {
        id: "r4-1",
        name: "Superior River Facing Room",
        price: 2699,
        originalPrice: 3300,
        maxGuests: 2,
        features: ["River View", "King Bed", "Work Desk", "Free WiFi"]
      },
      {
        id: "r4-2",
        name: "Silver Filigree Executive Suite",
        price: 4299,
        originalPrice: 5300,
        maxGuests: 3,
        features: ["Luxury Lounge", "Balcony over River", "Complimentary Breakfast", "Airport Shuttle"]
      }
    ]
  },
  {
    id: 5,
    name: "Swarna Residency & Suites",
    location: "Bhubaneswar",
    tagline: "Modern Comfort meets Traditional Odia Charm",
    address: "Janpath Road, Saheed Nagar, Bhubaneswar, Odisha",
    rating: 4.4,
    reviewsCount: 310,
    price: 2399,
    originalPrice: 2999,
    badge: "Best Value",
    image: "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Located centrally near Bhubaneswar Railway Station and shopping hubs, Swarna Residency provides spotless modern rooms, attentive service, and easy city commute.",
    amenities: [
      "Free WiFi",
      "Restaurant & Bar",
      "Elevator",
      "Air Conditioning",
      "Travel Desk",
      "Free Car Parking"
    ],
    checkIn: "12:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r5-1",
        name: "Executive Comfort Room",
        price: 2399,
        originalPrice: 2999,
        maxGuests: 2,
        features: ["Double Bed", "Smart TV", "Air Conditioning", "Free WiFi"]
      },
      {
        id: "r5-2",
        name: "Family Deluxe Suite",
        price: 3899,
        originalPrice: 4799,
        maxGuests: 4,
        features: ["2 Queen Beds", "Mini Bar", "Complimentary Breakfast", "Express Check-in"]
      }
    ]
  },
  {
    id: 6,
    name: "Neelachal Beach Haven",
    location: "Puri",
    tagline: "Peaceful Coastal Escape near Golden Beach",
    address: "Chakra Tirtha Road, Puri, Odisha",
    rating: 4.5,
    reviewsCount: 260,
    price: 3199,
    originalPrice: 3900,
    badge: "Top Rated Beach Stay",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Relax surrounded by palm trees and ocean views. Neelachal Beach Haven offers comfortable rooms, fresh seafood delicacies, and friendly local guides for temple visits.",
    amenities: [
      "Sea View Balcony",
      "Free High-Speed WiFi",
      "Multicuisine Restaurant",
      "Air Conditioning",
      "24/7 Security",
      "Beach Umbrellas"
    ],
    checkIn: "02:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r6-1",
        name: "Deluxe Sea Breeze Room",
        price: 3199,
        originalPrice: 3900,
        maxGuests: 2,
        features: ["Private Balcony", "King Size Bed", "Free WiFi", "Tea/Coffee Maker"]
      },
      {
        id: "r6-2",
        name: "Sunset Suite",
        price: 4999,
        originalPrice: 6200,
        maxGuests: 3,
        features: ["Panoramic Ocean View", "Bathtub", "Free Breakfast", "Welcome Fruit Basket"]
      }
    ]
  },
  {
    id: 7,
    name: "Chandrabhaga Eco Retreat",
    location: "Konark",
    tagline: "Glamping & Luxury Cabins by the Marine Drive",
    address: "Chandrabhaga Beach Road, Konark, Odisha",
    rating: 4.9,
    reviewsCount: 145,
    price: 4599,
    originalPrice: 5800,
    badge: "Luxury Glamping",
    image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Experience luxury eco-tents and wooden cottages right next to Chandrabhaga beach. Sunset bonfires, stargazing sessions, and beach volleyball make this an unforgettable stay.",
    amenities: [
      "Beachfront Cottages",
      "Free WiFi",
      "Bonfire Lounge",
      "Air Conditioning",
      "Water Sports Desk",
      "Complimentary Breakfast"
    ],
    checkIn: "02:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r7-1",
        name: "Luxury Eco Tent",
        price: 4599,
        originalPrice: 5800,
        maxGuests: 2,
        features: ["Air Conditioned Tent", "Private Deck", "Breakfast Included", "Free WiFi"]
      },
      {
        id: "r7-2",
        name: "Heritage Wooden Cottage",
        price: 6499,
        originalPrice: 7900,
        maxGuests: 4,
        features: ["Spacious Cottage", "Beach Front View", "Bonfire Access", "Full Board Meal Plan"]
      }
    ]
  },
  {
    id: 8,
    name: "Barabati Heritage Hotel",
    location: "Cuttack",
    tagline: "Classic Charm & Culinary Heritage in Central Cuttack",
    address: "Ring Road, Near Millennium City Center, Cuttack, Odisha",
    rating: 4.3,
    reviewsCount: 178,
    price: 2199,
    originalPrice: 2799,
    badge: "City Center",
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80"
    ],
    description: "Immerse yourself in Cuttack's rich trade legacy. Barabati Heritage Hotel offers cozy rooms, authentic Cuttack Dahibara Aloodum food experiences, and easy access to sports stadiums.",
    amenities: [
      "Free WiFi",
      "Odia Specialty Kitchen",
      "Air Conditioning",
      "Meeting Rooms",
      "24-Hour Front Desk"
    ],
    checkIn: "12:00 PM",
    checkOut: "11:00 AM",
    roomTypes: [
      {
        id: "r8-1",
        name: "Standard Heritage Room",
        price: 2199,
        originalPrice: 2799,
        maxGuests: 2,
        features: ["Queen Bed", "Free High-Speed WiFi", "Work Table", "Air Conditioning"]
      },
      {
        id: "r8-2",
        name: "Deluxe Twin Room",
        price: 3199,
        originalPrice: 3999,
        maxGuests: 3,
        features: ["Two Single Beds", "City View", "Complimentary Breakfast"]
      }
    ]
  }
];

export const INITIAL_MARKETPLACE_DATA = [
  {
    id: 'm1',
    title: 'Ekamra Kshetra Heritage Guided Temple Trail',
    location: 'Bhubaneswar',
    category: 'Tours & Guides',
    price: 999,
    originalPrice: 1499,
    rating: 4.9,
    reviewsCount: 142,
    badge: 'Popular Tour',
    image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80',
    description: 'Guided walking tour through Lingaraj, Mukteshwar, and Rajarani temples led by expert local historian guides.',
    duration: '3.5 Hours',
    included: ['Certified English/Hindi Guide', 'Entry Tickets', 'Prasad Refreshments', 'Heritage Booklet']
  },
  {
    id: 'm2',
    title: 'Golden Beach Water Sports & Jet Ski Experience',
    location: 'Puri',
    category: 'Water Sports',
    price: 1299,
    originalPrice: 1800,
    rating: 4.8,
    reviewsCount: 215,
    badge: 'Thrilling',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
    description: 'Safe high-speed jet skiing and banana boat rides on Puri Blue Flag Golden Beach with certified life jackets.',
    duration: '1 Hour',
    included: ['Safety Gear & Jackets', 'Professional Instructor', 'Locker Facility', 'Action Photo Snippet']
  },
  {
    id: 'm3',
    title: 'Konark Light & Sound Show VIP Express Pass',
    location: 'Konark',
    category: 'Cultural Events',
    price: 499,
    originalPrice: 750,
    rating: 4.7,
    reviewsCount: 98,
    badge: 'Must See',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
    description: 'Reserved front-row seating for the magnificent evening 3D laser sound & light spectacle at Konark Sun Temple.',
    duration: '1.5 Hours',
    included: ['VIP Front Row Seat', 'Audio Headphones', 'No Queue Entry']
  },
  {
    id: 'm4',
    title: 'Silver Filigree Tarakasi Craft Workshop & Souvenir',
    location: 'Cuttack',
    category: 'Artisans & Crafts',
    price: 799,
    originalPrice: 1199,
    rating: 4.9,
    reviewsCount: 84,
    badge: 'Hands-On Craft',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
    description: 'Learn the ancient master art of Cuttack fine silver wire crafting from national award-winning artisans.',
    duration: '2 Hours',
    included: ['Master Artisan Coaching', 'Silver Sample Pendant to Keep', 'Certificate']
  },
  {
    id: 'm5',
    title: 'Chilika Lake Dolphin & Bird Watching Safari',
    location: 'Puri',
    category: 'Nature & Wildlife',
    price: 1899,
    originalPrice: 2499,
    rating: 4.9,
    reviewsCount: 310,
    badge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    description: 'Private motorized boat safari to Satapada lagoon to spot Irrawaddy dolphins and migratory sea birds.',
    duration: '4 Hours',
    included: ['Private Boat', 'Binoculars', 'Fresh Seafood Option', 'Hotel Pick & Drop']
  },
  {
    id: 'm6',
    title: 'Old Town Odia Street Food & Culinary Walk',
    location: 'Bhubaneswar',
    category: 'Food & Dining',
    price: 699,
    originalPrice: 999,
    rating: 4.8,
    reviewsCount: 176,
    badge: 'Foodie Choice',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
    description: 'Taste authentic Odia delicacies including Dahibara Aloodum, Chenna Poda, Rasagola, and Herbal Abhada.',
    duration: '2.5 Hours',
    included: ['8+ Food Tastings', 'Food Historian Guide', 'Bottled Mineral Water']
  },
  {
    id: 'm7',
    title: 'Goa South Beach Scuba Diving & Snorkeling Adventure',
    location: 'Goa',
    category: 'Water Sports',
    price: 2499,
    originalPrice: 3499,
    rating: 4.9,
    reviewsCount: 420,
    badge: 'Top Adventure',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
    description: 'Explore coral reefs and exotic underwater marine life at Grand Island Goa with PADI instructors.',
    duration: '5 Hours',
    included: ['Diving Gear', 'PADI Instructor', 'Undersea Video/Photos', 'Buffet Lunch']
  },
  {
    id: 'm8',
    title: 'Jaipur Amer Fort Royal Heritage Elephant & Jeep Safari',
    location: 'Jaipur',
    category: 'Tours & Guides',
    price: 1599,
    originalPrice: 2200,
    rating: 4.8,
    reviewsCount: 290,
    badge: 'Royal Heritage',
    image: 'https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=800&q=80',
    description: 'Ascend the majestic ramparts of Amer Fort in Jaipur accompanied by royal palace guides.',
    duration: '3 Hours',
    included: ['Open Jeep Transport', 'Palace Entry Pass', 'English Guide']
  }
];

export const DESTINATIONS = [
  "All",
  "Bhubaneswar",
  "Puri",
  "Konark",
  "Cuttack",
  "Goa",
  "Jaipur",
  "Delhi"
];

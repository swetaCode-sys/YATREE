/**
 * VEDA AI Travel Concierge - Custom Knowledge & Travel Dataset Layer
 * 
 * Provides a clean interface `searchKnowledge(query, filters)` for retrieving
 * curated destination, monument, culinary, and handicraft information.
 * 
 * Designed for seamless upgrade to vector database / RAG / external database in the future.
 */

export const HERITAGE_KNOWLEDGE_BASE = {
  monuments: [
    {
      id: "konark-sun-temple",
      name: "Konark Sun Temple",
      location: "Konark, Odisha",
      city: "Konark",
      builtIn: "13th Century (1250 CE) by King Narasimhadeva I",
      architecture: "Kalinga Style (Chariot architecture with 24 carved stone wheels & 7 horses)",
      significance: "UNESCO World Heritage Site. Designed as a colossal solar chariot dedicated to Surya Dev (Sun God).",
      mustSee: ["Nata Mandap (Dancing Hall with 128 carved dance poses)", "Sun-dial wheels accurate to the minute", "Sanctum Sun Statue", "Chlorite stone relief carvings"],
      bestTimeToVisit: "October to March. Early morning (06:00 AM - 08:30 AM) for sunrise views or late afternoon.",
      durationHours: "2 to 3 hours",
      entryFee: "Approx. ₹40 for Indian citizens, ₹600 for foreign nationals (Free under 15 yrs)",
      tips: "Hire an ASI-certified guide or audio guide. Carry drinking water and wear comfortable slip-off walking shoes.",
      category: "Temple / World Heritage Site"
    },
    {
      id: "puri-jagannath-temple",
      name: "Shree Jagannath Temple",
      location: "Puri, Odisha",
      city: "Puri",
      builtIn: "12th Century by King Anantavarman Chodaganga Deva",
      architecture: "Kalinga Style (Rekha Deula with 214 ft high Shikhara)",
      significance: "One of the sacred Char Dham pilgrimage sites. Famous for the world's largest kitchen (Rosaghora) and annual Ratha Yatra.",
      mustSee: ["Aruna Stambha (Monolithic pillar in front of Singhadwara)", "Ananda Bazar (World's largest open-air food market)", "Patitapabana Flag change ritual"],
      bestTimeToVisit: "Early morning 06:00 AM or late evening 07:00 PM for Aarti.",
      durationHours: "2 to 3 hours",
      entryFee: "Free entry for Hindus. Non-Hindus can view from Raghunandan Library rooftop across Singhadwara.",
      tips: "Leather items, cameras, and mobile phones are strictly prohibited inside the temple premises.",
      category: "Sacred Temple"
    },
    {
      id: "lingaraj-temple",
      name: "Lingaraj Temple",
      location: "Bhubaneswar, Odisha",
      city: "Bhubaneswar",
      builtIn: "11th Century by Somavamsi Dynasty",
      architecture: "Mature Kalinga Style (180 ft high central tower)",
      significance: "Oldest and largest temple in Bhubaneswar, dedicated to Harihara (combined Form of Shiva and Vishnu).",
      mustSee: ["Bindusagar Lake", "180-ft Vimana Shikhara", "Sculptures of Nayikas and Ganas"],
      bestTimeToVisit: "06:00 AM - 12:00 PM or 04:00 PM - 09:00 PM.",
      durationHours: "1.5 to 2 hours",
      entryFee: "Free entry for Hindus. Viewing platform outside for non-Hindus.",
      tips: "Combine with visits to Mukteswar and Rajarani temples nearby.",
      category: "Sacred Temple"
    },
    {
      id: "hampi-monuments",
      name: "Group of Monuments at Hampi",
      location: "Vijayanagara District, Karnataka",
      city: "Hampi",
      builtIn: "14th Century (Vijayanagara Empire)",
      architecture: "Vijayanagara Style (Dravidian architecture mixed with Indo-Islamic elements)",
      significance: "UNESCO World Heritage Site. Capital of the wealthy Vijayanagara Empire situated along the Tungabhadra River.",
      mustSee: ["Stone Chariot at Vittala Temple", "Musical Pillars", "Virupaksha Temple", "Lotus Mahal", "Elephant Stables", "Matanga Hill"],
      bestTimeToVisit: "November to February. Sunset at Matanga Hill or Hemakuta Hill is unmissable.",
      durationHours: "Full Day (or 2 days)",
      entryFee: "₹40 for Vittala Temple & Zanana Enclosure complex.",
      tips: "Rent a bicycle or electric scooter to explore the sprawling ruins.",
      category: "Ancient City Ruins"
    },
    {
      id: "amer-fort",
      name: "Amer Fort & Palace",
      location: "Jaipur, Rajasthan",
      city: "Jaipur",
      builtIn: "1592 CE by Raja Man Singh I",
      architecture: "Rajput & Mughal Fusion Architecture",
      significance: "UNESCO Hill Forts of Rajasthan. Majestic hilltop fortress overlooking Maota Lake.",
      mustSee: ["Sheesh Mahal (Palace of Mirrors)", "Diwan-e-Aam", "Ganesh Pol entrance", "Sukh Niwas"],
      bestTimeToVisit: "08:00 AM - 05:30 PM, or 06:30 PM - 09:15 PM for Light & Sound Show.",
      durationHours: "3 hours",
      entryFee: "Approx. ₹100 for Indian citizens, ₹500 for foreign visitors.",
      tips: "Take an eco-friendly golf cart up the fort or walk up early to beat crowds.",
      category: "Fortress / Palace"
    },
    {
      id: "qutub-minar",
      name: "Qutub Minar & Complex",
      location: "New Delhi",
      city: "Delhi",
      builtIn: "1192 CE by Qutb-ud-din Aibak & Iltutmish",
      architecture: "Indo-Islamic Architecture (72.5-meter red sandstone minaret)",
      significance: "UNESCO World Heritage Site. Tallest brick minaret in the world.",
      mustSee: ["Rust-resistant Iron Pillar of Delhi (4th Century CE)", "Quwwat-ul-Islam Mosque", "Alai Darwaza", "Alai Minar"],
      bestTimeToVisit: "October to March. Early morning or late afternoon for golden hour photographs.",
      durationHours: "1.5 to 2 hours",
      entryFee: "Approx. ₹40 for Indian citizens, ₹600 for foreign tourists.",
      tips: "Easily accessible via Qutub Minar Metro Station (Yellow Line).",
      category: "Minaret / Historical Complex"
    }
  ],

  food: [
    {
      region: "Odisha (Puri / Konark / Bhubaneswar)",
      dishes: [
        { name: "Chhena Poda", type: "Dessert (Veg)", description: "Baked caramel cottage cheese dessert infused with cardamom and cashews.", avgPrice: "₹100 - ₹200 per box" },
        { name: "Abadha / Mahaprasad", type: "Full Meal (Veg)", description: "Sacred steam-cooked temple feast (56 food items cooked in clay pots).", avgPrice: "₹150 - ₹300 per thali" },
        { name: "Dalma", type: "Main Course (Veg)", description: "Wholesome lentils cooked with raw papaya, eggplant, pumpkin, and roasted cumin.", avgPrice: "₹80 - ₹150" },
        { name: "Puri Khaja", type: "Snack/Sweet (Veg)", description: "Crispy layered pastry dipped in sugar syrup, iconic coastal souvenir.", avgPrice: "₹120 - ₹250 per kg" },
        { name: "Chungudi Kalia", type: "Main Course (Non-Veg)", description: "Rich prawn curry prepared with ginger, garlic, and fried onion gravy.", avgPrice: "₹250 - ₹450" }
      ]
    },
    {
      region: "Rajasthan (Jaipur)",
      dishes: [
        { name: "Dal Baati Churma", type: "Full Meal (Veg)", description: "Signature dish of baked wheat balls served with ghee, mixed lentil curry, and sweet crumbled churma.", avgPrice: "₹200 - ₹400" },
        { name: "Pyaaz Kachori", type: "Snack (Veg)", description: "Flaky deep-fried pastry stuffed with spiced onion filling, served with sweet tamarind chutney.", avgPrice: "₹30 - ₹60" },
        { name: "Ghevar", type: "Dessert (Veg)", description: "Honeycomb crisp disc soaked in sugar syrup, topped with rabri and dry fruits.", avgPrice: "₹150 - ₹300" }
      ]
    },
    {
      region: "Delhi / North India",
      dishes: [
        { name: "Chole Bhature", type: "Snack / Meal (Veg)", description: "Spiced chickpea curry paired with fluffy deep-fried wheat bread.", avgPrice: "₹100 - ₹200" },
        { name: "Old Delhi Parathas", type: "Meal (Veg)", description: "Stuffed flatbreads with potatoes, paneer, dry fruits, served with chutneys.", avgPrice: "₹80 - ₹180" }
      ]
    }
  ],

  shopping: [
    {
      region: "Odisha",
      items: [
        { name: "Pattachitra Paintings", category: "Handicrafts / Fine Art", priceRange: "₹500 - ₹10,000+", note: "Traditional cloth-based scroll paintings originating from Raghurajpur heritage village near Puri." },
        { name: "Pipli Applique Crafts", category: "Home Decor / Textiles", priceRange: "₹200 - ₹2,500", note: "Vibrant stitched cloth lanterns, wall hangings, and umbrellas from Pipli craft village." },
        { name: "Tarakasi (Silver Filigree)", category: "Jewelry & Souvenirs", priceRange: "₹300 - ₹5,000+", note: "Delicate woven silver wire jewelry and ornamental temple models from Cuttack." },
        { name: "Sambalpuri & Bomkai Sarees", category: "Handloom Textiles", priceRange: "₹1,500 - ₹25,000", note: "World-famous Ikat tie-and-dye silk and cotton weaves." }
      ]
    },
    {
      region: "Rajasthan",
      items: [
        { name: "Blue Pottery", category: "Handicrafts & Decor", priceRange: "₹300 - ₹3,000", note: "Traditional Jaipur turquoise quartz ceramic tiles, vases, and bowls." },
        { name: "Jaipuri Razai (Quilts)", category: "Textiles", priceRange: "₹800 - ₹4,000", note: "Ultra-lightweight hand-block printed cotton quilts." }
      ]
    }
  ]
};

/**
 * Searches knowledge base for relevant entities based on query & category
 */
export function searchKnowledge(query = "", category = "all") {
  const cleanQuery = query.toLowerCase().trim();
  const results = {
    monuments: [],
    food: [],
    shopping: []
  };

  if (!cleanQuery) return results;

  // Search Monuments
  if (category === "all" || category === "monuments") {
    results.monuments = HERITAGE_KNOWLEDGE_BASE.monuments.filter(m => 
      m.name.toLowerCase().includes(cleanQuery) ||
      m.city.toLowerCase().includes(cleanQuery) ||
      m.location.toLowerCase().includes(cleanQuery) ||
      m.significance.toLowerCase().includes(cleanQuery)
    );
  }

  // Search Food
  if (category === "all" || category === "food") {
    HERITAGE_KNOWLEDGE_BASE.food.forEach(reg => {
      if (reg.region.toLowerCase().includes(cleanQuery) || cleanQuery.length > 2) {
        const matchingDishes = reg.dishes.filter(d => 
          d.name.toLowerCase().includes(cleanQuery) ||
          d.description.toLowerCase().includes(cleanQuery) ||
          reg.region.toLowerCase().includes(cleanQuery)
        );
        if (matchingDishes.length > 0) {
          results.food.push({ region: reg.region, dishes: matchingDishes });
        }
      }
    });
  }

  // Search Shopping
  if (category === "all" || category === "shopping") {
    HERITAGE_KNOWLEDGE_BASE.shopping.forEach(reg => {
      if (reg.region.toLowerCase().includes(cleanQuery) || cleanQuery.length > 2) {
        const matchingItems = reg.items.filter(i => 
          i.name.toLowerCase().includes(cleanQuery) ||
          i.category.toLowerCase().includes(cleanQuery) ||
          i.note.toLowerCase().includes(cleanQuery) ||
          reg.region.toLowerCase().includes(cleanQuery)
        );
        if (matchingItems.length > 0) {
          results.shopping.push({ region: reg.region, items: matchingItems });
        }
      }
    });
  }

  return results;
}

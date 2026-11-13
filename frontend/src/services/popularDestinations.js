// Indian Cultural Heritage Monuments, Sacred Temples, UNESCO Sites, and Historical Forts

export const POPULAR_DESTINATIONS = [
  // ICONIC UNESCO & FAMOUS MONUMENTS
  { name: "Konark Sun Temple, Odisha", category: "UNESCO World Heritage", highlight: "13th-century Sun Chariot Temple Architecture & Stone Sundials", region: "Odisha" },
  { name: "Taj Mahal, Agra, Uttar Pradesh", category: "UNESCO World Heritage", highlight: "White Marble Mughal Mausoleum & Yamuna River Views", region: "Uttar Pradesh" },
  { name: "Amer Fort, Jaipur, Rajasthan", category: "UNESCO Hill Fort", highlight: "Sheesh Mahal Mirror Palace, Maota Lake, Rajput Architecture", region: "Rajasthan" },
  { name: "Hampi Monuments, Karnataka", category: "UNESCO World Heritage", highlight: "Stone Chariot, Virupaksha Temple, Vitthala Bazaar Ruins", region: "Karnataka" },
  { name: "Qutub Minar, New Delhi", category: "UNESCO World Heritage", highlight: "73m Red Sandstone Minaret, Iron Pillar of Delhi", region: "Delhi" },
  { name: "Puri Jagannath Temple, Odisha", category: "Sacred Shrine", highlight: "Grand Temple Complex, Ananda Bazar, Rath Yatra Heritage", region: "Odisha" },
  { name: "Kashi Vishwanath, Varanasi, UP", category: "Sacred Pilgrimage", highlight: "Ancient Jyotirlinga Temple, Ganga Ghats, Evening Aarti", region: "Uttar Pradesh" },
  { name: "Ajanta & Ellora Caves, Maharashtra", category: "UNESCO Rock-Cut", highlight: "Kailasa Monolithic Temple & Ancient Buddhist Cave Frescoes", region: "Maharashtra" },
  { name: "Khajuraho Temples, Madhya Pradesh", category: "UNESCO World Heritage", highlight: "Kandariya Mahadeva & Nagara Style Erotic Relief Carvings", region: "Madhya Pradesh" },
  { name: "Brihadisvara Temple, Thanjavur, TN", category: "UNESCO Chola Temple", highlight: "Great Living Chola Temple with 216ft Granite Vimana Tower", region: "Tamil Nadu" },

  // NORTH & NORTH-WEST INDIA
  { name: "Hawa Mahal, Jaipur, Rajasthan", category: "Royal Palace", highlight: "Pink Sandstone Palace of Winds with 953 Jharokha Windows", region: "Rajasthan" },
  { name: "Mehrangarh Fort, Jodhpur, Rajasthan", category: "Royal Fort", highlight: "Imposing Cliff Fort, Phool Mahal, Blue City Panoramas", region: "Rajasthan" },
  { name: "Jaisalmer Fort, Rajasthan", category: "UNESCO Living Fort", highlight: "Golden Sandstone Living Fort, Jain Temples, Thar Desert", region: "Rajasthan" },
  { name: "Kumbhalgarh Fort, Rajasthan", category: "UNESCO Hill Fort", highlight: "Second Longest Wall in the World & Badal Mahal Palace", region: "Rajasthan" },
  { name: "Chittorgarh Fort, Rajasthan", category: "UNESCO Hill Fort", highlight: "Vijay Stambha Tower of Victory, Padmini Palace, Kirti Stambha", region: "Rajasthan" },
  { name: "Golden Temple, Amritsar, Punjab", category: "Sacred Shrine", highlight: "Harmandir Sahib Golden Temple, Amrit Sarovar Lake, Langar", region: "Punjab" },
  { name: "Humayun's Tomb, New Delhi", category: "UNESCO World Heritage", highlight: "First Red Sandstone Garden Tomb, Precursor to Taj Mahal", region: "Delhi" },
  { name: "Red Fort (Lal Qila), New Delhi", category: "UNESCO World Heritage", highlight: "Mughal Imperial Citadel, Diwan-i-Khas, Lahore Gate", region: "Delhi" },
  { name: "Fatehpur Sikri, Uttar Pradesh", category: "UNESCO World Heritage", highlight: "Buland Darwaza, Salim Chishti Dargah, Panch Mahal", region: "Uttar Pradesh" },
  { name: "Sarnath Stupa, Uttar Pradesh", category: "Buddhist Sacred Site", highlight: "Dhamek Stupa where Buddha gave first sermon, Ashoka Pillar", region: "Uttar Pradesh" },
  { name: "Shri Ram Janmabhoomi, Ayodhya, UP", category: "Sacred Pilgrimage", highlight: "Nagara Architecture Temple Complex, Saryu Ghats", region: "Uttar Pradesh" },
  { name: "Har Ki Pauri, Haridwar, Uttarakhand", category: "Sacred River Ghat", highlight: "Holy Footprint of Lord Vishnu, Evening Ganga Aarti", region: "Uttarakhand" },

  // ODISHA & EAST INDIA
  { name: "Bhubaneswar Lingaraj Temple, Odisha", category: "Sacred Temple", highlight: "11th-century Kalinga Architecture Masterpiece, Bindusagar Lake", region: "Odisha" },
  { name: "Dhauli Peace Pagoda, Odisha", category: "Buddhist & History", highlight: "Shanti Stupa & 3rd-century BCE Ashokan Rock Edicts", region: "Odisha" },
  { name: "Ratnagiri & Lalitgiri Monasteries, Odisha", category: "Buddhist Heritage", highlight: "Ancient Diamond Triangle Buddhist Monastery & Stupas", region: "Odisha" },
  { name: "Raghurajpur Craft Village, Odisha", category: "Heritage Craft Village", highlight: "Pattachitra Painting Masters, Palm Leaf Etchings, Gotipua", region: "Odisha" },
  { name: "Mahabodhi Temple, Bodh Gaya, Bihar", category: "UNESCO Buddhist Site", highlight: "Vajrasana Throne & Sacred Bodhi Tree of Enlightenment", region: "Bihar" },
  { name: "Nalanda University Ruins, Bihar", category: "UNESCO Ancient Varsity", highlight: "5th-century Ancient Global University Complex & Stupas", region: "Bihar" },
  { name: "Terracotta Temples, Bishnupur, WB", category: "Terracotta Art", highlight: "17th-century Malla Dynasty Terracotta Relief Temples", region: "West Bengal" },

  // SOUTH INDIA
  { name: "Meenakshi Amman Temple, Madurai, TN", category: "Dravidian Architecture", highlight: "14 Towering Sculpted Gopurams, Hall of 1000 Pillars", region: "Tamil Nadu" },
  { name: "Shore Temple, Mahabalipuram, TN", category: "UNESCO World Heritage", highlight: "7th-century Pallava Monolithic Granite Temples by the Sea", region: "Tamil Nadu" },
  { name: "Belur Chennakesava Temple, Karnataka", category: "UNESCO World Heritage", highlight: "Hoysala Star-shaped Temple with Intricate Soapstone Reliefs", region: "Karnataka" },
  { name: "Halebidu Hoysaleswara Temple, Karnataka", category: "UNESCO World Heritage", highlight: "Twin Hoysala Sanctuary with Friezes of Elephants & Epics", region: "Karnataka" },
  { name: "Badami Cave Temples, Karnataka", category: "Rock-Cut Caves", highlight: "6th-century Chalukyan Red Sandstone Cave Temples", region: "Karnataka" },
  { name: "Mysore Palace, Karnataka", category: "Royal Palace", highlight: "Indo-Saracenic Royal Palace, Durbar Hall, Golden Throne", region: "Karnataka" },
  { name: "Padmanabhaswamy Temple, Thiruvananthapuram", category: "Sacred Temple", highlight: "Chera & Dravidian Architecture, Sacred Vault Treasures", region: "Kerala" },

  // CENTRAL, WEST & NORTH-EAST INDIA
  { name: "Sanchi Stupa, Madhya Pradesh", category: "UNESCO Buddhist Site", highlight: "3rd-century BCE Great Stupa with Carved Torana Gateways", region: "Madhya Pradesh" },
  { name: "Gwalior Fort, Madhya Pradesh", category: "Royal Fort", highlight: "Man Mandir Palace with Turquoise Tiles & Gujari Mahal", region: "Madhya Pradesh" },
  { name: "Sun Temple Modhera, Gujarat", category: "Solar Architecture", highlight: "11th-century Solanki Dynasty Temple & Surya Kund Stepwell", region: "Gujarat" },
  { name: "Rani ki Vav, Patan, Gujarat", category: "UNESCO Stepwell", highlight: "Subterranean Stepwell with 500+ Intricate Vishnu Sculptures", region: "Gujarat" },
  { name: "Somnath Temple, Gujarat", category: "Sacred Pilgrimage", highlight: "First Among 12 Jyotirlingas on Arabian Sea Coast", region: "Gujarat" },
  { name: "Basilica of Bom Jesus, Old Goa", category: "UNESCO Colonial Heritage", highlight: "16th-century Baroque Basilica & St. Francis Xavier Casket", region: "Goa" },
  { name: "Kamakhya Temple, Guwahati, Assam", category: "Sacred Shakti Peeth", highlight: "Nilachal Hill Ancient Tantric Shakti Shrine", region: "Assam" }
];

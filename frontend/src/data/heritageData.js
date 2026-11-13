// VirasatBharat - Sample Cultural Heritage Data
// Prototype data covering iconic historical places across India

export const ACCESSIBILITY_OPTIONS = [
  { id: "all", label: "All Accessibility Features", key: "all" },
  { id: "wheelchairAccess", label: "Wheelchair Accessible", key: "wheelchairAccess" },
  { id: "stepFreeEntrance", label: "Step-Free Entrance", key: "stepFreeEntrance" },
  { id: "accessibleToilets", label: "Accessible Restrooms", key: "accessibleToilets" },
  { id: "accessibleParking", label: "Accessible Parking", key: "accessibleParking" },
  { id: "restSeatingAreas", label: "Rest & Seating Areas", key: "restSeatingAreas" }
];

export const CROWD_FILTER_OPTIONS = [
  { id: "all", label: "All Crowd Levels", key: "all" },
  { id: "low", label: "Low Crowd (<40%)", key: "low" },
  { id: "moderate", label: "Moderate Crowd (40-75%)", key: "moderate" },
  { id: "high", label: "High Crowd (>75%)", key: "high" }
];

export const HERITAGE_SITES = [
  {
    id: "konark-sun-temple",
    name: "Konark Sun Temple",
    location: "Konark, Puri District, Odisha",
    state: "Odisha",
    category: "Temples & Sacred Sites",
    historicalPeriod: "Medieval Period (13th Century)",
    architectureStyle: "Kalinga Architecture",
    shortDescription: "A 13th-century architectural marvel designed in the shape of a colossal sun chariot with 24 carved stone wheels pulled by seven horses.",
    fullDescription: "Built around 1250 CE by King Narasimhadeva I of the Eastern Ganga Dynasty, the Konark Sun Temple is an epic tribute to the Sun God Surya. Conceived as a gigantic solar chariot with 12 pairs of exquisitely carved stone wheels symbolizing the months of the year, the temple functions as a giant sundial with pinpoint astronomical accuracy.",
    historicalSignificance: "The temple stands as the zenith of Kalinga temple architecture and medieval Indian engineering. Sailors historically called it the 'Black Pagoda' due to its magnetic iron core that once drew ships toward the shore.",
    architecturalHighlights: [
      "24 Intricately Carved Stone Sundial Wheels accurate down to the minute",
      "Seven stone horses representing the days of the week and colors of sunlight",
      "Nata Mandir (Dancing Hall) featuring carved poses of classical Odissi dancers",
      "Chlorite stone sculptures of Surya catching the first rays of dawn"
    ],
    timeline: [
      { year: "1250 CE", event: "Construction completed under King Narasimhadeva I of Eastern Ganga Dynasty." },
      { year: "16th Century", event: "Main vimana tower collapsed, leaving the audience hall (Jagamohana) as the primary structure." },
      { year: "1984", event: "Inscribed as a UNESCO World Heritage Site." },
      { year: "2020s", event: "3D laser scanning & digital preservation initiatives launched." }
    ],
    importantFacts: [
      "The wheels are functioning sundials where shadows show the exact time of day.",
      "The original temple tower was over 200 feet (61 meters) tall.",
      "Every single inch of the stone surface is covered in master relief carvings."
    ],
    image: "/images/Konark_temple.jpg (2).jpg",
    modelUrl: "https://modelviewer.dev/shared-assets/models/Astronaut.glb",
    gallery: [
      "/images/Konark_temple.jpg (2).jpg",
      "/images/Konark_temple_2.jpg",
      "/images/Konark_temple_3.jpg",
      "/images/Konark_temple_4.jpg"
    ],
    nearbyAttractions: ["Chandrabhaga Beach", "ASI Museum Konark", "Puri Jagannath Temple", "Ramachandi Temple"],
    mapCoords: { x: 74, y: 56 },
    latitude: 19.8876,
    longitude: 86.0945,
    unescoStatus: true,
    unescoYear: 1984,
    rulerDynasty: "Eastern Ganga Dynasty (King Narasimhadeva I)",
    builtCentury: "13th Century (c. 1250 CE)",
    visitInfo: {
      bestSeason: "October to March",
      nearestAirport: "Bhubaneswar Airport (65 km)",
      nearestRailway: "Puri Railway Station (35 km)",
      entryFee: "₹40 (Indian Citizens), ₹600 (Foreign Tourists)",
      dressCode: "Modest cultural attire recommended",
      timing: "6:00 AM – 8:00 PM"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: true,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "ASI wooden ramps available from main ticket gate across garden paths. Electric buggies available for senior citizens and mobility-impaired visitors."
    },
    crowdStatus: {
      maxCapacity: 4000,
      currentVisitors: 1120,
      percentage: 28,
      level: "low",
      recommendedVisitingTime: "6:00 AM – 8:30 AM (Sunrise view) or 4:00 PM – 7:00 PM",
      peakHours: "10:30 AM – 3:00 PM",
      lastUpdated: "Live (Updated 5 mins ago)"
    },
    verifiedSources: [
      {
        category: "Official ASI Heritage Records & Timings",
        sourceName: "Archaeological Survey of India (Puri Circle)",
        sourceUrl: "https://asi.nic.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Govt. of India Public Archive"
      },
      {
        category: "UNESCO World Heritage Designation",
        sourceName: "UNESCO World Heritage Centre",
        sourceUrl: "https://whc.unesco.org/en/list/292/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "July 2024",
        license: "UNESCO Public Repository"
      },
      {
        category: "Tourism Guidelines & Accessibility",
        sourceName: "Odisha Tourism Portal",
        sourceUrl: "https://odishatourism.gov.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Official State Portal"
      }
    ],
    marketplace: {
      title: "Konark Local Craft Bazaar & Beach Markets",
      souvenirs: [
        "Stone Carved Sundial & Temple Replicas",
        "Palm-Leaf Pattachitra Manuscripts & Engravings",
        "Horn Handicrafts & Decorative Conch Shells",
        "Pipli Applique Wall Hangings & Lanterns"
      ],
      markets: ["ASI Museum Craft Market", "Chandrabhaga Beach Bazaar", "Konark Handicraft Complex"],
      shoppingNotes: "Purchase authentic stone carvings directly from local Odia artisans near the temple complex."
    },
    food: {
      title: "Konark & Puri Traditional Odia Cuisine",
      dishes: [
        "Abhada Mahaprasad (Puri Temple Sacred Meal)",
        "Chenna Poda (Baked Caramelized Cheese Sweet)",
        "Puri Khaja (Crispy Layered Ghee Sweet)",
        "Dalma (Lentil & Vegetable Panch-Phoron Stew)",
        "Rasabali & Chenna Gaja"
      ],
      specialty: "Famous for Chenna Poda (Odisha's signature cottage-cheese dessert) and crispy hot Puri Khaja.",
      diningSpots: "Odisha Tourism Nimantran Restaurant & Temple Gate Sweets"
    }
  },
  {
    id: "jagannath-temple",
    name: "Shree Jagannath Temple",
    location: "Puri, Odisha",
    state: "Odisha",
    category: "Temples & Sacred Sites",
    historicalPeriod: "Medieval Period (12th Century)",
    architectureStyle: "Kalinga Architecture",
    shortDescription: "One of the holy Char Dham pilgrimage sites, famous for its towering 214-ft sikhara, sacred kitchen, and the world-renowned annual Rath Yatra.",
    fullDescription: "Constructed in the 12th century by King Anantavarman Chodaganga Deva of the Eastern Ganga dynasty, the Shree Jagannath Temple in Puri is a cornerstone of Indian spiritual and cultural heritage. Dedicated to Lord Jagannath, Balabhadra, and Subhadra, the temple is celebrated for its unique wooden deities, ancient rituals, and spiritual grandeur.",
    historicalSignificance: "The temple is legendary for its living culinary tradition—operating the world's largest traditional clay-pot kitchen (Ananda Bazar) that feeds tens of thousands of devotees daily with Mahaprasad cooked over wood fires.",
    architecturalHighlights: [
      "214-foot tall main Deula spire topped with the sacred Nilachakra wheel",
      "Patitapavana flag that flutters opposite to the direction of the wind",
      "Four monumental gateways: Lion's Gate (Singhadwara), Horse, Tiger, and Elephant Gates",
      "Aruna Stambha (Sun Pillar) relocated from Konark Sun Temple"
    ],
    timeline: [
      { year: "1161 CE", event: "Major reconstruction completed under King Anantavarman Chodaganga Deva." },
      { year: "1568", event: "Deities protected during regional invasions and restored to sanctum." },
      { year: "Annually", event: "Rath Yatra (Chariot Festival) attracting millions of global pilgrims." }
    ],
    importantFacts: [
      "No birds or planes fly directly over the temple spire.",
      "The shadow of the main temple structure is said never to touch the ground at any time of day.",
      "Food cooked in 7 stacked pots on wood fires cooks the top pot first."
    ],
    image: "/images/Jagannath_temple.jpg.jpg",
    gallery: [
      "/images/Jagannath_temple.jpg.jpg",
      "/images/Jagannath_Temple_2.jpg",
      "/images/Jagannath_Temple_3.jpg",
      "/images/Jagannath_Temple_4.jpg"
    ],
    nearbyAttractions: ["Puri Golden Beach", "Swargadwar", "Lokanath Temple", "Raghurajpur Crafts Village"],
    mapCoords: { x: 73, y: 58 },
    latitude: 19.8049,
    longitude: 85.8179,
    unescoStatus: false,
    rulerDynasty: "Eastern Ganga Dynasty",
    builtCentury: "12th Century (1161 CE)",
    visitInfo: {
      bestSeason: "October to February (or June/July for Rath Yatra)",
      nearestAirport: "Bhubaneswar Airport (60 km)",
      nearestRailway: "Puri Junction (2 km)",
      entryFee: "Free Entry (Traditional dress required)",
      dressCode: "Strict traditional attire (Dhoti/Kurta for men, Saree/Salwar for women)",
      timing: "5:00 AM – 11:00 PM"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: false,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "Battery-operated vehicles run from Jaganath Ballav parking to temple gate. Ramps provided at Singhadwara main entry; inner sanctum involves historic stone steps."
    },
    crowdStatus: {
      maxCapacity: 15000,
      currentVisitors: 12300,
      percentage: 82,
      level: "high",
      recommendedVisitingTime: "6:00 AM – 8:00 AM (Mangala Alati) or Post 8:00 PM",
      peakHours: "10:00 AM – 7:00 PM (Mahaprasad distribution hours)",
      lastUpdated: "Live (Updated 3 mins ago)"
    },
    verifiedSources: [
      {
        category: "Temple Administration & Ritual Archives",
        sourceName: "Shree Jagannath Temple Administration (SJTA)",
        sourceUrl: "https://puri.nic.in/tourist-place/shree-jagannath-temple/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Official District Portal"
      },
      {
        category: "Cultural & Tourism Guidelines",
        sourceName: "Department of Tourism, Govt. of Odisha",
        sourceUrl: "https://odishatourism.gov.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Official State Portal"
      }
    ],
    marketplace: {
      title: "Puri Bada Danda Bazaar & Craft Outlets",
      souvenirs: [
        "Hand-carved Wooden Jagannath Deities",
        "Pipoli Applique Lanterns & Garden Umbrellas",
        "Nirmalya & Sacred Mahaprasad Dry Sweets",
        "Silver Filigree (Tarakasi) Jewelry & Ornaments"
      ],
      markets: ["Bada Danda (Grand Road Market)", "Raghurajpur Crafts Village", "Swargadwar Beach Market"],
      shoppingNotes: "Visit Raghurajpur heritage crafts village (10 km away) to meet Pattachitra painters directly."
    },
    food: {
      title: "Chhapana Bhoga & Puri Temple Delicacies",
      dishes: [
        "Chhapana Bhoga (56 Sacred Offerings)",
        "Puri Khaja (GI Tagged Crispy Layered Sweet)",
        "Kanika (Sweet Spiced Aromatic Rice)",
        "Pod Pitha & Enduri Pitha",
        "Malpua & Chenna Gaja"
      ],
      specialty: "Ananda Bazar inside temple premises is the world's largest open-air food market serving clay-pot Mahaprasad.",
      diningSpots: "Ananda Bazar (Inside Temple Complex) & Grand Road Sweets"
    }
  },
  {
    id: "hampi-monuments",
    name: "Group of Monuments at Hampi",
    location: "Vijayanagara District, Karnataka",
    state: "Karnataka",
    category: "Forts & Palaces",
    historicalPeriod: "Vijayanagara Empire (14th-16th Century)",
    architectureStyle: "Dravidian & Vijayanagara Style",
    shortDescription: "The magnificent capital of the Vijayanagara Empire, featuring stone chariots, musical pillars, giant boulder landscapes, and royal palaces.",
    fullDescription: "Hampi was the fabulously wealthy capital of the Vijayanagara Empire during the 14th to 16th centuries. Spanning over 4,100 hectares along the Tungabhadra River, Hampi is an open-air museum of temples, royal complexes, pillared halls, granaries, and hydraulic structures set amidst a surreal boulder-strewn terrain.",
    historicalSignificance: "Described by 15th-century Portuguese and Persian travelers as one of the grandest cities in the world, Hampi was a center of global trade, arts, and literature.",
    architecturalHighlights: [
      "Stone Chariot at Vitthala Temple, a masterpiece of monolithic carving",
      "56 Musical Pillars (SaReGaMa Pillars) that resonate with musical notes when tapped",
      "Virupaksha Temple with its 160-foot towering entrance gopuram",
      "Lotus Mahal and Elephant Stables demonstrating Indo-Islamic syncretic design"
    ],
    timeline: [
      { year: "1336 CE", event: "Founded by brothers Harihara I and Bukka Raya I as Vijayanagara capital." },
      { year: "1509–1529", event: "Golden era under Emperor Krishnadevaraya." },
      { year: "1565", event: "Battle of Talikota leads to abandonment of the capital." },
      { year: "1986", event: "Inscribed as a UNESCO World Heritage Site." }
    ],
    importantFacts: [
      "Hampi was the world's second-largest city in the 15th century after Beijing.",
      "The entire stone chariot was built from granite slabs fitted with concealed stone joints.",
      "The Tungabhadra river canal systems built 600 years ago still irrigate surrounding farmland."
    ],
    image: "/images/Group_Of_Monuments_Hampi.jpg.jpg",
    gallery: [
      "/images/Group_Of_Monuments_Hampi.jpg.jpg",
      "/images/Group_Of_Monuments_Hampi_2.jpg",
      "/images/Group_Of_Monuments_Hampi_3.jpg",
      "/images/Group_Of_Monuments_Hampi_4.jpg"
    ],
    nearbyAttractions: ["Virupaksha Temple", "Anjanadri Hill", "Lotus Mahal", "Tungabhadra Dam"],
    mapCoords: { x: 38, y: 72 },
    latitude: 15.3350,
    longitude: 76.4600,
    unescoStatus: true,
    unescoYear: 1986,
    rulerDynasty: "Vijayanagara Empire",
    builtCentury: "14th – 16th Century",
    visitInfo: {
      bestSeason: "November to February",
      nearestAirport: "Jindal Vijayanagar Airport, Bellary (35 km) / Hubballi (160 km)",
      nearestRailway: "Hosapete Junction (13 km)",
      entryFee: "₹40 (Vitthala Temple complex)",
      dressCode: "Comfortable walking shoes & modest clothes for active temples",
      timing: "6:00 AM – 6:00 PM"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: true,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "Battery-operated electric buggies transport visitors across the rocky terrain between Vitthala Temple, Lotus Mahal, and Elephant Stables."
    },
    crowdStatus: {
      maxCapacity: 8000,
      currentVisitors: 2640,
      percentage: 33,
      level: "low",
      recommendedVisitingTime: "6:00 AM – 9:00 AM (Cool morning) or Sunset at Hemakuta Hill",
      peakHours: "11:00 AM – 4:00 PM",
      lastUpdated: "Live (Updated 8 mins ago)"
    },
    verifiedSources: [
      {
        category: "ASI Monument Protection & Architecture",
        sourceName: "Archaeological Survey of India (Hampi Circle)",
        sourceUrl: "https://asi.nic.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Govt. of India Public Archive"
      },
      {
        category: "UNESCO World Heritage Designation",
        sourceName: "UNESCO World Heritage Centre",
        sourceUrl: "https://whc.unesco.org/en/list/241/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "July 2024",
        license: "UNESCO Public Repository"
      }
    ],
    marketplace: {
      title: "Hampi Bazaar & Lambani Craft Outlets",
      souvenirs: [
        "Lambani Tribal Embroidered Bags & Tapestries",
        "Stone Carved Chariot & Relief Replicas",
        "Banana Fiber Handloom Crafts",
        "Traditional Leather Shadow Puppets (Togalu Gombeyaata)"
      ],
      markets: ["Hampi Bazaar Street", "Kamalapur Craft Center", "Anegundi Heritage Village Market"],
      shoppingNotes: "Look for Sandur Kushala Kala Kendra stalls for certified fair-trade Lambani embroidery."
    },
    food: {
      title: "North Karnataka & South Indian Specialties",
      dishes: [
        "Jolada Rotti with Ennegayi (Sorghum Flatbread & Stuffed Brinjal)",
        "Bisi Bele Bath",
        "Maddur Vada",
        "Mysore Pak",
        "Authentic South Indian Filter Coffee"
      ],
      specialty: "Try traditional North Karnataka Jolada Rotti thali served on banana leaves with spicy Shenga (peanut) chutney.",
      diningSpots: "Mango Tree Restaurant & Mango Shade Hampi"
    }
  },
  {
    id: "brihadisvara-temple",
    name: "Brihadisvara Temple",
    location: "Thanjavur, Tamil Nadu",
    state: "Tamil Nadu",
    category: "Temples & Sacred Sites",
    historicalPeriod: "Chola Dynasty (11th Century)",
    architectureStyle: "Dravidian Architecture",
    shortDescription: "The crown jewel of Chola architecture built entirely of granite, featuring a 216-ft Vimana tower and an 80-tonne single stone capstone.",
    fullDescription: "Built by Emperor Raja Raja Chola I between 1003 and 1010 CE, Brihadisvara Temple (Big Temple) in Thanjavur is one of the largest Hindu temples in India and a triumph of Tamil Dravidian architecture. The main vimana tower rises 216 feet and was the tallest structure in the world at the time of its completion.",
    historicalSignificance: "Representing the political power and cultural summit of the Imperial Chola Empire, the temple is part of the UNESCO World Heritage Site 'Great Living Chola Temples'.",
    architecturalHighlights: [
      "80-tonne Kumbam (capstone) carved out of a single granite block placed atop the 216-ft spire",
      "Monolithic Nandi statue carved from a single rock measuring 13 feet high",
      "Frescoes depicting Chola royal life and dancing apsaras on sanctum corridor walls",
      "Interlocking stone joint system built without any mortar or cement"
    ],
    timeline: [
      { year: "1010 CE", event: "Consecrated by Raja Raja Chola I after 7 years of construction." },
      { year: "1987", event: "Declared a UNESCO World Heritage Site." },
      { year: "2010", event: "Celebrated 1,000 years of continuous architectural existence." }
    ],
    importantFacts: [
      "There are no granite quarries within a 60 km radius of Thanjavur.",
      "An earthen ramp 6 km long was built to roll the 80-tonne stone capstone to the top of the tower.",
      "The temple spire casts no shadow outside its perimeter at midday during equinoxes."
    ],
    image: "/images/Brihadisvara_temple.jpg.jpg",
    gallery: [
      "/images/Brihadisvara_temple.jpg.jpg",
      "/images/Brihadisvara Temple_2.jpg",
      "/images/Brihadisvara Temple_3.jpg",
      "/images/Brihadisvara Temple_4.jpg"
    ],
    nearbyAttractions: ["Thanjavur Maratha Palace", "Saraswathi Mahal Library", "Gangaikonda Cholapuram"],
    mapCoords: { x: 42, y: 84 },
    latitude: 10.7828,
    longitude: 79.1318,
    unescoStatus: true,
    unescoYear: 1987,
    rulerDynasty: "Chola Empire (Raja Raja Chola I)",
    builtCentury: "11th Century (1010 CE)",
    visitInfo: {
      bestSeason: "October to March",
      nearestAirport: "Tiruchirappalli Airport (60 km)",
      nearestRailway: "Thanjavur Junction (1.5 km)",
      entryFee: "Free Entry",
      dressCode: "Traditional temple clothing",
      timing: "6:00 AM – 12:30 PM, 4:00 PM – 8:30 PM"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: true,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "ASI wooden ramps run around the vast outer stone courtyard. Wheelchair assistance can be requested at the main ASI office."
    },
    crowdStatus: {
      maxCapacity: 6000,
      currentVisitors: 3120,
      percentage: 52,
      level: "moderate",
      recommendedVisitingTime: "6:00 AM – 9:00 AM or 4:30 PM – 8:00 PM",
      peakHours: "10:00 AM – 12:30 PM",
      lastUpdated: "Live (Updated 4 mins ago)"
    },
    verifiedSources: [
      {
        category: "Chola Living Temples Archives",
        sourceName: "Archaeological Survey of India (Chennai Circle)",
        sourceUrl: "https://asi.nic.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Govt. of India Public Archive"
      },
      {
        category: "UNESCO World Heritage Designation",
        sourceName: "UNESCO World Heritage Centre",
        sourceUrl: "https://whc.unesco.org/en/list/250/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "July 2024",
        license: "UNESCO Public Repository"
      }
    ],
    marketplace: {
      title: "Thanjavur Royal Art & Handicraft Quarter",
      souvenirs: [
        "Thanjavur Gold Leaf Paintings",
        "Bronze Idols (Chola Lost-Wax Bronze Casts)",
        "Thanjavur Dancing Dolls (Thalaiyatti Bommai)",
        "Thanjavur Art Metal Plates (Brass & Silver Inlay)",
        "Silk Sarees"
      ],
      markets: ["South Zone Cultural Centre Bazaar", "Gandhiji Road Handicraft Stalls", "Thanjavur Art Gallery Quarter"],
      shoppingNotes: "Inspect GI-tagged Thanjavur Art Plates containing brass, copper, and silver relief work."
    },
    food: {
      title: "Traditional Chola-Nadu & Tamil Cuisine",
      dishes: [
        "Thanjavur Degree Milk Coffee",
        "Sambhar Sadam with Rice Vadam",
        "Kuzhi Paniyaram",
        "Thanjavur Sweet Poli",
        "Jigarthanda & Asoka Halwa"
      ],
      specialty: "Renowned for thick Thanjavur Degree Coffee made from pure cow's milk and freshly roasted chicory.",
      diningSpots: "Sathars & Bombay Hall Thanjavur"
    }
  },
  {
    id: "taj-mahal",
    name: "Taj Mahal",
    location: "Agra, Uttar Pradesh",
    state: "Uttar Pradesh",
    category: "Classical Monuments",
    historicalPeriod: "Mughal Empire (17th Century)",
    architectureStyle: "Indo-Islamic & Mughal Architecture",
    shortDescription: "An ivory-white marble mausoleum on the south bank of the Yamuna River, universally admired as one of the Seven Wonders of the World.",
    fullDescription: "Commissioned in 1631 by Mughal Emperor Shah Jahan to house the tomb of his favorite wife Mumtaz Mahal, the Taj Mahal is an international symbol of love and architectural harmony. Constructed using pure Makrana white marble inlaid with semi-precious pietre dura gemstones, it represents the absolute peak of Mughal design.",
    historicalSignificance: "Recognized universally as the jewel of Islamic art in India, drawing over 7 million visitors annually from every corner of the globe.",
    architecturalHighlights: [
      "Symmetrical ivory-white marble central dome flanked by four leaning minarets",
      "Pietre Dura inlay work using lapis lazuli, turquoise, jade, and jasper stone",
      "Charbagh quadrangle garden layout symbolizing Islamic paradise",
      "Optically aligned minarets designed to fall outward during earthquake events"
    ],
    timeline: [
      { year: "1631 CE", event: "Construction commissioned by Emperor Shah Jahan." },
      { year: "1648", event: "Main mausoleum completed; outer court completed in 1653." },
      { year: "1983", event: "Designated as a UNESCO World Heritage Site." }
    ],
    importantFacts: [
      "The marble changes hue depending on the time of day—pinkish in morning, milky white in afternoon, golden at night.",
      "Over 20,000 artisans and 1,000 elephants worked on its construction.",
      "The tomb foundation relies on mahogany wood wells maintained by Yamuna river moisture."
    ],
    image: "/images/Taj_Mahal.jpg.jpg",
    gallery: [
      "/images/Taj_Mahal.jpg.jpg",
      "/images/Taj_Mahal_2.jpg",
      "/images/Taj_Mahal_3.jpg",
      "/images/Taj_Mahal_4.jpg"
    ],
    nearbyAttractions: ["Agra Fort", "Mehtab Bagh", "Tomb of Itmad-ud-Daulah", "Fatehpur Sikri"],
    mapCoords: { x: 45, y: 38 },
    latitude: 27.1751,
    longitude: 78.0421,
    unescoStatus: true,
    unescoYear: 1983,
    rulerDynasty: "Mughal Empire (Shah Jahan)",
    builtCentury: "17th Century (1631–1653 CE)",
    visitInfo: {
      bestSeason: "October to March",
      nearestAirport: "Agra Airport / Delhi IGI Airport (200 km)",
      nearestRailway: "Agra Cantt Railway Station (6 km)",
      entryFee: "₹50 (Indian Citizens), ₹1100 (Foreign Tourists)",
      dressCode: "Respectful tourist clothing",
      timing: "Sunrise to Sunset (Closed on Fridays)"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: true,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "Fully accessible with smooth marble ramps and wooden boardwalks across Charbagh garden pathways. Electric golf carts transport visitors from Shilpgram parking."
    },
    crowdStatus: {
      maxCapacity: 20000,
      currentVisitors: 16800,
      percentage: 84,
      level: "high",
      recommendedVisitingTime: "Sunrise (6:00 AM – 8:00 AM for tranquil view & short queues)",
      peakHours: "10:00 AM – 4:30 PM",
      lastUpdated: "Live (Updated 2 mins ago)"
    },
    verifiedSources: [
      {
        category: "Official ASI Ticketing & Protection",
        sourceName: "Archaeological Survey of India (Agra Circle)",
        sourceUrl: "https://asi.nic.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Govt. of India Public Archive"
      },
      {
        category: "UNESCO World Heritage Inscription",
        sourceName: "UNESCO World Heritage Centre",
        sourceUrl: "https://whc.unesco.org/en/list/252/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "July 2024",
        license: "UNESCO Public Repository"
      }
    ],
    marketplace: {
      title: "Agra Marble Inlay & Zardozi Bazaars",
      souvenirs: [
        "Pietre Dura Marble Inlay Coasters & Vases",
        "Zardozi Gold-Thread Embroidered Wall Hangings",
        "Genuine Agra Leather Shoes & Bags",
        "Miniature Marble Taj Models",
        "Brassware & Antiques"
      ],
      markets: ["Kinari Bazaar Agra", "Sadar Bazaar", "Shilpgram Cultural Craft Village"],
      shoppingNotes: "Government Emporiums near Shilpgram offer certified marble inlay craftsmanship with global shipping."
    },
    food: {
      title: "Agra Mughlai Cuisine & Petha Sweets",
      dishes: [
        "Agra Petha (Paan, Kesar & Dry Petha)",
        "Bedai & Aloo Sabzi with Hot Jalebi",
        "Mughlai Shahi Paneer & Murgh Biryani",
        "Agra Dalmoth Namkeen",
        "Tandoori Kebabs"
      ],
      specialty: "Agra Petha made from ash gourd and flavored with saffron or cardamom is the city's iconic sweet takeaway.",
      diningSpots: "Panchi Petha Store & Deviram Sweets Sadar"
    }
  },
  {
    id: "hawa-mahal",
    name: "Hawa Mahal (Palace of Winds)",
    location: "Jaipur, Rajasthan",
    state: "Rajasthan",
    category: "Forts & Palaces",
    historicalPeriod: "Medieval Period (1799 CE)",
    architectureStyle: "Rajput & Mughal Syncretic Style",
    shortDescription: "A pink sandstone honeycomb palace with 953 intricate jharokha lattice windows designed to catch cool breeze.",
    fullDescription: "Built in 1799 by Maharaja Sawai Pratap Singh and designed by Lal Chand Ustad, Hawa Mahal resembles the crown of Lord Krishna. Its unique five-story exterior façade features 953 small windows called jharokhas decorated with intricate latticework, allowing royal women to observe street festivals undetected.",
    historicalSignificance: "An emblem of the 'Pink City' Jaipur, exemplifying airflow thermodynamics combined with artistic Rajput sandstone craftsmanship.",
    architecturalHighlights: [
      "953 carved jharokha windows allowing Venturi effect natural air circulation",
      "Five-story honeycomb front facade constructed of red and pink sandstone",
      "No stairs to upper floors; only stone ramps to carry palanquins",
      "Stained glass windows casting colorful light reflections inside rooms"
    ],
    timeline: [
      { year: "1799 CE", event: "Constructed by Sawai Pratap Singh as an extension of the City Palace." },
      { year: "2006", event: "Major restoration undertaken after 50 years to preserve sandstone." },
      { year: "2019", event: "Jaipur City inscribed as UNESCO World Heritage Site." }
    ],
    importantFacts: [
      "Hawa Mahal is the tallest building in the world constructed without a foundation.",
      "It leans at an angle of 87 degrees.",
      "The back of the building is plain and minimalist compared to its grand street facade."
    ],
    image: "/images/Hawa_Mahal.jpg.jpg",
    gallery: [
      "/images/Hawa_Mahal.jpg.jpg",
      "/images/Hawa_mahal_2.jpg",
      "/images/Hawa_Mahal_3.jpg",
      "/images/Hawa_mahal_4.jpg"
    ],
    nearbyAttractions: ["City Palace Jaipur", "Jantar Mantar", "Amber Fort", "Albert Hall Museum"],
    mapCoords: { x: 34, y: 39 },
    latitude: 26.9239,
    longitude: 75.8267,
    unescoStatus: true,
    unescoYear: 2019,
    rulerDynasty: "Kachwaha Rajput Dynasty (Sawai Pratap Singh)",
    builtCentury: "18th Century (1799 CE)",
    visitInfo: {
      bestSeason: "October to March",
      nearestAirport: "Jaipur International Airport (12 km)",
      nearestRailway: "Jaipur Junction (5 km)",
      entryFee: "₹50 (Indian Citizens)",
      dressCode: "Smart casuals",
      timing: "9:00 AM – 5:00 PM"
    },
    accessibility: {
      wheelchairAccess: true,
      stepFreeEntrance: true,
      accessibleToilets: true,
      accessibleParking: true,
      restSeatingAreas: true,
      notes: "Ground floor courtyards are ramped and accessible. Ramps exist up to middle levels; upper stories feature historic inclined stone ramps."
    },
    crowdStatus: {
      maxCapacity: 3000,
      currentVisitors: 1470,
      percentage: 49,
      level: "moderate",
      recommendedVisitingTime: "9:00 AM – 10:30 AM (Morning sunlight on front facade)",
      peakHours: "11:30 AM – 3:30 PM",
      lastUpdated: "Live (Updated 6 mins ago)"
    },
    verifiedSources: [
      {
        category: "Palace Preservation & Entry Records",
        sourceName: "Department of Archaeology & Museums, Rajasthan",
        sourceUrl: "https://artandculture.rajasthan.gov.in",
        verificationStatus: "Verified Official Source",
        verifiedDate: "August 2024",
        license: "Official State Portal"
      },
      {
        category: "UNESCO Walled City Designation",
        sourceName: "UNESCO World Heritage Centre",
        sourceUrl: "https://whc.unesco.org/en/list/1605/",
        verificationStatus: "Verified Official Source",
        verifiedDate: "July 2024",
        license: "UNESCO Public Repository"
      }
    ],
    marketplace: {
      title: "Jaipur Pink City Bazaars & Jewelry Outlets",
      souvenirs: [
        "Jaipuri Blue Pottery Vases & Tiles",
        "Bandhani & Block Printed Cotton Sarees",
        "Kundan & Meenakari Gemstone Jewelry",
        "Mojaris (Embroidered Leather Footwear)",
        "Lakh Bangles"
      ],
      markets: ["Johari Bazaar (Jewelry)", "Bapu Bazaar (Textiles & Mojaris)", "Tripolia Bazaar (Bangles & Brass)"],
      shoppingNotes: "Bapu Bazaar is perfect for leather mojaris and vibrant Bandhani dupattas within walking distance from Hawa Mahal."
    },
    food: {
      title: "Royal Rajasthani Thali & Street Treats",
      dishes: [
        "Dal Baati Churma",
        "Pyaz Kachori & Mirchi Bada",
        "Ghevar (Kesar Malai Ghevar)",
        "Ker Sangri & Gatte Ki Sabzi",
        "Laal Maas"
      ],
      specialty: "Savor hot crispy Pyaz Kachori served with sweet tamarind chutney followed by rich Kesar Ghevar.",
      diningSpots: "LMB (Laxmi Misthan Bhandar) Johari Bazaar & Rawat Misthan Bhandar"
    }
  }
];

export const HERITAGE_CATEGORIES = [
  { id: "all", label: "All Heritage", count: 6, icon: "Landmark" },
  { id: "Temples & Sacred Sites", label: "Temples & Sacred", count: 3, icon: "Flame" },
  { id: "Forts & Palaces", label: "Forts & Palaces", count: 2, icon: "Castle" },
  { id: "Classical Monuments", label: "Classical Monuments", count: 1, icon: "Columns" }
];

export const INDIAN_STATES = [
  "All States",
  "Odisha",
  "Karnataka",
  "Tamil Nadu",
  "Uttar Pradesh",
  "Rajasthan"
];

export const HISTORICAL_PERIODS = [
  "All Periods",
  "Ancient Period",
  "Chola Dynasty",
  "Eastern Ganga Dynasty",
  "Vijayanagara Empire",
  "Mughal Empire"
];

export const ARCHITECTURE_STYLES = [
  "All Styles",
  "Kalinga Architecture",
  "Dravidian Architecture",
  "Indo-Islamic & Mughal"
];

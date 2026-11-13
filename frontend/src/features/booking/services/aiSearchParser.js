import { ALL_CITIES } from '../data/indiaLocations';

export function parseAISearchQuery(userQuery = '') {
  if (!userQuery || typeof userQuery !== 'string') {
    return {
      category: 'all',
      city: 'All',
      guestsCount: 2,
      dateKeyword: 'today',
      cleanQuery: '',
      detectedPrompt: ''
    };
  }

  const queryLower = userQuery.toLowerCase().trim();

  // 1. Detect Category
  let category = 'all';
  if (/hotel|resort|stay|homestay|villa|zostel|palace|hostel|room|lodge|accommodation/.test(queryLower)) {
    category = 'stays';
  } else if (/monument|fort|taj mahal|red fort|museum|temple|palace ticket|asi|entry ticket|heritage site|light show|qutub/.test(queryLower)) {
    category = 'monuments';
  } else if (/train|bus|volvo|flight|cab|taxi|bike|scooter|car rental|vande bharat|irctc|autorickshaw|transfer/.test(queryLower)) {
    category = 'transport';
  } else if (/water park|amusement|theme park|safari|scuba|snorkeling|rafting|paragliding|adventure|zoo|cruise|boat|tour|activity|dune/.test(queryLower)) {
    category = 'experiences';
  } else if (/food|restaurant|cafe|thali|biryani|dining|street food|dinner|lunch|breakfast|cuisine|kebab|culinary/.test(queryLower)) {
    category = 'food';
  } else if (/doctor|hospital|clinic|dentist|lab|pharmacy|medical|physio|appointment|emergency|108/.test(queryLower)) {
    category = 'healthcare';
  } else if (/laundry|luggage|storage|ev charging|guide|photographer|sim|esim|currency|atm|petrol|service/.test(queryLower)) {
    category = 'services';
  } else if (/plan|trip|bundle|weekend|itinerary|package/.test(queryLower)) {
    category = 'bundle';
  }

  // 2. Detect City
  let matchedCity = 'All';
  for (const cityObj of ALL_CITIES) {
    const cityNameLower = cityObj.name.toLowerCase();
    if (queryLower.includes(cityNameLower)) {
      matchedCity = cityObj.name;
      break;
    }
  }

  // 3. Detect People / Guests Count
  let guestsCount = 2;
  const numMatch = queryLower.match(/(\d+)\s*(people|person|guests|tickets|passengers|pax|for)/);
  if (numMatch && numMatch[1]) {
    guestsCount = parseInt(numMatch[1], 10) || 2;
  }

  // 4. Detect Date Keyword
  let dateKeyword = 'today';
  if (queryLower.includes('tomorrow')) {
    dateKeyword = 'tomorrow';
  } else if (queryLower.includes('sunday')) {
    dateKeyword = 'Sunday';
  } else if (queryLower.includes('weekend')) {
    dateKeyword = 'this weekend';
  }

  return {
    category,
    city: matchedCity,
    guestsCount,
    dateKeyword,
    cleanQuery: userQuery,
    detectedPrompt: `Detected: Category = ${category.toUpperCase()}, Location = ${matchedCity}, Guests = ${guestsCount}, Date = ${dateKeyword}`
  };
}

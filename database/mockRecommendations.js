/**
 * MOCK BACKEND RECOMMENDATIONS SERVICE & DATA
 * 
 * IMPORTANT: This file simulates the backend API response for personalized recommendations.
 * When the real backend API is deployed, replace the `fetchRecommendationsApi` implementation
 * with an actual HTTP request (e.g., fetch('/api/v1/recommendations')).
 * 
 * No recommendation logic or monument data is hardcoded inside UI components.
 */

export const MOCK_RECOMMENDED_DATA = {
  status: 'success',
  source: 'mock_backend_api_v1',
  timestamp: new Date().toISOString(),
  recommendedSites: [
    {
      siteId: 'konark-sun-temple',
      score: 0.96,
      reasonKey: 'heritageAstronomy'
    },
    {
      siteId: 'hampi-monuments',
      score: 0.93,
      reasonKey: 'royalRuins'
    },
    {
      siteId: 'khajuraho-monuments',
      score: 0.89,
      reasonKey: 'nagaraSculpture'
    },
    {
      siteId: 'ajanta-caves',
      score: 0.85,
      reasonKey: 'ancientMurals'
    }
  ]
};

/**
 * Simulates fetching recommendations from backend API based on user preferences.
 * @param {Object} preferences - User selected preferences (interests, budget, travelStyle)
 * @returns {Promise<Object>} Backend API recommendation response
 */
export async function fetchRecommendationsApi(preferences) {
  // Simulate 600ms network delay for backend processing
  await new Promise(resolve => setTimeout(resolve, 600));

  // TO CONNECT REAL BACKEND LATER:
  // const response = await fetch('/api/v1/recommendations', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(preferences)
  // });
  // return await response.json();

  return MOCK_RECOMMENDED_DATA;
}

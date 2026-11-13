// OSRM (Open Source Routing Machine) Service Utility
// Uses public OSRM API with OpenStreetMap road and walking data

/**
 * Formats duration in minutes into human readable hours and minutes string
 */
function formatDuration(minutes) {
  if (minutes < 60) {
    return `${minutes} mins`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

/**
 * Fetches route coordinates and metrics from OSRM API between two lat/lng pairs.
 * @param {number} startLat 
 * @param {number} startLng 
 * @param {number} endLat 
 * @param {number} endLng 
 * @param {'driving'|'foot'} mode - Routing profile ('driving' or 'foot')
 * @returns {Promise<{coordinates: Array<[number, number]>, distanceKm: string, durationText: string, durationMins: number, mode: string}|null>}
 */
export async function fetchOSRMRoute(startLat, startLng, endLat, endLng, mode = 'driving') {
  try {
    const profile = (mode === 'foot' || mode === 'walking') ? 'foot' : 'driving';
    // OSRM expects coordinates in format lon,lat;lon,lat
    const url = `https://router.project-osrm.org/route/v1/${profile}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`OSRM API error (${profile}): ${response.statusText}`);
    }
    
    const data = await response.json();
    if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      // Convert OSRM GeoJSON [lon, lat] coordinates to Leaflet [lat, lon] coordinates
      const coordinates = route.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
      const distanceKm = (route.distance / 1000).toFixed(1);
      const durationMins = Math.round(route.duration / 60);
      
      return {
        coordinates,
        distanceKm,
        durationMins,
        durationText: formatDuration(durationMins),
        mode: profile
      };
    }
    
    return null;
  } catch (error) {
    console.error("Failed to fetch OSRM route:", error);
    return null;
  }
}

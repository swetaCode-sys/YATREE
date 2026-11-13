/**
 * Distance Utilities for Real-Time Location & Navigation
 */

// Haversine formula returning distance in meters between two lat/lng points
export const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371000; // Earth radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
};

// Format distance: < 1000m -> "850 m", >= 1000m -> "2.4 km"
export const formatDistance = (meters) => {
  if (!meters || meters <= 0) return "0 m";
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

// Format travel duration in minutes/hours
export const formatDuration = (mins) => {
  if (!mins || mins <= 0) return "< 1 min";
  if (mins < 60) {
    return `${Math.round(mins)} min`;
  }
  const hrs = Math.floor(mins / 60);
  const remainingMins = Math.round(mins % 60);
  return `${hrs} hr ${remainingMins > 0 ? remainingMins + " min" : ""}`;
};

// Check if user has moved more than a specific threshold (e.g. 50 meters)
export const hasMovedSignificantly = (prevLoc, newLoc, thresholdMeters = 50) => {
  if (!prevLoc || !newLoc) return true;
  const dist = calculateHaversineDistance(
    prevLoc.lat,
    prevLoc.lng,
    newLoc.lat,
    newLoc.lng
  );
  return dist >= thresholdMeters;
};

// Calculate shortest distance from a point [lat, lng] to a polyline segment
export const getMinDistanceToPolyline = (userLoc, polyline) => {
  if (!userLoc || !polyline || polyline.length < 2) return 0;
  let minDistance = Infinity;

  for (let i = 0; i < polyline.length - 1; i++) {
    const p1 = polyline[i];
    const p2 = polyline[i + 1];
    
    const distToSeg = distanceToSegmentMeters(
      userLoc.lat,
      userLoc.lng,
      p1[0],
      p1[1],
      p2[0],
      p2[1]
    );

    if (distToSeg < minDistance) {
      minDistance = distToSeg;
    }
  }

  return minDistance === Infinity ? 0 : Math.round(minDistance);
};

// Helper: Distance from point (px, py) to line segment (x1, y1) - (x2, y2)
function distanceToSegmentMeters(px, py, x1, y1, x2, y2) {
  const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1);
  if (l2 === 0) return calculateHaversineDistance(px, py, x1, y1);

  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
  t = Math.max(0, Math.min(1, t));

  const projLat = x1 + t * (x2 - x1);
  const projLng = y1 + t * (y2 - y1);

  return calculateHaversineDistance(px, py, projLat, projLng);
}

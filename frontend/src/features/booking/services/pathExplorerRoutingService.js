import { calculateDistanceKm } from '../data/indiaLocations';

/**
 * Path-Explorer Multi-Stop Routing Calculator
 * Supports Driving, Walking, and Cycling mode calculations.
 */

export function calculateRouteDetails(stops = [], travelMode = 'driving') {
  if (!stops || stops.length < 2) {
    return {
      stops: stops || [],
      travelMode,
      totalDistanceKm: 0,
      estimatedTimeMins: 0,
      polylineCoordinates: []
    };
  }

  let totalDistanceKm = 0;
  const polylineCoordinates = [];

  for (let i = 0; i < stops.length; i++) {
    const curr = stops[i];
    polylineCoordinates.push([curr.coordinates?.lng || curr.lng, curr.coordinates?.lat || curr.lat]);

    if (i < stops.length - 1) {
      const next = stops[i + 1];
      const dist = calculateDistanceKm(
        curr.coordinates?.lat || curr.lat,
        curr.coordinates?.lng || curr.lng,
        next.coordinates?.lat || next.lat,
        next.coordinates?.lng || next.lng
      ) || 0;
      totalDistanceKm += dist;
    }
  }

  totalDistanceKm = Math.round(totalDistanceKm * 10) / 10;

  // Speed estimates (km/h) based on mode
  let speedKmH = 40; // driving default in city
  if (travelMode === 'walking') speedKmH = 4.5;
  if (travelMode === 'cycling') speedKmH = 15;

  const estimatedTimeMins = Math.round((totalDistanceKm / speedKmH) * 60);

  return {
    stops,
    travelMode,
    totalDistanceKm,
    estimatedTimeMins,
    polylineCoordinates
  };
}

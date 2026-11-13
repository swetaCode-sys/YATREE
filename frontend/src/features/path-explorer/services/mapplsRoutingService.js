import { getMinDistanceToPolyline, calculateHaversineDistance, formatDistance } from "../utils/distanceUtils";

/**
 * Mappls & OSRM Routing Service
 * Multi-mode: Driving, Walking, Cycling
 * Features: Multi-route alternatives, turn-by-turn step parsing, step markers, route corridor filtering
 */

const OSRM_PROXIES = {
  driving: "https://router.project-osrm.org/route/v1/driving",
  walking: "https://router.project-osrm.org/route/v1/foot",
  cycling: "https://router.project-osrm.org/route/v1/bike",
};

const parseStepInstruction = (step, index, totalSteps) => {
  const maneuver = step.maneuver || {};
  const type = maneuver.type || "continue";
  const modifier = maneuver.modifier || "";
  const name = step.name ? `onto ${step.name}` : "";
  const distText = formatDistance(Math.round(step.distance));

  if (index === 0) {
    return {
      type: "start",
      icon: "🟢",
      instruction: `Head ${modifier || "forward"} ${name}`.trim(),
      distanceText: distText,
      distanceMeters: Math.round(step.distance),
    };
  }

  if (index === totalSteps - 1 || type === "arrive") {
    return {
      type: "arrive",
      icon: "🔴",
      instruction: `Arrive at destination ${name}`.trim(),
      distanceText: distText,
      distanceMeters: Math.round(step.distance),
    };
  }

  let text = "Continue straight";
  let icon = "↑";

  if (type.includes("turn")) {
    if (modifier.includes("left")) {
      icon = "↰";
      text = `Turn left ${name}`;
    } else if (modifier.includes("right")) {
      icon = "↱";
      text = `Turn right ${name}`;
    } else if (modifier.includes("slight left")) {
      icon = "↖";
      text = `Slight left ${name}`;
    } else if (modifier.includes("slight right")) {
      icon = "↗";
      text = `Slight right ${name}`;
    } else if (modifier.includes("uturn")) {
      icon = "↶";
      text = `Make a U-turn ${name}`;
    }
  } else if (type === "roundabout" || type === "rotary") {
    icon = "🔄";
    text = `Take roundabout exit ${name}`;
  } else if (type === "merge") {
    icon = "⑂";
    text = `Merge ${name}`;
  } else if (type === "fork") {
    icon = "Y";
    text = `Keep ${modifier || "left"} at the fork ${name}`;
  }

  return {
    type,
    modifier,
    icon,
    instruction: text.trim(),
    distanceText: distText,
    distanceMeters: Math.round(step.distance),
  };
};

const generateStepDistanceMarkers = (polyline, totalDistanceMeters) => {
  if (!polyline || polyline.length < 5 || totalDistanceMeters < 800) return [];
  const markers = [];
  const count = totalDistanceMeters > 5000 ? 4 : 2;
  const stepInterval = Math.floor(polyline.length / (count + 1));

  for (let i = 1; i <= count; i++) {
    const idx = i * stepInterval;
    const coord = polyline[idx];
    if (coord) {
      const approxDistMeters = Math.round((totalDistanceMeters * i) / (count + 1));
      markers.push({
        lat: coord[0],
        lng: coord[1],
        label: formatDistance(approxDistMeters),
      });
    }
  }
  return markers;
};

export const fetchRoadRoute = async (startLat, startLng, endLat, endLng, mode = "driving", signal) => {
  const endpoint = OSRM_PROXIES[mode] || OSRM_PROXIES.driving;
  const url = `${endpoint}/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson&steps=true&alternatives=true`;

  try {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error("No road route available");
    const data = await res.json();

    if (!data || !data.routes || data.routes.length === 0) {
      throw new Error("No road route available");
    }

    const parsedRoutes = data.routes.map((route, rIdx) => {
      const roadDistanceMeters = Math.round(route.distance);
      const durationMins = Math.round(route.duration / 60);
      const polyline = route.geometry.coordinates.map((coord) => [coord[1], coord[0]]);

      const rawSteps = (route.legs && route.legs[0] && route.legs[0].steps) || [];
      const steps = rawSteps.map((s, idx) => parseStepInstruction(s, idx, rawSteps.length));
      const stepMarkers = generateStepDistanceMarkers(polyline, roadDistanceMeters);

      return {
        id: `route_${rIdx}`,
        name: rIdx === 0 ? "Recommended Route" : `Alternative Route ${rIdx}`,
        isRecommended: rIdx === 0,
        roadDistanceMeters,
        durationMins,
        polyline,
        steps,
        stepMarkers,
        mode,
      };
    });

    return {
      primaryRoute: parsedRoutes[0],
      alternativeRoutes: parsedRoutes,
    };
  } catch (error) {
    if (error.name === "AbortError") return null;

    const straightDistMeters = calculateHaversineDistance(startLat, startLng, endLat, endLng);
    const multiplier = mode === "walking" ? 12 : mode === "cycling" ? 4 : 2.5;
    const estDuration = Math.round((straightDistMeters / 1000) * multiplier);

    const fallbackPolyline = [
      [startLat, startLng],
      [endLat, endLng],
    ];

    const fallbackRoute = {
      id: "route_fallback",
      name: "Direct Route",
      isRecommended: true,
      roadDistanceMeters: straightDistMeters,
      durationMins: estDuration,
      polyline: fallbackPolyline,
      steps: [
        { type: "start", icon: "🟢", instruction: "Start navigation", distanceText: "0 m" },
        { type: "arrive", icon: "🔴", instruction: "Arrive at destination", distanceText: formatDistance(straightDistMeters) },
      ],
      stepMarkers: generateStepDistanceMarkers(fallbackPolyline, straightDistMeters),
      mode,
    };

    return {
      primaryRoute: fallbackRoute,
      alternativeRoutes: [fallbackRoute],
    };
  }
};

export const filterPlacesAlongRoute = (places, polyline, maxCorridorMeters = 500) => {
  if (!places || !polyline || polyline.length < 2) return [];
  return places.filter((place) => {
    if (!place.lat || !place.lng) return false;
    const minDist = getMinDistanceToPolyline({ lat: place.lat, lng: place.lng }, polyline);
    return minDist <= maxCorridorMeters;
  });
};

export const checkRouteDeviation = (userLoc, polyline, thresholdMeters = 75) => {
  if (!userLoc || !polyline || polyline.length < 2) return false;
  const minDistance = getMinDistanceToPolyline(userLoc, polyline);
  return minDistance > thresholdMeters;
};

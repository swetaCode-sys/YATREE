import { useState, useEffect, useRef, useCallback } from "react";
import { calculateHaversineDistance } from "../utils/distanceUtils";

/**
 * Robust Custom Hook for Device GPS Geolocation
 * Handles: getCurrentPosition (one-shot), watchPosition (continuous), single watcher enforcement, speed, accuracy, and error feedback.
 */
export const useLiveLocation = () => {
  const [location, setLocation] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [speed, setSpeed] = useState(null);
  const [heading, setHeading] = useState(null);
  const [timestamp, setTimestamp] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState(null);

  const watchIdRef = useRef(null);
  const lastValidLocationRef = useRef(null);

  // Helper: Process valid GPS position update
  const processPosition = useCallback((position) => {
    const { latitude, longitude, accuracy: rawAccuracy, speed: rawSpeed, heading: rawHeading } = position.coords;
    const now = position.timestamp || Date.now();
    const newLoc = { lat: latitude, lng: longitude };

    // Unrealistic Jump Filter (>500m in <3 seconds when already tracked)
    if (lastValidLocationRef.current) {
      const prevLoc = lastValidLocationRef.current.location;
      const prevTime = lastValidLocationRef.current.timestamp;
      const dist = calculateHaversineDistance(prevLoc.lat, prevLoc.lng, newLoc.lat, newLoc.lng);
      const timeDiffSec = (now - prevTime) / 1000;

      if (timeDiffSec > 0 && timeDiffSec < 3 && dist > 500) {
        console.warn(`GPS outlier jump of ${dist}m detected, skipping point.`);
        return;
      }
    }

    const speedKmH = rawSpeed !== null && rawSpeed >= 0 ? Math.round(rawSpeed * 3.6) : null;
    const accMeters = Math.round(rawAccuracy || 0);

    lastValidLocationRef.current = { location: newLoc, timestamp: now };
    setLocation(newLoc);
    setAccuracy(accMeters);
    setSpeed(speedKmH);
    setHeading(rawHeading);
    setTimestamp(now);
    setError(null);
    setIsLocating(false);
  }, []);

  // Helper: Handle Geolocation Errors
  const handleError = useCallback((err) => {
    setIsLocating(false);
    switch (err.code) {
      case err.PERMISSION_DENIED:
        setError("Location permission denied. Please allow location access in your browser settings.");
        break;
      case err.POSITION_UNAVAILABLE:
        setError("GPS signal unavailable. Please check location services on your device.");
        break;
      case err.TIMEOUT:
        setError("Location request timed out. Please click retry.");
        break;
      default:
        setError("An error occurred while retrieving location.");
        break;
    }
  }, []);

  // Check if Browser Geolocation is available & context is secure
  const checkAvailability = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return false;
    }
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
      setError("Browser geolocation requires HTTPS or localhost.");
      return false;
    }
    return true;
  }, []);

  // 1. One-Shot Immediate Location Request (getCurrentPosition)
  const requestSingleLocation = useCallback((onSuccessCallback) => {
    if (!checkAvailability()) return;

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        processPosition(pos);
        if (onSuccessCallback) {
          onSuccessCallback({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        }
      },
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  }, [checkAvailability, processPosition, handleError]);

  // 2. Stop Continuous GPS Tracking
  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setIsLocating(false);
  }, []);

  // 3. Start Continuous GPS Tracking (watchPosition) - Single Instance Guard
  const startTracking = useCallback((onInitialFixCallback) => {
    if (!checkAvailability()) return;

    if (watchIdRef.current !== null) {
      setIsTracking(true);
      return;
    }

    setError(null);
    setIsTracking(true);
    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        processPosition(pos);
        if (onInitialFixCallback) {
          onInitialFixCallback({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        }
      },
      () => {},
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );

    watchIdRef.current = navigator.geolocation.watchPosition(
      processPosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 5000,
      }
    );
  }, [checkAvailability, processPosition, handleError]);

  // Tab Visibility Protection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      } else if (!document.hidden && isTracking && watchIdRef.current === null) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          processPosition,
          handleError,
          { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isTracking, processPosition, handleError]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  return {
    location,
    accuracy,
    speed,
    heading,
    timestamp,
    isTracking,
    isLocating,
    error,
    requestSingleLocation,
    startTracking,
    stopTracking,
  };
};

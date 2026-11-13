import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchLiveWeather } from '../services/openMeteoWeatherService';
import { calculateRouteDetails } from '../services/pathExplorerRoutingService';

const LocationContext = createContext();

export function LocationProvider({ children }) {
  // GPS Location State
  const [userLocation, setUserLocation] = useState(null); // { lat, lng, accuracy }
  const [isNearMeActive, setIsNearMeActive] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  // Active Contexts
  const [selectedCity, setSelectedCity] = useState('All');
  const [nearMeCategory, setNearMeCategory] = useState('all');
  const [weatherData, setWeatherData] = useState(null);

  // Selected Place & Details Modal
  const [selectedPlaceForCard, setSelectedPlaceForCard] = useState(null);

  // Path-Explorer State
  const [pathExplorerStops, setPathExplorerStops] = useState([]);
  const [travelMode, setTravelMode] = useState('driving');
  const [routeDetails, setRouteDetails] = useState(null);

  // Update Weather on Location/City Change
  useEffect(() => {
    async function updateWeather() {
      const lat = userLocation?.lat || (selectedCity === 'Jaipur' ? 26.9124 : 28.6139);
      const lng = userLocation?.lng || (selectedCity === 'Jaipur' ? 75.7873 : 77.2090);
      const w = await fetchLiveWeather(lat, lng);
      setWeatherData(w);
    }
    updateWeather();
  }, [userLocation, selectedCity]);

  // Recalculate Route whenever stops or travel mode changes
  useEffect(() => {
    if (pathExplorerStops.length >= 2) {
      const r = calculateRouteDetails(pathExplorerStops, travelMode);
      setRouteDetails(r);
    } else {
      setRouteDetails(null);
    }
  }, [pathExplorerStops, travelMode]);

  // Handle GPS Request
  const requestGPSLocation = () => {
    setShowPermissionModal(true);
  };

  const confirmGPSPermission = () => {
    setShowPermissionModal(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy
          };
          setUserLocation(coords);
          setIsNearMeActive(true);
          setPermissionDenied(false);
          setSelectedCity('Near Me');
        },
        (err) => {
          console.warn('Geolocation permission denied or error:', err);
          setPermissionDenied(true);
          setIsNearMeActive(false);
        },
        { enableHighAccuracy: true }
      );
    }
  };

  // Add Stop to Path-Explorer
  const addPathStop = (place) => {
    setPathExplorerStops((prev) => {
      if (prev.some((p) => p.id === place.id)) return prev;
      return [...prev, place];
    });
  };

  const removePathStop = (placeId) => {
    setPathExplorerStops((prev) => prev.filter((p) => p.id !== placeId));
  };

  const clearPathRoute = () => {
    setPathExplorerStops([]);
    setRouteDetails(null);
  };

  return (
    <LocationContext.Provider
      value={{
        userLocation,
        isNearMeActive,
        permissionDenied,
        showPermissionModal,
        setShowPermissionModal,
        requestGPSLocation,
        confirmGPSPermission,
        selectedCity,
        setSelectedCity,
        nearMeCategory,
        setNearMeCategory,
        weatherData,
        selectedPlaceForCard,
        setSelectedPlaceForCard,
        pathExplorerStops,
        travelMode,
        setTravelMode,
        routeDetails,
        addPathStop,
        removePathStop,
        clearPathRoute
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  return useContext(LocationContext);
}

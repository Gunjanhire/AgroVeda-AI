import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from './AuthContext';
import { useLocationContext } from './LocationContext';
import {
  fetchOpenMeteoWeather,
  generateAgriculturalInsights,
  geocodeFarmLocation,
  searchLocations,
} from '../services/weatherService';
import {
  AgriculturalInsight,
  GeoLocationResult,
  ResolvedFarmLocation,
  WeatherData,
} from '../types/weather';

interface WeatherContextType {
  weather: WeatherData | null;
  insights: AgriculturalInsight[];
  loadingWeather: boolean;
  weatherError: string | null;
  locationUnavailable: boolean;
  locationLookupFailed: boolean;
  savedLocationLabel: string | null;
  isUsingManualLocation: boolean;
  refreshWeather: () => Promise<void>;
  selectManualLocation: (geo: GeoLocationResult) => Promise<void>;
  resetToSavedFarmLocation: () => Promise<void>;
  searchLocationCandidates: (query: string) => Promise<GeoLocationResult[]>;
}

const WeatherContext = createContext<WeatherContextType | undefined>(undefined);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { farmDetails, loadingFarmDetails, initialDataLoaded } = useAuth();
  const { activeLocation } = useLocationContext();

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [insights, setInsights] = useState<AgriculturalInsight[]>([]);
  const [loadingWeather, setLoadingWeather] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [locationUnavailable, setLocationUnavailable] = useState<boolean>(false);
  const [locationLookupFailed, setLocationLookupFailed] = useState<boolean>(false);
  const [manualLocation, setManualLocation] = useState<ResolvedFarmLocation | null>(null);

  const lastFetchedFarmKeyRef = useRef<string | null>(null);
  const requestIdRef = useRef<number>(0);

  const savedLocationLabel =
    activeLocation?.displayName ||
    (farmDetails && (farmDetails.village || farmDetails.district || farmDetails.state)
      ? [farmDetails.village, farmDetails.district, farmDetails.state].filter(Boolean).join(', ')
      : null);

  const hasSavedFarmLocation = Boolean(
    activeLocation ||
      (farmDetails &&
        (farmDetails.state?.trim() ||
          farmDetails.district?.trim() ||
          farmDetails.village?.trim()))
  );

  const loadWeatherForLocation = useCallback(async (resolvedLoc: ResolvedFarmLocation) => {
    const reqId = ++requestIdRef.current;
    setLoadingWeather(true);
    setWeatherError(null);
    setLocationUnavailable(false);
    setLocationLookupFailed(false);

    try {
      const data = await fetchOpenMeteoWeather(resolvedLoc);
      if (reqId !== requestIdRef.current) return;
      setWeather(data);
      setInsights(generateAgriculturalInsights(data));
    } catch (err: any) {
      if (reqId !== requestIdRef.current) return;
      setWeatherError(err?.message || 'Unable to load weather forecast right now. Please try again.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingWeather(false);
      }
    }
  }, []);

  const loadFromSavedFarm = useCallback(async () => {
    if (!hasSavedFarmLocation) {
      setLocationUnavailable(true);
      setLocationLookupFailed(false);
      setWeatherError(null);
      setWeather(null);
      setInsights([]);
      setLoadingWeather(false);
      return;
    }

    if (
      activeLocation &&
      typeof activeLocation.latitude === 'number' &&
      typeof activeLocation.longitude === 'number'
    ) {
      await loadWeatherForLocation({
        displayName: activeLocation.displayName,
        shortName: activeLocation.shortName,
        latitude: activeLocation.latitude,
        longitude: activeLocation.longitude,
        source: activeLocation.source === 'farm_details' ? 'farm_details' : 'manual',
        matchedQuery:
          activeLocation.village ||
          activeLocation.district ||
          activeLocation.state,
      });
      return;
    }

    if (!farmDetails) {
      setLocationUnavailable(true);
      setLoadingWeather(false);
      return;
    }

    const reqId = ++requestIdRef.current;
    setLoadingWeather(true);
    setWeatherError(null);
    setLocationUnavailable(false);
    setLocationLookupFailed(false);

    try {
      const resolved = await geocodeFarmLocation({
        state: farmDetails.state,
        district: farmDetails.district,
        village: farmDetails.village,
      });
      if (reqId !== requestIdRef.current) return;

      const data = await fetchOpenMeteoWeather(resolved);
      if (reqId !== requestIdRef.current) return;

      setWeather(data);
      setInsights(generateAgriculturalInsights(data));
    } catch (err: any) {
      if (reqId !== requestIdRef.current) return;
      const msg = err?.message || 'Unable to fetch weather for your saved farm location.';
      if (msg.toLowerCase().includes('resolve coordinates') || msg.toLowerCase().includes('geocoding')) {
        setLocationLookupFailed(true);
      }
      setWeatherError(msg);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoadingWeather(false);
      }
    }
  }, [activeLocation, farmDetails, hasSavedFarmLocation, loadWeatherForLocation]);

  // Automatically fetch weather when saved farm details or picked coordinates change
  useEffect(() => {
    if (!initialDataLoaded || loadingFarmDetails) {
      return;
    }

    const coordPart = activeLocation
      ? `${activeLocation.latitude.toFixed(4)},${activeLocation.longitude.toFixed(4)}`
      : 'NO_COORDS';
    const farmPart = farmDetails
      ? `${farmDetails.state}|${farmDetails.district}|${farmDetails.village}`
      : 'NO_FARM';
    const farmKey = `${farmPart}::${coordPart}`;

    if (manualLocation && lastFetchedFarmKeyRef.current === farmKey) {
      return;
    }

    if (manualLocation && lastFetchedFarmKeyRef.current !== farmKey) {
      setManualLocation(null);
    }

    lastFetchedFarmKeyRef.current = farmKey;
    loadFromSavedFarm();
  }, [
    initialDataLoaded,
    loadingFarmDetails,
    farmDetails,
    activeLocation,
    manualLocation,
    loadFromSavedFarm,
  ]);

  const refreshWeather = useCallback(async () => {
    if (manualLocation) {
      await loadWeatherForLocation(manualLocation);
    } else if (weather?.location && weather.location.source === 'farm_details') {
      await loadWeatherForLocation(weather.location);
    } else {
      await loadFromSavedFarm();
    }
  }, [manualLocation, weather, loadWeatherForLocation, loadFromSavedFarm]);

  const selectManualLocation = useCallback(
    async (geo: GeoLocationResult) => {
      const parts = [geo.name, geo.admin2, geo.admin1, geo.country].filter(Boolean);
      const shortParts = [geo.name, geo.admin1 || geo.country].filter(Boolean);
      const resolved: ResolvedFarmLocation = {
        displayName: parts.join(', '),
        shortName: shortParts.join(', '),
        latitude: geo.latitude,
        longitude: geo.longitude,
        source: 'manual',
        matchedQuery: geo.name,
        elevation: geo.elevation,
      };
      setManualLocation(resolved);
      await loadWeatherForLocation(resolved);
    },
    [loadWeatherForLocation]
  );

  const resetToSavedFarmLocation = useCallback(async () => {
    setManualLocation(null);
    await loadFromSavedFarm();
  }, [loadFromSavedFarm]);

  const searchLocationCandidates = useCallback(async (query: string) => {
    return await searchLocations(query);
  }, []);

  return (
    <WeatherContext.Provider
      value={{
        weather,
        insights,
        loadingWeather,
        weatherError,
        locationUnavailable,
        locationLookupFailed,
        savedLocationLabel,
        isUsingManualLocation: Boolean(manualLocation),
        refreshWeather,
        selectManualLocation,
        resetToSavedFarmLocation,
        searchLocationCandidates,
      }}
    >
      {children}
    </WeatherContext.Provider>
  );
};

export const useWeather = (): WeatherContextType => {
  const ctx = useContext(WeatherContext);
  if (!ctx) {
    throw new Error('useWeather must be used within a WeatherProvider');
  }
  return ctx;
};

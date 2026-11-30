import { INDIAN_STATES } from '../types/farm';

export type PickedLocationSource = 'map' | 'gps' | 'search' | 'farm_details';

export interface PickedLocation {
  latitude: number;
  longitude: number;
  state: string;
  district: string;
  village: string;
  displayName: string;
  shortName: string;
  source: PickedLocationSource;
  accuracyMeters?: number;
  updatedAt: string;
}

const GUEST_LOCATION_KEY = 'agroveda_location_guest';
const userLocationKey = (userId: string) => `agroveda_location_${userId}`;

/**
 * Matches raw geocoded state names to AgroVeda's canonical state names when available,
 * otherwise returns the cleaned state string (e.g., Delhi, Goa, Jammu and Kashmir).
 */
export function normalizeIndianState(rawState?: string): string {
  if (!rawState) return '';
  const cleaned = rawState.trim();
  if (!cleaned) return '';

  const lower = cleaned.toLowerCase();
  const aliasMap: Record<string, string> = {
    'nct of delhi': 'Delhi',
    'national capital territory of delhi': 'Delhi',
    'orissa': 'Odisha',
    'uttaranchal': 'Uttarakhand',
    'pondicherry': 'Puducherry',
    'jammu & kashmir': 'Jammu and Kashmir',
  };

  const mapped = aliasMap[lower] || cleaned;
  const canonicalMatch = INDIAN_STATES.find(
    (st) => st.toLowerCase() === mapped.toLowerCase()
  );
  return canonicalMatch || mapped;
}

function cleanDistrictName(raw?: string): string {
  if (!raw) return '';
  return raw
    .replace(/\s+(district|division|tehsil|taluka|taluk|subdivision)$/i, '')
    .trim();
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function buildLocationLabels(parts: {
  village?: string;
  district?: string;
  state?: string;
  latitude?: number;
  longitude?: number;
}): { displayName: string; shortName: string } {
  const village = parts.village?.trim() || '';
  const district = parts.district?.trim() || '';
  const state = parts.state?.trim() || '';

  const fullParts = [village, district, state].filter(
    (p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx
  );
  const shortParts = [district || village, state].filter(
    (p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx
  );

  const coordFallback =
    parts.latitude !== undefined && parts.longitude !== undefined
      ? formatCoordinates(parts.latitude, parts.longitude)
      : 'Selected Location';

  return {
    displayName: fullParts.join(', ') || coordFallback,
    shortName: shortParts.join(', ') || fullParts[0] || coordFallback,
  };
}

/**
 * Reverse geocodes latitude & longitude into structured Indian agricultural address fields
 * using OpenStreetMap Nominatim (zero API key required). Falls back gracefully to coordinates
 * if the reverse geocoder is unreachable or rate-limited.
 */
export async function reverseGeocodeCoords(
  latitude: number,
  longitude: number,
  source: PickedLocationSource = 'map',
  accuracyMeters?: number
): Promise<PickedLocation> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude.toString()
    )}&lon=${encodeURIComponent(longitude.toString())}&addressdetails=1&accept-language=en`;

    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      throw new Error(`Reverse geocoding status ${res.status}`);
    }

    const data = await res.json();
    const addr = data?.address || {};

    const state = normalizeIndianState(addr.state || addr.region || '');
    const district = cleanDistrictName(
      addr.state_district || addr.county || addr.city || addr.town || ''
    );
    const village = (
      addr.village ||
      addr.hamlet ||
      addr.town ||
      addr.suburb ||
      addr.neighbourhood ||
      addr.city_district ||
      addr.locality ||
      addr.city ||
      addr.county ||
      ''
    ).trim();

    const labels = buildLocationLabels({
      village,
      district,
      state,
      latitude,
      longitude,
    });

    return {
      latitude,
      longitude,
      state,
      district,
      village,
      displayName: labels.displayName,
      shortName: labels.shortName,
      source,
      accuracyMeters,
      updatedAt: new Date().toISOString(),
    };
  } catch {
    const coordStr = formatCoordinates(latitude, longitude);
    return {
      latitude,
      longitude,
      state: '',
      district: '',
      village: '',
      displayName: coordStr,
      shortName: coordStr,
      source,
      accuracyMeters,
      updatedAt: new Date().toISOString(),
    };
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Acquires the user's live GPS coordinates from the browser Geolocation API.
 */
export function getBrowserLiveLocation(): Promise<{
  latitude: number;
  longitude: number;
  accuracyMeters: number;
}> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      reject(new Error('Live GPS location is not supported by your browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: Math.round(position.coords.accuracy || 0),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(
            new Error(
              'Location permission was denied. Please allow location access in your browser or pick on the map.'
            )
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          reject(
            new Error(
              'Unable to determine your GPS position right now. Try selecting your location on the map.'
            )
          );
        } else if (err.code === err.TIMEOUT) {
          reject(
            new Error(
              'GPS location request timed out. Please try again or pick your farm on the map.'
            )
          );
        } else {
          reject(new Error('Unable to access your live location right now.'));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  });
}

export function loadSavedLocation(userId?: string | null): PickedLocation | null {
  try {
    const raw = localStorage.getItem(userId ? userLocationKey(userId) : GUEST_LOCATION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number'
    ) {
      return parsed as PickedLocation;
    }
    return null;
  } catch {
    return null;
  }
}

export function persistSavedLocation(
  location: PickedLocation,
  userId?: string | null
): void {
  try {
    const serialized = JSON.stringify(location);
    localStorage.setItem(GUEST_LOCATION_KEY, serialized);
    if (userId) {
      localStorage.setItem(userLocationKey(userId), serialized);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function clearSavedLocation(userId?: string | null): void {
  try {
    localStorage.removeItem(userId ? userLocationKey(userId) : GUEST_LOCATION_KEY);
  } catch {
    // ignore
  }
}

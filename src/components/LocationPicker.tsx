import React, { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  LocateFixed,
  MapPin,
  Search,
  Loader2,
  AlertCircle,
  Navigation,
  X,
} from 'lucide-react';
import {
  PickedLocation,
  PickedLocationSource,
  buildLocationLabels,
  formatCoordinates,
  getBrowserLiveLocation,
  normalizeIndianState,
  reverseGeocodeCoords,
} from '../services/locationService';
import { searchLocations } from '../services/weatherService';
import { GeoLocationResult } from '../types/weather';

const DEFAULT_INDIA_CENTER: [number, number] = [22.9734, 78.6569];
const DEFAULT_INDIA_ZOOM = 5;

function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'bg-transparent border-0',
    iconSize: [36, 44],
    iconAnchor: [18, 42],
    html: `
      <div style="width:36px;height:44px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 4px 8px rgba(13,32,24,0.42));cursor:grab;">
        <svg width="34" height="42" viewBox="0 0 34 42" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 1C8.71573 1 2 7.71573 2 16C2 26.8 17 40.5 17 40.5C17 40.5 32 26.8 32 16C32 7.71573 25.2843 1 17 1Z" fill="#E8412C" stroke="#FFFFFF" stroke-width="2.5"/>
          <circle cx="17" cy="15.5" r="5.5" fill="#FFFFFF"/>
          <circle cx="17" cy="15.5" r="2.8" fill="#153226"/>
        </svg>
      </div>
    `,
  });
}

export interface LocationPickerValue {
  latitude?: number;
  longitude?: number;
  state?: string;
  district?: string;
  village?: string;
  displayName?: string;
  shortName?: string;
  source?: PickedLocationSource;
  accuracyMeters?: number;
}

interface LocationPickerProps {
  value: LocationPickerValue | null;
  onChange: (location: PickedLocation) => void;
  compact?: boolean;
  heightClass?: string;
  initialSearchHint?: string;
  testIdPrefix?: string;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  value,
  onChange,
  compact = false,
  heightClass,
  initialSearchHint,
  testIdPrefix = 'location-picker',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const reverseReqIdRef = useRef(0);
  const lastProgrammaticCoordRef = useRef<string | null>(null);
  const initialHintResolvedRef = useRef(false);

  const [locatingGps, setLocatingGps] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoLocationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const hasValidCoords =
    typeof value?.latitude === 'number' &&
    typeof value?.longitude === 'number' &&
    !Number.isNaN(value.latitude) &&
    !Number.isNaN(value.longitude);

  const placeOrMoveMarker = useCallback(
    (lat: number, lng: number, zoomLevel?: number) => {
      const map = mapRef.current;
      if (!map) return;

      lastProgrammaticCoordRef.current = `${lat.toFixed(6)},${lng.toFixed(6)}`;

      if (!markerRef.current) {
        const marker = L.marker([lat, lng], {
          draggable: true,
          icon: createPinIcon(),
        }).addTo(map);

        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          void handleCoordinateSelection(pos.lat, pos.lng, 'map');
        });

        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng([lat, lng]);
      }

      if (zoomLevel !== undefined) {
        map.flyTo([lat, lng], zoomLevel, { duration: 0.65 });
      } else {
        map.panTo([lat, lng]);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleCoordinateSelection = useCallback(
    async (
      lat: number,
      lng: number,
      source: PickedLocationSource,
      accuracyMeters?: number,
      zoomLevel?: number
    ) => {
      const reqId = ++reverseReqIdRef.current;
      setGpsError(null);
      placeOrMoveMarker(lat, lng, zoomLevel);

      // Emit immediate coordinate placeholder while address resolves
      const immediateCoord = formatCoordinates(lat, lng);
      onChangeRef.current({
        latitude: lat,
        longitude: lng,
        state: value?.state || '',
        district: value?.district || '',
        village: value?.village || '',
        displayName: immediateCoord,
        shortName: immediateCoord,
        source,
        accuracyMeters,
        updatedAt: new Date().toISOString(),
      });

      setResolvingAddress(true);
      try {
        const resolved = await reverseGeocodeCoords(
          lat,
          lng,
          source,
          accuracyMeters
        );
        if (reqId !== reverseReqIdRef.current) return;
        onChangeRef.current(resolved);
      } finally {
        if (reqId === reverseReqIdRef.current) {
          setResolvingAddress(false);
        }
      }
    },
    [placeOrMoveMarker, value?.district, value?.state, value?.village]
  );

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    const startLat = hasValidCoords ? value!.latitude! : DEFAULT_INDIA_CENTER[0];
    const startLng = hasValidCoords ? value!.longitude! : DEFAULT_INDIA_CENTER[1];
    const startZoom = hasValidCoords ? 13 : DEFAULT_INDIA_ZOOM;

    const map = L.map(container, {
      center: [startLat, startLng],
      zoom: startZoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      void handleCoordinateSelection(e.latlng.lat, e.latlng.lng, 'map');
    });

    mapRef.current = map;

    if (hasValidCoords) {
      lastProgrammaticCoordRef.current = `${startLat.toFixed(6)},${startLng.toFixed(6)}`;
      const marker = L.marker([startLat, startLng], {
        draggable: true,
        icon: createPinIcon(),
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        void handleCoordinateSelection(pos.lat, pos.lng, 'map');
      });
      markerRef.current = marker;
    }

    // Ensure proper map layout when mounted inside animated modals or tabs
    const t1 = window.setTimeout(() => map.invalidateSize(), 100);
    const t2 = window.setTimeout(() => map.invalidateSize(), 350);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(container);
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (resizeObserver) resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external coordinate updates onto the map
  useEffect(() => {
    if (!mapRef.current || !hasValidCoords) return;
    const coordKey = `${value!.latitude!.toFixed(6)},${value!.longitude!.toFixed(6)}`;
    if (lastProgrammaticCoordRef.current === coordKey) return;
    placeOrMoveMarker(value!.latitude!, value!.longitude!, 13);
  }, [hasValidCoords, value, placeOrMoveMarker]);

  // If no coordinates exist yet, silently center map on the initialSearchHint (e.g. "Ludhiana")
  useEffect(() => {
    if (hasValidCoords || initialHintResolvedRef.current) return;
    const hint = initialSearchHint?.trim();
    if (!hint || hint.length < 2) return;

    initialHintResolvedRef.current = true;
    searchLocations(hint)
      .then((results) => {
        const first =
          results.find((r) => (r.country_code || '').toUpperCase() === 'IN') ||
          results[0];
        if (first && mapRef.current && !markerRef.current) {
          mapRef.current.setView([first.latitude, first.longitude], 11);
        }
      })
      .catch(() => {
        // Ignore silent centering error
      });
  }, [hasValidCoords, initialSearchHint]);

  // Debounced place search
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchLocations(trimmed);
        setSearchResults(res.slice(0, 6));
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const handleUseLiveLocation = async () => {
    setGpsError(null);
    setLocatingGps(true);
    try {
      const gps = await getBrowserLiveLocation();
      await handleCoordinateSelection(
        gps.latitude,
        gps.longitude,
        'gps',
        gps.accuracyMeters,
        15
      );
    } catch (err: any) {
      setGpsError(
        err?.message || 'Unable to detect your live location. Try picking a point on the map.'
      );
    } finally {
      setLocatingGps(false);
    }
  };

  const handleSelectSearchCandidate = (candidate: GeoLocationResult) => {
    setSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
    setGpsError(null);

    const state = normalizeIndianState(candidate.admin1 || '');
    const district = (candidate.admin2 || candidate.name || '').trim();
    const village = (candidate.name || '').trim();
    const labels = buildLocationLabels({
      village,
      district,
      state,
      latitude: candidate.latitude,
      longitude: candidate.longitude,
    });

    placeOrMoveMarker(candidate.latitude, candidate.longitude, 13);
    onChangeRef.current({
      latitude: candidate.latitude,
      longitude: candidate.longitude,
      state,
      district,
      village,
      displayName: labels.displayName,
      shortName: labels.shortName,
      source: 'search',
      updatedAt: new Date().toISOString(),
    });
  };

  const mapBoxHeight =
    heightClass || (compact ? 'h-52 sm:h-60' : 'h-64 sm:h-72');

  const resolvedLabel =
    value?.displayName ||
    (hasValidCoords
      ? formatCoordinates(value!.latitude!, value!.longitude!)
      : null);

  return (
    <div className="space-y-3">
      {/* Top Toolbar: Search Place + Use Live GPS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            data-testid={`${testIdPrefix}-search`}
            placeholder="Search village, town, or district..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 text-xs sm:text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/65 dark:placeholder-[#9CAF88]/60 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSearchResults([]);
              }}
              aria-label="Clear location search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5B6777] hover:text-[#153226] dark:text-[#9CAF88] dark:hover:text-[#F7F5EF] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchOpen && (searchResults.length > 0 || searching) && (
            <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 rounded-2xl shadow-xl py-1.5 z-[1000] max-h-52 overflow-y-auto">
              {searching ? (
                <div className="px-3.5 py-2.5 text-xs text-[#5B6777] dark:text-[#9CAF88] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Searching places...</span>
                </div>
              ) : (
                searchResults.map((item, idx) => (
                  <button
                    key={`${item.latitude}-${item.longitude}-${idx}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSearchCandidate(item);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#E8412C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] truncate">
                        {[item.admin2, item.admin1, item.country]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleUseLiveLocation}
          disabled={locatingGps}
          data-testid={`${testIdPrefix}-live-gps`}
          className="px-4 py-2.5 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer disabled:opacity-65 whitespace-nowrap shrink-0"
        >
          {locatingGps ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Detecting GPS...</span>
            </>
          ) : (
            <>
              <LocateFixed className="w-4 h-4" aria-hidden="true" />
              <span>Use Live Location</span>
            </>
          )}
        </button>
      </div>

      {/* Inline GPS Error Banner */}
      {gpsError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/80 text-xs text-red-700 dark:text-red-200 flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
          <span>{gpsError}</span>
        </div>
      )}

      {/* Interactive Map Canvas */}
      <div className="relative rounded-2xl overflow-hidden border border-[#9CAF88]/40 bg-[#E6ECE5] dark:bg-[#0D2018]">
        <div
          ref={mapContainerRef}
          data-testid={`${testIdPrefix}-map`}
          className={`w-full ${mapBoxHeight} z-0`}
        />

        {/* Bottom Map Hint Overlay */}
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[400] max-w-[calc(100%-5rem)] px-2.5 py-1 rounded-lg bg-[#153226]/85 backdrop-blur-xs text-[11px] text-white/95 font-medium flex items-center gap-1.5 shadow-sm">
          <Navigation className="w-3 h-3 text-[#C5EF45] shrink-0" aria-hidden="true" />
          <span className="truncate">
            Tap anywhere on map or drag pin to set location
          </span>
        </div>
      </div>

      {/* Selected Coordinates & Resolved Place Summary */}
      <div className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <MapPin
            className="w-4 h-4 text-[#E8412C] shrink-0"
            aria-hidden="true"
          />
          {resolvingAddress ? (
            <span className="inline-flex items-center gap-1.5 text-[#5B6777] dark:text-[#9CAF88] font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Resolving village &amp; district...</span>
            </span>
          ) : resolvedLabel ? (
            <span className="font-bold text-[#153226] dark:text-[#F7F5EF] truncate">
              {resolvedLabel}
            </span>
          ) : (
            <span className="text-[#5B6777] dark:text-[#9CAF88]">
              No pin placed yet · Search, click map, or use live GPS
            </span>
          )}
        </div>

        {hasValidCoords && (
          <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#5B6777] dark:text-[#9CAF88] shrink-0">
            <span>
              {formatCoordinates(value!.latitude!, value!.longitude!)}
            </span>
            {value?.accuracyMeters ? (
              <>
                <span aria-hidden="true">·</span>
                <span>±{value.accuracyMeters}m</span>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

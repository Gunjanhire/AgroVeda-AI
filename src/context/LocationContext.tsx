import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import {
  PickedLocation,
  buildLocationLabels,
  clearSavedLocation,
  loadSavedLocation,
  persistSavedLocation,
} from '../services/locationService';

export interface OpenPickerOptions {
  onConfirm?: (loc: PickedLocation) => void;
  syncFarmDetails?: boolean;
  title?: string;
}

interface LocationContextType {
  savedLocation: PickedLocation | null;
  activeLocation: PickedLocation | null;
  navLocationLabel: string | null;
  isPickerOpen: boolean;
  pickerTitle?: string;
  openLocationPicker: (options?: OpenPickerOptions) => void;
  closeLocationPicker: () => void;
  confirmPickerLocation: (loc: PickedLocation) => Promise<void>;
  applyPickedLocation: (
    loc: PickedLocation,
    options?: { syncFarmDetails?: boolean }
  ) => Promise<void>;
  clearSavedCoordinates: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, farmDetails, updateFarmDetails } = useAuth();

  const [savedLocation, setSavedLocation] = useState<PickedLocation | null>(() =>
    loadSavedLocation(null)
  );
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [pickerTitle, setPickerTitle] = useState<string | undefined>(undefined);
  const pickerOptionsRef = useRef<OpenPickerOptions | undefined>(undefined);

  // Reload user-scoped location whenever authenticated user changes
  useEffect(() => {
    if (user?.id) {
      const userLoc = loadSavedLocation(user.id);
      if (userLoc) {
        setSavedLocation(userLoc);
        return;
      }
      // If user has no saved location yet and a guest location was just picked, keep it if no farmDetails conflict
      const guestLoc = loadSavedLocation(null);
      if (guestLoc && !farmDetails) {
        persistSavedLocation(guestLoc, user.id);
        setSavedLocation(guestLoc);
        return;
      }
      setSavedLocation(null);
    } else {
      setSavedLocation(loadSavedLocation(null));
    }
  }, [user?.id, farmDetails]);

  const applyPickedLocation = useCallback(
    async (loc: PickedLocation, options?: { syncFarmDetails?: boolean }) => {
      const normalizedLabels = buildLocationLabels({
        village: loc.village,
        district: loc.district,
        state: loc.state,
        latitude: loc.latitude,
        longitude: loc.longitude,
      });

      const finalLoc: PickedLocation = {
        ...loc,
        displayName: loc.displayName || normalizedLabels.displayName,
        shortName: loc.shortName || normalizedLabels.shortName,
        updatedAt: new Date().toISOString(),
      };

      setSavedLocation(finalLoc);
      persistSavedLocation(finalLoc, user?.id ?? null);

      const shouldSyncFarm = options?.syncFarmDetails ?? Boolean(user);
      if (
        shouldSyncFarm &&
        user &&
        (finalLoc.state || finalLoc.district || finalLoc.village)
      ) {
        await updateFarmDetails({
          state: finalLoc.state || farmDetails?.state || '',
          district: finalLoc.district || farmDetails?.district || '',
          village: finalLoc.village || farmDetails?.village || '',
        });
      }
    },
    [user, farmDetails, updateFarmDetails]
  );

  const openLocationPicker = useCallback((options?: OpenPickerOptions) => {
    pickerOptionsRef.current = options;
    setPickerTitle(options?.title);
    setIsPickerOpen(true);
  }, []);

  const closeLocationPicker = useCallback(() => {
    setIsPickerOpen(false);
    setPickerTitle(undefined);
    pickerOptionsRef.current = undefined;
  }, []);

  const confirmPickerLocation = useCallback(
    async (loc: PickedLocation) => {
      const opts = pickerOptionsRef.current;
      if (opts?.onConfirm) {
        opts.onConfirm(loc);
      }
      await applyPickedLocation(loc, {
        syncFarmDetails: opts?.syncFarmDetails ?? Boolean(user),
      });
      closeLocationPicker();
    },
    [applyPickedLocation, closeLocationPicker, user]
  );

  const clearSavedCoordinates = useCallback(() => {
    setSavedLocation(null);
    clearSavedLocation(user?.id ?? null);
  }, [user?.id]);

  // Unified location combining exact coordinates and saved farm_details
  const activeLocation = useMemo<PickedLocation | null>(() => {
    if (savedLocation) {
      if (!farmDetails) return savedLocation;
      const farmState = (farmDetails.state || '').trim().toLowerCase();
      const farmDistrict = (farmDetails.district || '').trim().toLowerCase();
      const savedState = (savedLocation.state || '').trim().toLowerCase();
      const savedDistrict = (savedLocation.district || '').trim().toLowerCase();

      const matchesFarm =
        (!farmState || !savedState || farmState === savedState) &&
        (!farmDistrict || !savedDistrict || farmDistrict === savedDistrict);

      if (matchesFarm) {
        return savedLocation;
      }
    }
    return null;
  }, [savedLocation, farmDetails]);

  const navLocationLabel = useMemo<string | null>(() => {
    if (activeLocation) {
      return activeLocation.shortName || activeLocation.displayName;
    }
    if (
      farmDetails &&
      (farmDetails.district?.trim() ||
        farmDetails.state?.trim() ||
        farmDetails.village?.trim())
    ) {
      const { shortName } = buildLocationLabels({
        village: farmDetails.village,
        district: farmDetails.district,
        state: farmDetails.state,
      });
      return shortName;
    }
    if (savedLocation) {
      return savedLocation.shortName || savedLocation.displayName;
    }
    return null;
  }, [activeLocation, farmDetails, savedLocation]);

  return (
    <LocationContext.Provider
      value={{
        savedLocation,
        activeLocation,
        navLocationLabel,
        isPickerOpen,
        pickerTitle,
        openLocationPicker,
        closeLocationPicker,
        confirmPickerLocation,
        applyPickedLocation,
        clearSavedCoordinates,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocationContext = (): LocationContextType => {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext must be used within a LocationProvider');
  }
  return ctx;
};

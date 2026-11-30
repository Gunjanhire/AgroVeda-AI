import React, { useEffect, useState } from 'react';
import { X, MapPin, CheckCircle2, Loader2 } from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { LocationPicker } from './LocationPicker';
import { PickedLocation, buildLocationLabels } from '../services/locationService';

export const LocationPickerModal: React.FC = () => {
  const { farmDetails } = useAuth();
  const {
    isPickerOpen,
    pickerTitle,
    closeLocationPicker,
    confirmPickerLocation,
    activeLocation,
    savedLocation,
  } = useLocationContext();

  const [draftLocation, setDraftLocation] = useState<PickedLocation | null>(null);
  const [villageInput, setVillageInput] = useState('');
  const [districtInput, setDistrictInput] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isPickerOpen) return;
    const initial = activeLocation || savedLocation;
    if (initial) {
      setDraftLocation(initial);
      setVillageInput(initial.village || '');
      setDistrictInput(initial.district || '');
      setStateInput(initial.state || '');
    } else if (farmDetails) {
      setDraftLocation(null);
      setVillageInput(farmDetails.village || '');
      setDistrictInput(farmDetails.district || '');
      setStateInput(farmDetails.state || '');
    } else {
      setDraftLocation(null);
      setVillageInput('');
      setDistrictInput('');
      setStateInput('');
    }
  }, [isPickerOpen, activeLocation, savedLocation, farmDetails]);

  if (!isPickerOpen) return null;

  const handlePickerChange = (picked: PickedLocation) => {
    setDraftLocation(picked);
    if (picked.village || picked.district || picked.state) {
      setVillageInput(picked.village);
      setDistrictInput(picked.district);
      setStateInput(picked.state);
    }
  };

  const canConfirm = Boolean(
    draftLocation ||
      villageInput.trim() ||
      districtInput.trim() ||
      stateInput.trim()
  );

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canConfirm) return;

    setSaving(true);
    try {
      const labels = buildLocationLabels({
        village: villageInput,
        district: districtInput,
        state: stateInput,
        latitude: draftLocation?.latitude,
        longitude: draftLocation?.longitude,
      });

      const finalLocation: PickedLocation = {
        latitude: draftLocation?.latitude ?? 22.9734,
        longitude: draftLocation?.longitude ?? 78.6569,
        village: villageInput.trim(),
        district: districtInput.trim(),
        state: stateInput.trim(),
        displayName: labels.displayName,
        shortName: labels.shortName,
        source: draftLocation?.source || 'map',
        accuracyMeters: draftLocation?.accuracyMeters,
        updatedAt: new Date().toISOString(),
      };

      await confirmPickerLocation(finalLocation);
    } finally {
      setSaving(false);
    }
  };

  const hintText =
    [farmDetails?.village, farmDetails?.district, farmDetails?.state]
      .filter(Boolean)
      .join(', ') || undefined;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-picker-modal-title"
    >
      <div className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#9CAF88]/35 flex flex-col my-auto relative">
        {/* Header */}
        <div className="bg-white dark:bg-[#142B20] px-6 py-4.5 border-b border-[#9CAF88]/20 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#315B3B]/10 dark:bg-[#C5EF45]/15 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="location-picker-modal-title"
                className="text-base sm:text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] truncate"
              >
                {pickerTitle || 'Choose Farm or Current Location'}
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] truncate">
                Select on interactive map, search village/district, or use live GPS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLocationPicker}
            aria-label="Close location picker"
            className="p-2 rounded-xl text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#9CAF88]/15 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form & Interactive Map Body */}
        <form
          onSubmit={handleConfirm}
          className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto"
        >
          <LocationPicker
            value={
              draftLocation ||
              (villageInput || districtInput || stateInput
                ? {
                    village: villageInput,
                    district: districtInput,
                    state: stateInput,
                  }
                : null)
            }
            onChange={handlePickerChange}
            initialSearchHint={hintText}
            testIdPrefix="modal-location"
          />

          {/* Auto-filled & Editable Address Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                Village / Town
              </label>
              <input
                type="text"
                value={villageInput}
                onChange={(e) => setVillageInput(e.target.value)}
                placeholder="e.g. Raikot"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                District
              </label>
              <input
                type="text"
                value={districtInput}
                onChange={(e) => setDistrictInput(e.target.value)}
                placeholder="e.g. Ludhiana"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                State
              </label>
              <input
                type="text"
                value={stateInput}
                onChange={(e) => setStateInput(e.target.value)}
                placeholder="e.g. Punjab"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-[#9CAF88]/20 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={closeLocationPicker}
              className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/35 text-xs font-bold text-[#2D3748] dark:text-[#D5E0D6] hover:bg-white dark:hover:bg-[#142B20] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canConfirm || saving}
              data-testid="confirm-location-button"
              className="px-5 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white text-xs font-bold shadow-xs inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-55"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Location</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

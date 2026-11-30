import React, { useState, useEffect } from 'react';
import {
  X,
  User,
  Mail,
  CheckCircle2,
  AlertCircle,
  Save,
  Calendar,
  KeyRound,
  Wheat,
  Copy,
  Check,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { LocationPicker } from '../LocationPicker';
import { PickedLocation, buildLocationLabels } from '../../services/locationService';

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({ isOpen, onClose }) => {
  const { user, profile, farmDetails, updateProfile, updateFarmDetails, loadingProfile } = useAuth();
  const { activeLocation, savedLocation, applyPickedLocation } = useLocationContext();

  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [stateInput, setStateInput] = useState('');
  const [districtInput, setDistrictInput] = useState('');
  const [villageInput, setVillageInput] = useState('');
  const [pickedLocation, setPickedLocation] = useState<PickedLocation | null>(null);
  const [locationTouched, setLocationTouched] = useState(false);

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ fullName?: string; mobile?: string }>({});
  const [copiedId, setCopiedId] = useState(false);

  // Sync state whenever profile/farmDetails changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setFullName(profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || '');
      setMobile(profile?.mobile || user?.user_metadata?.mobile || '');

      const currentLoc = activeLocation || savedLocation;
      setPickedLocation(currentLoc);
      setStateInput(farmDetails?.state || currentLoc?.state || '');
      setDistrictInput(farmDetails?.district || currentLoc?.district || '');
      setVillageInput(farmDetails?.village || currentLoc?.village || '');
      setLocationTouched(false);

      setSuccessMessage(null);
      setErrorMessage(null);
      setValidationErrors({});
    }
  }, [isOpen, profile, user, farmDetails, activeLocation, savedLocation]);

  if (!isOpen) return null;

  const currentEmail = profile?.email || user?.email || 'farmer@agroveda.ai';
  const provider = profile?.provider || user?.app_metadata?.provider || (user?.identities && user?.identities[0]?.provider) || 'email';
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  const displayName = fullName.trim() || currentEmail.split('@')[0] || 'AgroVeda Farmer';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AV';

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Active Season';

  const validate = () => {
    const errs: typeof validationErrors = {};
    const phoneRegex = /^[6-9]\d{9}$/;

    if (!fullName.trim()) {
      errs.fullName = 'Full name is required';
    } else if (fullName.trim().length < 2) {
      errs.fullName = 'Name must be at least 2 characters';
    }

    const cleanMobile = mobile.replace(/\D/g, '');
    if (cleanMobile && !phoneRegex.test(cleanMobile)) {
      errs.mobile = 'Please enter a valid 10-digit Indian mobile number';
    }

    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleMapLocationChange = (loc: PickedLocation) => {
    setPickedLocation(loc);
    setLocationTouched(true);
    if (loc.state) setStateInput(loc.state);
    if (loc.district) setDistrictInput(loc.district);
    if (loc.village) setVillageInput(loc.village);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!validate()) return;

    setSaving(true);
    try {
      const { error } = await updateProfile({
        full_name: fullName.trim(),
        mobile: mobile.replace(/\D/g, '').trim(),
      });

      if (error) {
        setErrorMessage(error.message || 'Failed to update profile. Please try again.');
        setSaving(false);
        return;
      }

      const hasLocationData = Boolean(
        pickedLocation ||
          stateInput.trim() ||
          districtInput.trim() ||
          villageInput.trim()
      );

      if (locationTouched && hasLocationData) {
        if (pickedLocation) {
          const labels = buildLocationLabels({
            village: villageInput,
            district: districtInput,
            state: stateInput,
            latitude: pickedLocation.latitude,
            longitude: pickedLocation.longitude,
          });
          await applyPickedLocation(
            {
              ...pickedLocation,
              state: stateInput.trim(),
              district: districtInput.trim(),
              village: villageInput.trim(),
              displayName: labels.displayName,
              shortName: labels.shortName,
            },
            { syncFarmDetails: true }
          );
        } else {
          await updateFarmDetails({
            state: stateInput.trim(),
            district: districtInput.trim(),
            village: villageInput.trim(),
          });
        }
      }

      setSuccessMessage('Profile and location details updated and saved successfully!');
      setTimeout(() => {
        setSuccessMessage(null);
      }, 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUserId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    }
  };

  const hintText = [villageInput, districtInput, stateInput].filter(Boolean).join(', ') || undefined;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 flex flex-col my-auto relative">

        {/* Modal Header */}
        <div className="bg-white dark:bg-[#142B20] px-6 sm:px-8 py-5 border-b border-[#9CAF88]/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <Wheat className="w-5 h-5 text-[#153226] dark:text-[#C5EF45]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF] leading-tight">
                Complete Profile &amp; Farm Location
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Manage personal details, mobile alerts, and pinpoint your location via Map or Live GPS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[82vh] overflow-y-auto">

          {/* Top Farmer Identity Card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 shadow-2xs flex flex-col sm:flex-row items-center sm:items-start gap-4">
            {/* Avatar */}
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-[#9CAF88] shadow-xs"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#153226] text-white flex items-center justify-center font-extrabold text-xl border-2 border-[#9CAF88] shadow-xs">
                  {initials}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#9CAF88] text-white flex items-center justify-center text-[10px] ring-2 ring-white dark:ring-[#142B20]">
                ✓
              </span>
            </div>

            {/* Information */}
            <div className="flex-1 text-center sm:text-left min-w-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h4 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF] truncate">
                  {displayName}
                </h4>
                <span className="px-2 py-0.5 rounded-full bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45] font-bold text-[10px] uppercase tracking-wider">
                  Verified Farmer
                </span>
              </div>

              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-0.5 truncate">
                {currentEmail}
              </p>

              {/* Badges row: Provider & Joined */}
              <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] font-semibold text-[11px]">
                  {provider === 'google' ? (
                    <>
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                      </svg>
                      <span>Google Account</span>
                    </>
                  ) : (
                    <>
                      <Mail className="w-3.5 h-3.5 text-[#153226] dark:text-[#C5EF45]" />
                      <span>Email Authentication</span>
                    </>
                  )}
                </span>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 text-[#5B6777] dark:text-[#9CAF88] text-[11px]">
                  <Calendar className="w-3.5 h-3.5 text-[#9CAF88]" />
                  <span>Joined {memberSince}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Feedback Banners */}
          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5 text-xs text-emerald-800 dark:text-emerald-200 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
              <span className="leading-snug font-medium">{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-200 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400 mt-0.5" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {/* Edit Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name Field */}
              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      if (validationErrors.fullName) {
                        setValidationErrors({ ...validationErrors, fullName: undefined });
                      }
                    }}
                    placeholder="Enter your full name"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:outline-hidden focus:ring-2 transition-all ${
                      validationErrors.fullName
                        ? 'border-red-500 focus:ring-red-400 bg-red-50/20 dark:bg-red-950/20'
                        : 'border-[#9CAF88]/30 focus:ring-[#9CAF88]'
                    }`}
                  />
                </div>
                {validationErrors.fullName && (
                  <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationErrors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Mobile Number Field */}
              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88] text-xs font-bold">
                    +91
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => {
                      const cleaned = e.target.value.replace(/\D/g, '');
                      setMobile(cleaned);
                      if (validationErrors.mobile) {
                        setValidationErrors({ ...validationErrors, mobile: undefined });
                      }
                    }}
                    placeholder="98765 43210"
                    className={`w-full pl-12 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:outline-hidden focus:ring-2 transition-all ${
                      validationErrors.mobile
                        ? 'border-red-500 focus:ring-red-400 bg-red-50/20 dark:bg-red-950/20'
                        : 'border-[#9CAF88]/30 focus:ring-[#9CAF88]'
                    }`}
                  />
                </div>
                {validationErrors.mobile && (
                  <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationErrors.mobile}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Farm / Current Location Picker via Map & Live GPS */}
            <div className="pt-2 border-t border-[#9CAF88]/20 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#153226] dark:text-[#C5EF45] uppercase tracking-wider flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E8412C]" aria-hidden="true" />
                  <span>Farm / Current Location (Map &amp; Live GPS)</span>
                </label>
                <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                  Synced to Navbar &amp; Weather
                </span>
              </div>

              <LocationPicker
                value={
                  pickedLocation ||
                  (villageInput || districtInput || stateInput
                    ? {
                        village: villageInput,
                        district: districtInput,
                        state: stateInput,
                      }
                    : null)
                }
                onChange={handleMapLocationChange}
                compact
                heightClass="h-48 sm:h-56"
                initialSearchHint={hintText}
                testIdPrefix="profile-modal-location"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                    Village / Town
                  </label>
                  <input
                    type="text"
                    value={villageInput}
                    onChange={(e) => {
                      setVillageInput(e.target.value);
                      setLocationTouched(true);
                    }}
                    placeholder="e.g. Raikot"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={districtInput}
                    onChange={(e) => {
                      setDistrictInput(e.target.value);
                      setLocationTouched(true);
                    }}
                    placeholder="e.g. Ludhiana"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    value={stateInput}
                    onChange={(e) => {
                      setStateInput(e.target.value);
                      setLocationTouched(true);
                    }}
                    placeholder="e.g. Punjab"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                  />
                </div>
              </div>
            </div>

            {/* Email Address (Read-only) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider">
                  Registered Email
                </label>
                <span className="text-[11px] text-[#9CAF88] font-bold">
                  Primary Account
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#5B6777] dark:text-[#9CAF88]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  disabled
                  value={currentEmail}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#142B20]/60 border border-[#9CAF88]/20 text-sm text-[#5B6777] dark:text-[#9CAF88] cursor-not-allowed select-all"
                />
              </div>
            </div>

            {/* User UUID for Traceability */}
            <div className="p-3 bg-white dark:bg-[#142B20] rounded-xl border border-[#9CAF88]/20 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 overflow-hidden">
                <KeyRound className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                <span className="text-[#5B6777] dark:text-[#9CAF88] shrink-0 font-medium">Farmer ID:</span>
                <span className="font-mono text-[11px] text-[#153226] dark:text-[#F7F5EF] truncate">
                  {user?.id || 'Not authenticated'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyUserId}
                className="ml-2 px-2 py-1 text-[11px] font-semibold text-[#153226] dark:text-[#F7F5EF] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                title="Copy User ID"
              >
                {copiedId ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#9CAF88]/20">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/30 text-xs font-bold text-[#2D3748] dark:text-[#D5E0D6] hover:bg-white dark:hover:bg-[#142B20] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || loadingProfile}
                data-testid="save-profile-modal-btn"
                className="px-6 py-2.5 bg-[#E8412C] hover:bg-[#D43420] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profile Changes</span>
                  </>
                )}
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
};


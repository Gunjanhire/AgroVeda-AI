import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Layers, 
  Droplets, 
  Sprout, 
  Award, 
  Edit3, 
  Save, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  ArrowLeft,
  Wheat,
  Info,
  LocateFixed,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { LocationPicker } from '../LocationPicker';
import {
  PickedLocation,
  buildLocationLabels,
  formatCoordinates,
} from '../../services/locationService';
import {
  FarmDetails,
  INDIAN_STATES,
  SOIL_TYPES,
  IRRIGATION_METHODS,
  FARMING_EXPERIENCE_OPTIONS,
} from '../../types/farm';

interface FarmerProfileFarmDetailsProps {
  onBackToDashboard: () => void;
  onOpenProfileSettings: () => void;
}

export const FarmerProfileFarmDetails: React.FC<FarmerProfileFarmDetailsProps> = ({
  onBackToDashboard,
  onOpenProfileSettings,
}) => {
  const { user, profile, farmDetails, updateFarmDetails, loadingFarmDetails } = useAuth();
  const { activeLocation, savedLocation, applyPickedLocation, clearSavedCoordinates } = useLocationContext();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const autoOpenedRef = useRef(false);
  const [pendingLocation, setPendingLocation] = useState<PickedLocation | null>(null);
  const [mapTouched, setMapTouched] = useState(false);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  // Form State initialized with either Supabase farmDetails, picked location, or defaults
  const [formData, setFormData] = useState<Omit<FarmDetails, 'user_id'>>({
    state: 'Punjab',
    district: 'Ludhiana',
    village: 'Gill Patti',
    land_area: 8.5,
    soil_type: 'Alluvial Loam',
    irrigation_method: 'Tube-well / Borewell',
    current_crops: 'Wheat (PBW-725), Yellow Mustard',
    farming_experience: '15 - 25 Years (Master Farmer)',
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Auto-open edit form once if the user has not completed farm details yet
  useEffect(() => {
    if (!loadingFarmDetails && !farmDetails && !autoOpenedRef.current) {
      autoOpenedRef.current = true;
      setIsEditing(true);
    }
  }, [loadingFarmDetails, farmDetails]);

  // Sync form data whenever farmDetails or picked coordinates change
  useEffect(() => {
    const loc = activeLocation || savedLocation;
    setPendingLocation(loc);
    setMapTouched(false);

    if (farmDetails) {
      setFormData({
        state: farmDetails.state || loc?.state || 'Punjab',
        district: farmDetails.district || loc?.district || '',
        village: farmDetails.village || loc?.village || '',
        land_area: farmDetails.land_area && Number(farmDetails.land_area) > 0 ? farmDetails.land_area : 5,
        soil_type: farmDetails.soil_type || 'Alluvial Loam',
        irrigation_method: farmDetails.irrigation_method || 'Tube-well / Borewell',
        current_crops: farmDetails.current_crops || '',
        farming_experience: farmDetails.farming_experience || '15 - 25 Years (Master Farmer)',
      });
    } else if (loc) {
      setFormData((prev) => ({
        ...prev,
        state: loc.state || prev.state,
        district: loc.district || '',
        village: loc.village || '',
      }));
    }
  }, [farmDetails, activeLocation, savedLocation]);

  // Farmer Personal Identity Data from Supabase profiles
  const displayName = profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'AgroVeda Farmer';
  const displayEmail = profile?.email || user?.email || 'farmer@agroveda.ai';
  const displayMobile = profile?.mobile || user?.user_metadata?.mobile || null;
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
  const provider = profile?.provider || user?.app_metadata?.provider || (user?.identities && user?.identities[0]?.provider) || 'email';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .map((n: string) => n[0])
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
    const errors: Record<string, string> = {};

    if (!formData.state.trim()) {
      errors.state = 'State is required';
    }
    if (!formData.district.trim()) {
      errors.district = 'District is required';
    }
    if (!formData.village.trim()) {
      errors.village = 'Village name is required';
    }

    const area = Number(formData.land_area);
    if (isNaN(area) || area <= 0) {
      errors.land_area = 'Enter a valid land area in acres (greater than 0)';
    }

    if (!formData.current_crops.trim()) {
      errors.current_crops = 'Specify currently growing crops';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleMapLocationChange = (loc: PickedLocation) => {
    setPendingLocation(loc);
    setMapTouched(true);
    setFormData((prev) => ({
      ...prev,
      state: loc.state || prev.state,
      district: loc.district || prev.district,
      village: loc.village || prev.village,
    }));
    setValidationErrors((prev) => ({
      ...prev,
      state: '',
      district: '',
      village: '',
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validate()) return;

    const cleanState = formData.state.trim();
    const cleanDistrict = formData.district.trim();
    const cleanVillage = formData.village.trim();

    setSaving(true);
    const result = await updateFarmDetails({
      state: cleanState,
      district: cleanDistrict,
      village: cleanVillage,
      land_area: Number(formData.land_area),
      soil_type: formData.soil_type.trim(),
      irrigation_method: formData.irrigation_method.trim(),
      current_crops: formData.current_crops.trim(),
      farming_experience: formData.farming_experience.trim(),
    });

    if (result.error) {
      setSaving(false);
      setErrorMessage(result.error.message || 'Failed to save farm details. Please try again.');
      return;
    }

    if (pendingLocation && mapTouched) {
      const labels = buildLocationLabels({
        village: cleanVillage,
        district: cleanDistrict,
        state: cleanState,
        latitude: pendingLocation.latitude,
        longitude: pendingLocation.longitude,
      });
      await applyPickedLocation(
        {
          ...pendingLocation,
          state: cleanState,
          district: cleanDistrict,
          village: cleanVillage,
          displayName: labels.displayName,
          shortName: labels.shortName,
        },
        { syncFarmDetails: false }
      );
    } else if (
      savedLocation &&
      (savedLocation.district.toLowerCase() !== cleanDistrict.toLowerCase() ||
        savedLocation.state.toLowerCase() !== cleanState.toLowerCase())
    ) {
      clearSavedCoordinates();
    }

    setSaving(false);
    setIsEditing(false);
    setErrorMessage(null);
    setSuccessToast(true);
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = setTimeout(() => {
      setSuccessToast(false);
    }, 3000);
  };

  // Quick helper to split crops into badge pills
  const cropsList = formData.current_crops
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* Module Header Bar */}
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#9CAF88]" />
            <span>Kisan Registry & Agronomic Profile</span>
            <span className="text-[#9CAF88]">·</span>
            <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">Active Cultivator Records</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            Farmer Profile & Farm Details
          </h2>
          <p className="text-xs sm:text-sm text-[#2D3748] dark:text-[#D5E0D6]/85 mt-1.5 max-w-2xl leading-relaxed">
            Manage your authenticated personal credentials, land coordinates, soil health parameters, and active crop cycles.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Farm Details</span>
            </button>
          )}
        </div>
      </div>

      {/* Professional Success Toast (dismisses after 3 seconds) */}
      {successToast && (
        <div 
          role="status"
          aria-live="polite"
          className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-white dark:bg-[#142B20] border border-emerald-400 rounded-2xl shadow-xl card-soft-shadow animate-in slide-in-from-top-4 fade-in duration-300"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="pr-2">
            <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
              Farm details saved successfully!
            </p>
            <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
              Agronomic parameters are updated and active.
            </p>
          </div>
          <button
            onClick={() => setSuccessToast(false)}
            className="p-1.5 text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] rounded-lg transition-colors cursor-pointer"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Notification */}
      {errorMessage && (
        <div 
          role="alert"
          className="fixed top-6 right-6 z-50 flex items-start gap-3 p-4 bg-white dark:bg-[#142B20] border border-red-300 dark:border-red-700 rounded-2xl shadow-xl max-w-md animate-in slide-in-from-top-4 fade-in duration-300 text-xs"
        >
          <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/50 flex items-center justify-center shrink-0 mt-0.5">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-red-900 dark:text-red-200">Failed to save farm details</p>
            <p className="text-red-700 dark:text-red-300 mt-0.5 leading-relaxed">{errorMessage}</p>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 text-red-500 hover:text-red-700 dark:hover:text-red-300 rounded-lg cursor-pointer"
            aria-label="Dismiss error notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Section 1: Farmer Personal Profile Card (from Supabase profiles) */}
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6">
        <div className="flex items-center justify-between border-b border-[#9CAF88]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <User className="w-5 h-5 text-[#153226] dark:text-[#C5EF45]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                Farmer Personal Identity
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Authenticated credentials synced with Supabase Public Profiles
              </p>
            </div>
          </div>

          <button
            onClick={onOpenProfileSettings}
            className="px-3.5 py-1.5 rounded-xl border border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#9CAF88]" />
            <span>Edit Phone / Name</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Avatar & Badges */}
          <div className="md:col-span-4 flex items-center gap-4">
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#9CAF88] shadow-xs"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#153226] text-white flex items-center justify-center font-extrabold text-2xl ring-2 ring-[#9CAF88] shadow-xs">
                  {initials}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#9CAF88] text-white flex items-center justify-center text-xs ring-2 ring-white dark:ring-[#142B20]">
                ✓
              </span>
            </div>

            <div className="min-w-0">
              <h4 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] truncate">
                {displayName}
              </h4>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45] font-bold text-[10px] uppercase tracking-wider">
                  Verified Farmer
                </span>
                <span className="text-[10px] font-semibold text-[#5B6777] dark:text-[#9CAF88] bg-[#F7F5EF] dark:bg-[#0B1913] px-2 py-0.5 rounded-md border border-[#9CAF88]/20 uppercase">
                  {provider === 'google' ? 'Google' : 'Email'}
                </span>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/20">
              <div className="flex items-center gap-2 text-[#5B6777] dark:text-[#9CAF88] text-xs mb-1">
                <Mail className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Email Address</span>
              </div>
              <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate" title={displayEmail}>
                {displayEmail}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/20">
              <div className="flex items-center gap-2 text-[#5B6777] dark:text-[#9CAF88] text-xs mb-1">
                <Phone className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Mobile Contact</span>
              </div>
              <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] font-mono">
                {displayMobile ? `+91 ${displayMobile}` : 'Not added yet'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/20">
              <div className="flex items-center gap-2 text-[#5B6777] dark:text-[#9CAF88] text-xs mb-1">
                <Calendar className="w-3.5 h-3.5 text-[#9CAF88]" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Registered Since</span>
              </div>
              <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                {memberSince}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Section 2: Farm Details & Agronomic Records */}
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6">
        
        {/* Section Header */}
        <div className="flex items-center justify-between border-b border-[#9CAF88]/20 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <Wheat className="w-5 h-5 text-[#153226] dark:text-[#C5EF45]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                Agricultural Holding & Field Diagnostics
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Saved in Supabase <code className="font-mono text-[#153226] dark:text-[#C5EF45] font-semibold bg-[#9CAF88]/20 px-1 py-0.5 rounded">public.farm_details</code> table linked by your User ID
              </p>
            </div>
          </div>

          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 rounded-xl bg-[#9CAF88]/20 hover:bg-[#9CAF88]/30 text-[#153226] dark:text-[#F7F5EF] text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
              <span>Modify Details</span>
            </button>
          )}
        </div>

        {isEditing ? (
          /* ============ EDIT FORM MODE ============ */
          <form onSubmit={handleSave} className="space-y-6">
            <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 text-xs text-[#153226] dark:text-[#D5E0D6] flex items-center gap-2.5">
              <Info className="w-4 h-4 text-[#E8412C] shrink-0" />
              <span>
                Pinpoint your farm on the interactive map or use Live GPS below to auto-fill State, District, and Village, then review your land parameters.
              </span>
            </div>

            {/* Interactive Map & Live GPS Location Picker */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] flex items-center gap-1.5">
                  <LocateFixed className="w-4 h-4 text-[#E8412C]" aria-hidden="true" />
                  <span>Interactive Farm Location Picker (Map &amp; Live GPS)</span>
                </span>
                <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                  Synced to Navbar &amp; Weather Intelligence
                </span>
              </div>
              <LocationPicker
                value={
                  pendingLocation ||
                  (formData.village || formData.district || formData.state
                    ? {
                        village: formData.village,
                        district: formData.district,
                        state: formData.state,
                      }
                    : null)
                }
                onChange={handleMapLocationChange}
                initialSearchHint={
                  [formData.district, formData.state].filter(Boolean).join(', ') || undefined
                }
                testIdPrefix="myfarm-location"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {/* 1. State */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  State / Union Territory *
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                >
                  {(formData.state && !INDIAN_STATES.includes(formData.state as any)
                    ? [formData.state, ...INDIAN_STATES]
                    : [...INDIAN_STATES]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {validationErrors.state && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 font-medium">{validationErrors.state}</p>
                )}
              </div>

              {/* 2. District */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  District *
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. Ludhiana, Sangrur, Karnal"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                />
                {validationErrors.district && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 font-medium">{validationErrors.district}</p>
                )}
              </div>

              {/* 3. Village */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Village / Gram Panchayat *
                </label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  placeholder="e.g. Gill Patti, Raikot"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                />
                {validationErrors.village && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 font-medium">{validationErrors.village}</p>
                )}
              </div>

              {/* 4. Land Area (Acres) */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Total Land Area (Acres) *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="1000"
                    value={formData.land_area}
                    onChange={(e) => setFormData({ ...formData, land_area: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all pr-14"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    Acres
                  </div>
                </div>
                {validationErrors.land_area && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 font-medium">{validationErrors.land_area}</p>
                )}
              </div>

              {/* 5. Soil Type */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Predominant Soil Type *
                </label>
                <select
                  value={formData.soil_type}
                  onChange={(e) => setFormData({ ...formData, soil_type: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                >
                  {SOIL_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* 6. Irrigation Method */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Primary Irrigation Method *
                </label>
                <select
                  value={formData.irrigation_method}
                  onChange={(e) => setFormData({ ...formData, irrigation_method: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                >
                  {IRRIGATION_METHODS.map((im) => (
                    <option key={im} value={im}>
                      {im}
                    </option>
                  ))}
                </select>
              </div>

              {/* 7. Currently Growing Crops */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Currently Growing Crops (Comma Separated) *
                </label>
                <input
                  type="text"
                  value={formData.current_crops}
                  onChange={(e) => setFormData({ ...formData, current_crops: e.target.value })}
                  placeholder="e.g. Wheat (PBW-725), Yellow Mustard, Cotton"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                />
                {validationErrors.current_crops && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1 font-medium">{validationErrors.current_crops}</p>
                )}
                <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                  <span className="text-[#5B6777] dark:text-[#9CAF88]">Quick Suggestions:</span>
                  {['Wheat (PBW-725)', 'Mustard', 'Paddy / Basmati', 'Sugarcane', 'Cotton', 'Maize'].map((crop) => (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => {
                        const current = formData.current_crops.trim();
                        if (!current.includes(crop)) {
                          const updated = current ? `${current}, ${crop}` : crop;
                          setFormData({ ...formData, current_crops: updated });
                        }
                      }}
                      className="text-[#153226] dark:text-[#C5EF45] hover:text-[#E8412C] underline decoration-[#9CAF88] cursor-pointer"
                    >
                      + {crop}
                    </button>
                  ))}
                </div>
              </div>

              {/* 8. Farming Experience */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Farming Experience *
                </label>
                <select
                  value={formData.farming_experience}
                  onChange={(e) => setFormData({ ...formData, farming_experience: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] transition-all"
                >
                  {FARMING_EXPERIENCE_OPTIONS.map((fe) => (
                    <option key={fe} value={fe}>
                      {fe}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Form Action Buttons */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#9CAF88]/20">
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setValidationErrors({});
                }}
                className="px-5 py-2.5 rounded-xl border border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#2D3748] dark:text-[#D5E0D6] font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving || loadingFarmDetails}
                className="px-7 py-2.5 bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Saving to Supabase...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Farm Details</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* ============ DISPLAY VIEW MODE ============ */
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              {/* Card 1: Location & Geography */}
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-2 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 flex items-center justify-center text-[#153226] dark:text-[#F7F5EF]">
                      <MapPin className="w-4 h-4 text-[#E8412C]" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="text-[11px] font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <LocateFixed className="w-3 h-3" />
                      <span>Map / GPS</span>
                    </button>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                      Field Location
                    </span>
                    <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                      {[formData.village, formData.district].filter(Boolean).join(', ') || 'Location pending'}
                    </h4>
                    <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                      {formData.state ? `${formData.state}, India` : 'Pick on map or enter state'}
                    </p>
                  </div>
                </div>
                {activeLocation && (
                  <p className="text-[10px] font-mono tabular-nums text-[#5B6777] dark:text-[#9CAF88] pt-1 border-t border-[#9CAF88]/15">
                    {formatCoordinates(activeLocation.latitude, activeLocation.longitude)}
                  </p>
                )}
              </div>

              {/* Card 2: Land Area */}
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                  <Layers className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                    Cultivated Area
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                      {formData.land_area}
                    </span>
                    <span className="text-xs font-bold text-[#5B6777] dark:text-[#9CAF88]">Acres</span>
                  </div>
                  <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80">
                    ≈ {(Number(formData.land_area) * 0.404686).toFixed(2)} Hectares
                  </p>
                </div>
              </div>

              {/* Card 3: Soil Classification */}
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                  <Sprout className="w-4 h-4 text-[#9CAF88]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                    Soil Texture
                  </span>
                  <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                    {formData.soil_type}
                  </h4>
                  <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                    Medium Nitrogen & Good Permeability
                  </p>
                </div>
              </div>

              {/* Card 4: Irrigation Setup */}
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-2">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 flex items-center justify-center text-[#153226] dark:text-[#F7F5EF]">
                  <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                    Irrigation Access
                  </span>
                  <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF] mt-0.5 truncate" title={formData.irrigation_method}>
                    {formData.irrigation_method}
                  </h4>
                  <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                    Active water reservoir capacity
                  </p>
                </div>
              </div>

            </div>

            {/* Additional Farm Characteristics Bar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Currently Growing Crops Pills */}
              <div className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wheat className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                    <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] uppercase tracking-wider">
                      Currently Growing Crops
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    Rabi 2026 Cycle
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cropsList.map((crop, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] shadow-2xs flex items-center gap-1.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E8412C]" />
                      <span>{crop}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Farming Experience & Agronomist Ranking */}
              <div className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-[#E8412C]" />
                    <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] uppercase tracking-wider">
                      Agronomic Experience
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/25 px-2 py-0.5 rounded-md">
                    Certified Cultivator
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  {formData.farming_experience}
                </h4>
                <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 leading-relaxed">
                  Calibrated to provide personalized advice on micro-nutrient dosing, pest resistance, and harvest window forecasting.
                </p>
              </div>

            </div>

          </div>
        )}

      </div>



    </div>
  );
};

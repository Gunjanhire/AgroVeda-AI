import React from 'react';
import { 
  X, 
  Sprout, 
  User, 
  Wheat, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  Clock,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { UserProfile } from '../../context/AuthContext';
import { FarmDetails } from '../../types/farm';

export type IncompleteReminderType = 'personal_incomplete' | 'farm_incomplete';

interface ProfileCompletionReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompleteProfile: () => void;
  reminderType: IncompleteReminderType;
  profile: UserProfile | null;
  farmDetails: FarmDetails | null;
}

export const ProfileCompletionReminderModal: React.FC<ProfileCompletionReminderModalProps> = ({
  isOpen,
  onClose,
  onCompleteProfile,
  reminderType,
  profile,
  farmDetails,
}) => {
  if (!isOpen) return null;

  const isPersonalComplete = Boolean(
    profile &&
    profile.full_name &&
    profile.full_name.trim().length >= 2 &&
    profile.mobile &&
    profile.mobile.trim().length >= 10
  );

  const isFarmComplete = Boolean(
    farmDetails &&
    farmDetails.state &&
    farmDetails.district &&
    farmDetails.village &&
    farmDetails.land_area &&
    Number(farmDetails.land_area) > 0
  );

  const userDisplayName = profile?.full_name?.trim() || profile?.email?.split('@')[0] || 'Farmer';

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
    >
      <div 
        className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 flex flex-col my-auto relative animate-in zoom-in-95 duration-200"
      >
        {/* Top Decorative Header Accent */}
        <div className="bg-[#153226] text-white px-6 sm:px-8 py-6 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#9CAF88]/20 blur-xl pointer-events-none" />
          
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-xs shadow-inner">
                <Sprout className="w-6 h-6 text-[#9CAF88]" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CAF88] block">
                  AgroVeda Smart Profile
                </span>
                <h3 id="reminder-modal-title" className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  <span>Complete Your Profile 🌱</span>
                </h3>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Main Prompt Message */}
          <div className="space-y-2">
            <p className="text-sm sm:text-base font-semibold text-[#153226] dark:text-[#F7F5EF] leading-relaxed">
              Your account is almost ready! Complete your profile and farm information to receive personalized agricultural recommendations.
            </p>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] leading-relaxed">
              AgroVeda AI's soil models, daily mandi rates, and crop disease advisories require your location and farm dimensions to deliver accurate guidance.
            </p>
          </div>

          {/* Profile Status Breakdown Cards */}
          <div className="space-y-3">
            
            {/* 1. Personal Profile Card */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isPersonalComplete 
                ? 'bg-white dark:bg-[#142B20] border-[#9CAF88]/40 shadow-2xs' 
                : 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/60 shadow-xs ring-1 ring-amber-200 dark:ring-amber-700/40'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isPersonalComplete
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}>
                    <User className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                      Personal Contact Details
                    </h4>
                    <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                      {isPersonalComplete 
                        ? `${userDisplayName} · Verified Mobile` 
                        : !profile?.mobile 
                          ? 'Missing 10-digit mobile number for SMS alerts' 
                          : 'Full name required'}
                    </p>
                  </div>
                </div>

                {isPersonalComplete ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[10px] font-bold border border-amber-300 dark:border-amber-700/60">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Action Needed</span>
                  </span>
                )}
              </div>
            </div>

            {/* 2. Farm Details Card */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isFarmComplete 
                ? 'bg-white dark:bg-[#142B20] border-[#9CAF88]/40 shadow-2xs' 
                : reminderType === 'farm_incomplete'
                  ? 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/60 shadow-xs ring-1 ring-amber-200 dark:ring-amber-700/40'
                  : 'bg-white/80 dark:bg-[#142B20]/90 border-[#9CAF88]/30'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isFarmComplete
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}>
                    <Wheat className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                      Farm &amp; Map Location Details
                    </h4>
                    <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                      {isFarmComplete
                        ? `${[farmDetails?.village, farmDetails?.district].filter(Boolean).join(', ')} (${farmDetails?.land_area} Acres)`
                        : farmDetails?.district || farmDetails?.state
                        ? `${[farmDetails?.village, farmDetails?.district, farmDetails?.state].filter(Boolean).join(', ')} · Add land area`
                        : 'Pick location on map or live GPS, land area & crops'}
                    </p>
                  </div>
                </div>

                {isFarmComplete ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Done</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[10px] font-bold border border-amber-300 dark:border-amber-700/60">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Pending</span>
                  </span>
                )}
              </div>
            </div>

          </div>

          {/* Quick Notice */}
          <div className="flex items-center gap-2 text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
            <ShieldCheck className="w-4 h-4 text-[#9CAF88] shrink-0" />
            <span>
              Your agricultural information is stored privately and secured with Supabase Row Level Security.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3 border-t border-[#9CAF88]/20">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[#9CAF88]/40 hover:bg-white dark:hover:bg-[#142B20] text-[#2D3748] dark:text-[#D5E0D6] font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Clock className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88]" />
              <span>I'll Do It Later</span>
            </button>

            <button
              type="button"
              onClick={onCompleteProfile}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Complete My Profile</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};

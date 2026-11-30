import React, { useEffect, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  User,
  AlertCircle,
  Send,
  RefreshCw,
  Building2,
  XCircle,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSoil } from '../../context/SoilContext';
import { BookingStatus, SoilTestBookingRecord } from '../../types/soil';

const getTodayDate = () => new Date().toISOString().split('T')[0];

export const SoilTestBookingSection: React.FC = () => {
  const { user, profile, farmDetails } = useAuth();
  const {
    soilBookings,
    loadingBookings,
    savingBooking,
    bookingError,
    refreshSoilBookings,
    createSoilBooking,
    cancelSoilBooking,
  } = useSoil();

  const defaultFullName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    '';
  const defaultMobile =
    profile?.mobile ||
    user?.user_metadata?.mobile ||
    '';
  const defaultFarmLocation = farmDetails
    ? [farmDetails.village, farmDetails.district, farmDetails.state].filter(Boolean).join(', ')
    : '';

  const [fullName, setFullName] = useState(defaultFullName);
  const [mobile, setMobile] = useState(defaultMobile);
  const [farmLocation, setFarmLocation] = useState(defaultFarmLocation);
  const [preferredDate, setPreferredDate] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] = useState<SoilTestBookingRecord | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Sync prefill values cleanly if profile/farmDetails load after mount and fields are still empty
  useEffect(() => {
    if (!fullName && defaultFullName) setFullName(defaultFullName);
  }, [defaultFullName, fullName]);

  useEffect(() => {
    if (!mobile && defaultMobile) setMobile(defaultMobile);
  }, [defaultMobile, mobile]);

  useEffect(() => {
    if (!farmLocation && defaultFarmLocation) setFarmLocation(defaultFarmLocation);
  }, [defaultFarmLocation, farmLocation]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      errs.fullName = 'Please enter your full name.';
    }
    const cleanPhone = mobile.replace(/\D/g, '');
    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errs.mobile = 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!farmLocation.trim() || farmLocation.trim().length < 3) {
      errs.farmLocation = 'Please enter your village, district, and state.';
    }
    if (!preferredDate) {
      errs.preferredDate = 'Please select your preferred appointment date.';
    } else if (preferredDate < getTodayDate()) {
      errs.preferredDate = 'Preferred date cannot be in the past.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmittedBooking(null);

    if (!validate()) return;

    const result = await createSoilBooking({
      full_name: fullName.trim(),
      mobile: mobile.replace(/\D/g, '').trim(),
      farm_location: farmLocation.trim(),
      preferred_date: preferredDate,
      additional_info: additionalInfo.trim(),
    });

    if (result.error) {
      setSubmitError(result.error.message || 'Unable to submit your soil test request.');
      return;
    }

    if (result.data) {
      setSubmittedBooking(result.data);
      setPreferredDate('');
      setAdditionalInfo('');
    }
  };

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    setSubmitError(null);
    const res = await cancelSoilBooking(id);
    setCancellingId(null);
    setConfirmCancelId(null);
    if (res.error) {
      setSubmitError(res.error.message || 'Unable to cancel booking request.');
    }
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'confirmed':
        return {
          pill: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-700/60',
          label: 'Confirmed',
        };
      case 'completed':
        return {
          pill: 'bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226]',
          label: 'Completed',
        };
      case 'cancelled':
        return {
          pill: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
          label: 'Cancelled',
        };
      case 'pending':
      default:
        return {
          pill: 'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-700/60',
          label: 'Pending Confirmation',
        };
    }
  };

  return (
    <div className="space-y-6">
      {/* Book Soil Test Form Card */}
      <section
        aria-label="Book Soil Test Request Form"
        className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#9CAF88]/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                Book Soil Test at a Laboratory
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Submit a soil testing request. Once reviewed by an authorized coordinator, your appointment date and assigned laboratory will appear below.
              </p>
            </div>
          </div>
        </div>

        {/* Submission Success Banner */}
        {submittedBooking && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3 text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold text-sm text-[#153226] dark:text-[#F7F5EF]">
                Soil Test Request Submitted Successfully!
              </p>
              <p className="leading-relaxed">
                Your Booking ID is{' '}
                <span className="font-mono font-bold bg-white dark:bg-[#0B1913] px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-700 text-[#153226] dark:text-[#C5EF45]">
                  {submittedBooking.booking_id}
                </span>
                . Status is currently <strong>Pending Confirmation</strong>. An authorized administrator will confirm your appointment date and assign a laboratory.
              </p>
            </div>
          </div>
        )}

        {submitError && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-200">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors({ ...errors, fullName: '' });
                  }}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                />
              </div>
              {errors.fullName && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.fullName}</p>
              )}
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                Mobile Number *
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value.replace(/\D/g, ''));
                    if (errors.mobile) setErrors({ ...errors, mobile: '' });
                  }}
                  placeholder="10-digit mobile number"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                />
              </div>
              {errors.mobile && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.mobile}</p>
              )}
            </div>

            {/* Farm Location */}
            <div>
              <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                Farm Location (Village, District, State) *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#E8412C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={farmLocation}
                  onChange={(e) => {
                    setFarmLocation(e.target.value);
                    if (errors.farmLocation) setErrors({ ...errors, farmLocation: '' });
                  }}
                  placeholder="e.g. Gill Patti, Ludhiana, Punjab"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                />
              </div>
              {errors.farmLocation && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.farmLocation}</p>
              )}
            </div>

            {/* Preferred Appointment Date */}
            <div>
              <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                Preferred Appointment Date *
              </label>
              <input
                type="date"
                min={getTodayDate()}
                value={preferredDate}
                onChange={(e) => {
                  setPreferredDate(e.target.value);
                  if (errors.preferredDate) setErrors({ ...errors, preferredDate: '' });
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
              />
              {errors.preferredDate && (
                <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{errors.preferredDate}</p>
              )}
            </div>
          </div>

          {/* Additional Information (Optional) */}
          <div>
            <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
              Additional Information (Optional)
            </label>
            <textarea
              rows={2}
              value={additionalInfo}
              onChange={(e) => setAdditionalInfo(e.target.value)}
              placeholder="Any crop details, number of soil samples, or convenient visiting hours..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-medium text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
            />
          </div>

          <div className="pt-2 border-t border-[#9CAF88]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
              <ShieldCheck className="w-4 h-4 text-[#9CAF88] shrink-0" />
              <span>
                Booking requests start with <strong>pending</strong> status until confirmed by an authorized administrator.
              </span>
            </div>

            <button
              type="submit"
              disabled={savingBooking}
              className="px-6 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
            >
              {savingBooking ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Submitting Request...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Soil Test Request</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Appointment Status & Booking History */}
      <section
        aria-label="Soil Test Booking Status and History"
        className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#9CAF88]/20">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                Your Soil Test Bookings & Status
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Track booking requests, confirmed appointment dates, and assigned laboratories
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={refreshSoilBookings}
            disabled={loadingBookings}
            className="px-3.5 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingBookings ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>

        {bookingError && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-center gap-2 text-xs text-red-700 dark:text-red-200">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        {loadingBookings && soilBookings.length === 0 ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-[#5B6777] dark:text-[#9CAF88]">
            <RefreshCw className="w-4 h-4 text-[#9CAF88] animate-spin" />
            <span>Loading your booking requests...</span>
          </div>
        ) : soilBookings.length === 0 ? (
          <div className="p-6 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 text-center space-y-1.5">
            <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">No Soil Test Bookings Yet</p>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 max-w-md mx-auto">
              Use the booking form above to request a laboratory soil test. Your Booking ID and status updates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {soilBookings.map((booking) => {
              const badge = getStatusBadge(booking.status);
              const isConfirmedOrCompleted =
                booking.status === 'confirmed' || booking.status === 'completed';

              return (
                <div
                  key={booking.id}
                  className="p-5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 space-y-4"
                >
                  {/* Top Row: Booking ID + Status Badge + Cancel Action */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#9CAF88]/20">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-extrabold text-[#153226] dark:text-[#F7F5EF] bg-white dark:bg-[#142B20] px-3 py-1 rounded-lg border border-[#9CAF88]/30">
                        {booking.booking_id}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${badge.pill}`}>
                        {badge.label}
                      </span>
                    </div>

                    {booking.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        {confirmCancelId === booking.id ? (
                          <>
                            <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] font-semibold">
                              Cancel this request?
                            </span>
                            <button
                              type="button"
                              disabled={cancellingId === booking.id}
                              onClick={() => handleCancel(booking.id)}
                              className="px-3 py-1 rounded-lg bg-[#E8412C] text-white text-xs font-bold hover:bg-[#D43420] cursor-pointer disabled:opacity-60"
                            >
                              {cancellingId === booking.id ? 'Cancelling...' : 'Yes, Cancel'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-3 py-1 rounded-lg bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-[#153226] dark:text-[#F7F5EF] text-xs font-semibold cursor-pointer"
                            >
                              Keep
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(booking.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#142B20] hover:bg-red-50 dark:hover:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-[#E8412C] text-xs font-bold transition-colors cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel Request</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Booking Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block mb-0.5">
                        Farmer & Contact
                      </span>
                      <p className="font-bold text-[#153226] dark:text-[#F7F5EF] truncate">{booking.full_name}</p>
                      <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] font-mono">+91 {booking.mobile}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block mb-0.5">
                        Farm Location
                      </span>
                      <p className="font-bold text-[#153226] dark:text-[#F7F5EF]">{booking.farm_location}</p>
                      <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] mt-0.5">
                        Preferred: <span className="font-mono">{booking.preferred_date}</span>
                      </p>
                    </div>

                    {/* Confirmed Appointment Date */}
                    <div className="p-3 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block mb-0.5">
                        Confirmed Appointment
                      </span>
                      {isConfirmedOrCompleted && booking.confirmed_appointment_date ? (
                        <p className="font-extrabold text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1.5">
                          <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{booking.confirmed_appointment_date}</span>
                        </p>
                      ) : booking.status === 'cancelled' ? (
                        <p className="text-slate-500 dark:text-slate-400 font-semibold">Request cancelled</p>
                      ) : (
                        <p className="text-amber-800 dark:text-amber-300 font-semibold flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>Awaiting admin confirmation</span>
                        </p>
                      )}
                    </div>

                    {/* Assigned Laboratory */}
                    <div className="p-3 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/20">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block mb-0.5">
                        Assigned Laboratory
                      </span>
                      {booking.assigned_lab_name ? (
                        <div className="space-y-0.5">
                          <p className="font-bold text-[#153226] dark:text-[#F7F5EF] flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                            <span>{booking.assigned_lab_name}</span>
                          </p>
                          {booking.assigned_lab_address && (
                            <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">{booking.assigned_lab_address}</p>
                          )}
                          {booking.assigned_lab_contact && (
                            <p className="text-[11px] font-mono text-[#153226] dark:text-[#F7F5EF]">
                              {booking.assigned_lab_contact}
                            </p>
                          )}
                        </div>
                      ) : booking.status === 'cancelled' ? (
                        <p className="text-slate-500 dark:text-slate-400 font-semibold">—</p>
                      ) : (
                        <p className="text-[#5B6777] dark:text-[#9CAF88] font-medium">
                          Laboratory will be assigned upon confirmation
                        </p>
                      )}
                    </div>
                  </div>

                  {booking.additional_info && (
                    <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/85">
                      <strong className="text-[#153226] dark:text-[#F7F5EF]">Notes:</strong> {booking.additional_info}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';
import { analyzeSoilTest } from '../services/soilAnalysisService';
import {
  SoilTestBookingInput,
  SoilTestBookingRecord,
  SoilTestInput,
  SoilTestRecord,
} from '../types/soil';

interface SoilContextType {
  soilTests: SoilTestRecord[];
  latestSoilTest: SoilTestRecord | null;
  loadingSoilTests: boolean;
  savingSoilTest: boolean;
  soilError: string | null;
  isLocalStorageFallback: boolean;
  refreshSoilTests: () => Promise<void>;
  saveSoilTest: (
    input: SoilTestInput
  ) => Promise<{ data: SoilTestRecord | null; error: Error | null; isLocalFallback?: boolean }>;
  deleteSoilTest: (id: string) => Promise<{ error: Error | null }>;
  soilBookings: SoilTestBookingRecord[];
  loadingBookings: boolean;
  savingBooking: boolean;
  bookingError: string | null;
  refreshSoilBookings: () => Promise<void>;
  createSoilBooking: (
    input: SoilTestBookingInput
  ) => Promise<{ data: SoilTestBookingRecord | null; error: Error | null }>;
  cancelSoilBooking: (id: string) => Promise<{ error: Error | null }>;
}

const SoilContext = createContext<SoilContextType | undefined>(undefined);

function isTableMissingError(message: string, code?: string): boolean {
  const lower = (message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    lower.includes('could not find the table') ||
    lower.includes('does not exist')
  );
}

function getLocalStorageKey(userId: string): string {
  return `krishimitra_soil_tests_${userId}`;
}

function readLocalTests(userId: string): SoilTestRecord[] {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalTests(userId: string, records: SoilTestRecord[]) {
  try {
    localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

function getBookingsLocalKey(userId: string): string {
  return `krishimitra_soil_bookings_${userId}`;
}

function readLocalBookings(userId: string): SoilTestBookingRecord[] {
  try {
    const raw = localStorage.getItem(getBookingsLocalKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBookings(userId: string, records: SoilTestBookingRecord[]) {
  try {
    localStorage.setItem(getBookingsLocalKey(userId), JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

function generateBookingId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `KM-ST-${yy}${mm}${dd}-${suffix}`;
}

export const SoilProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, initialDataLoaded } = useAuth();

  const [soilTests, setSoilTests] = useState<SoilTestRecord[]>([]);
  const [loadingSoilTests, setLoadingSoilTests] = useState<boolean>(true);
  const [savingSoilTest, setSavingSoilTest] = useState<boolean>(false);
  const [soilError, setSoilError] = useState<string | null>(null);
  const [isLocalStorageFallback, setIsLocalStorageFallback] = useState<boolean>(false);

  const [soilBookings, setSoilBookings] = useState<SoilTestBookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState<boolean>(true);
  const [savingBooking, setSavingBooking] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingsLocalFallback, setBookingsLocalFallback] = useState<boolean>(false);

  const refreshSoilTests = useCallback(async () => {
    if (!user) {
      setSoilTests([]);
      setLoadingSoilTests(false);
      setSoilError(null);
      return;
    }

    if (!isSupabaseConfigured()) {
      const localRecords = readLocalTests(user.id);
      setSoilTests(localRecords);
      setIsLocalStorageFallback(true);
      setLoadingSoilTests(false);
      return;
    }

    setLoadingSoilTests(true);
    setSoilError(null);

    try {
      const { data, error } = await supabase
        .from('soil_tests')
        .select('*')
        .eq('user_id', user.id)
        .order('test_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        if (isTableMissingError(error.message, error.code)) {
          const localRecords = readLocalTests(user.id);
          setSoilTests(localRecords);
          setIsLocalStorageFallback(true);
          setSoilError(null);
        } else {
          setSoilError(error.message || 'Unable to load your saved soil test reports.');
          const localRecords = readLocalTests(user.id);
          if (localRecords.length > 0) {
            setSoilTests(localRecords);
          }
        }
      } else {
        const normalized: SoilTestRecord[] = (data || []).map((row: any) => ({
          id: row.id,
          user_id: row.user_id,
          test_date: row.test_date,
          sample_label: row.sample_label || 'Main Field Sample',
          nitrogen: row.nitrogen !== null && row.nitrogen !== undefined ? Number(row.nitrogen) : null,
          phosphorus: row.phosphorus !== null && row.phosphorus !== undefined ? Number(row.phosphorus) : null,
          potassium: row.potassium !== null && row.potassium !== undefined ? Number(row.potassium) : null,
          soil_ph: row.soil_ph !== null && row.soil_ph !== undefined ? Number(row.soil_ph) : null,
          organic_carbon:
            row.organic_carbon !== null && row.organic_carbon !== undefined
              ? Number(row.organic_carbon)
              : null,
          electrical_conductivity:
            row.electrical_conductivity !== null && row.electrical_conductivity !== undefined
              ? Number(row.electrical_conductivity)
              : null,
          soil_moisture:
            row.soil_moisture !== null && row.soil_moisture !== undefined
              ? Number(row.soil_moisture)
              : null,
          health_score:
            row.health_score !== null && row.health_score !== undefined
              ? Number(row.health_score)
              : null,
          overall_status: row.overall_status || null,
          notes: row.notes || '',
          created_at: row.created_at,
        }));

        setSoilTests(normalized);
        setIsLocalStorageFallback(false);
        writeLocalTests(user.id, normalized);
      }
    } catch (err: any) {
      setSoilError(err?.message || 'Unexpected error while loading soil reports.');
    } finally {
      setLoadingSoilTests(false);
    }
  }, [user]);

  const refreshSoilBookings = useCallback(async () => {
    if (!user) {
      setSoilBookings([]);
      setLoadingBookings(false);
      setBookingError(null);
      return;
    }

    if (!isSupabaseConfigured()) {
      setSoilBookings(readLocalBookings(user.id));
      setBookingsLocalFallback(true);
      setLoadingBookings(false);
      return;
    }

    setLoadingBookings(true);
    setBookingError(null);

    try {
      const { data, error } = await supabase
        .from('soil_test_bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        if (isTableMissingError(error.message, error.code)) {
          setSoilBookings(readLocalBookings(user.id));
          setBookingsLocalFallback(true);
          setBookingError(null);
        } else {
          setBookingError(error.message || 'Unable to load soil test booking requests.');
          const cached = readLocalBookings(user.id);
          if (cached.length > 0) setSoilBookings(cached);
        }
      } else {
        const normalized: SoilTestBookingRecord[] = (data || []).map((row: any) => ({
          id: row.id,
          booking_id: row.booking_id,
          user_id: row.user_id,
          full_name: row.full_name,
          mobile: row.mobile,
          farm_location: row.farm_location,
          preferred_date: row.preferred_date,
          additional_info: row.additional_info || '',
          status: row.status || 'pending',
          confirmed_appointment_date: row.confirmed_appointment_date || null,
          assigned_lab_name: row.assigned_lab_name || null,
          assigned_lab_address: row.assigned_lab_address || null,
          assigned_lab_contact: row.assigned_lab_contact || null,
          admin_notes: row.admin_notes || null,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }));
        setSoilBookings(normalized);
        setBookingsLocalFallback(false);
        writeLocalBookings(user.id, normalized);
      }
    } catch (err: any) {
      setBookingError(err?.message || 'Unexpected error while loading soil test bookings.');
    } finally {
      setLoadingBookings(false);
    }
  }, [user]);

  useEffect(() => {
    if (!initialDataLoaded) return;
    refreshSoilTests();
    refreshSoilBookings();
  }, [initialDataLoaded, refreshSoilTests, refreshSoilBookings]);

  const saveSoilTest = useCallback(
    async (
      input: SoilTestInput
    ): Promise<{ data: SoilTestRecord | null; error: Error | null; isLocalFallback?: boolean }> => {
      if (!user) {
        return { data: null, error: new Error('You must be signed in to save a soil test.') };
      }

      setSavingSoilTest(true);
      setSoilError(null);

      const analysis = analyzeSoilTest(input);
      const insertPayload = {
        user_id: user.id,
        test_date: input.test_date,
        sample_label: input.sample_label.trim() || 'Main Field Sample',
        nitrogen: input.nitrogen,
        phosphorus: input.phosphorus,
        potassium: input.potassium,
        soil_ph: input.soil_ph,
        organic_carbon: input.organic_carbon,
        electrical_conductivity: input.electrical_conductivity,
        soil_moisture: input.soil_moisture,
        health_score: analysis.score,
        overall_status: analysis.overallLabel,
        notes: input.notes?.trim() || null,
      };

      const createLocalRecord = (): SoilTestRecord => ({
        ...insertPayload,
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `local-${Date.now()}`,
        notes: insertPayload.notes || '',
        created_at: new Date().toISOString(),
      });

      if (!isSupabaseConfigured()) {
        const localRecord = createLocalRecord();
        const updated = [localRecord, ...soilTests].sort((a, b) =>
          b.test_date.localeCompare(a.test_date)
        );
        setSoilTests(updated);
        writeLocalTests(user.id, updated);
        setIsLocalStorageFallback(true);
        setSavingSoilTest(false);
        return { data: localRecord, error: null, isLocalFallback: true };
      }

      try {
        const { data, error } = await supabase
          .from('soil_tests')
          .insert(insertPayload)
          .select('*')
          .single();

        if (error) {
          if (isTableMissingError(error.message, error.code)) {
            const localRecord = createLocalRecord();
            const updated = [localRecord, ...soilTests].sort((a, b) =>
              b.test_date.localeCompare(a.test_date)
            );
            setSoilTests(updated);
            writeLocalTests(user.id, updated);
            setIsLocalStorageFallback(true);
            setSavingSoilTest(false);
            return { data: localRecord, error: null, isLocalFallback: true };
          }
          setSavingSoilTest(false);
          return { data: null, error: new Error(error.message || 'Failed to save soil test.') };
        }

        const savedRecord: SoilTestRecord = {
          id: data.id,
          user_id: data.user_id,
          test_date: data.test_date,
          sample_label: data.sample_label || 'Main Field Sample',
          nitrogen: data.nitrogen !== null && data.nitrogen !== undefined ? Number(data.nitrogen) : null,
          phosphorus:
            data.phosphorus !== null && data.phosphorus !== undefined ? Number(data.phosphorus) : null,
          potassium:
            data.potassium !== null && data.potassium !== undefined ? Number(data.potassium) : null,
          soil_ph: data.soil_ph !== null && data.soil_ph !== undefined ? Number(data.soil_ph) : null,
          organic_carbon:
            data.organic_carbon !== null && data.organic_carbon !== undefined
              ? Number(data.organic_carbon)
              : null,
          electrical_conductivity:
            data.electrical_conductivity !== null && data.electrical_conductivity !== undefined
              ? Number(data.electrical_conductivity)
              : null,
          soil_moisture:
            data.soil_moisture !== null && data.soil_moisture !== undefined
              ? Number(data.soil_moisture)
              : null,
          health_score:
            data.health_score !== null && data.health_score !== undefined
              ? Number(data.health_score)
              : null,
          overall_status: data.overall_status || null,
          notes: data.notes || '',
          created_at: data.created_at,
        };

        const updated = [savedRecord, ...soilTests].sort((a, b) =>
          b.test_date.localeCompare(a.test_date)
        );
        setSoilTests(updated);
        writeLocalTests(user.id, updated);
        setIsLocalStorageFallback(false);
        setSavingSoilTest(false);
        return { data: savedRecord, error: null, isLocalFallback: false };
      } catch (err: any) {
        setSavingSoilTest(false);
        return {
          data: null,
          error: new Error(err?.message || 'Unexpected error while saving soil test.'),
        };
      }
    },
    [user, soilTests]
  );

  const deleteSoilTest = useCallback(
    async (id: string): Promise<{ error: Error | null }> => {
      if (!user) return { error: new Error('User is not authenticated.') };

      if (!isSupabaseConfigured() || isLocalStorageFallback) {
        const updated = soilTests.filter((t) => t.id !== id);
        setSoilTests(updated);
        writeLocalTests(user.id, updated);
        return { error: null };
      }

      try {
        const { error } = await supabase
          .from('soil_tests')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id);

        if (error) {
          return { error: new Error(error.message) };
        }

        const updated = soilTests.filter((t) => t.id !== id);
        setSoilTests(updated);
        writeLocalTests(user.id, updated);
        return { error: null };
      } catch (err: any) {
        return { error: new Error(err?.message || 'Failed to delete soil test report.') };
      }
    },
    [user, soilTests, isLocalStorageFallback]
  );

  const createSoilBooking = useCallback(
    async (
      input: SoilTestBookingInput
    ): Promise<{ data: SoilTestBookingRecord | null; error: Error | null }> => {
      if (!user) {
        return { data: null, error: new Error('You must be signed in to request a soil test.') };
      }

      setSavingBooking(true);
      setBookingError(null);

      const bookingCode = generateBookingId();
      const insertPayload = {
        booking_id: bookingCode,
        user_id: user.id,
        full_name: input.full_name.trim(),
        mobile: input.mobile.trim(),
        farm_location: input.farm_location.trim(),
        preferred_date: input.preferred_date,
        additional_info: input.additional_info?.trim() || null,
        status: 'pending' as const,
        confirmed_appointment_date: null,
        assigned_lab_name: null,
        assigned_lab_address: null,
        assigned_lab_contact: null,
      };

      const makeLocalBooking = (): SoilTestBookingRecord => ({
        ...insertPayload,
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `booking-${Date.now()}`,
        additional_info: insertPayload.additional_info || '',
        admin_notes: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (!isSupabaseConfigured()) {
        const localRec = makeLocalBooking();
        const updated = [localRec, ...soilBookings];
        setSoilBookings(updated);
        writeLocalBookings(user.id, updated);
        setBookingsLocalFallback(true);
        setSavingBooking(false);
        return { data: localRec, error: null };
      }

      try {
        const { data, error } = await supabase
          .from('soil_test_bookings')
          .insert(insertPayload)
          .select('*')
          .single();

        if (error) {
          if (isTableMissingError(error.message, error.code)) {
            const localRec = makeLocalBooking();
            const updated = [localRec, ...soilBookings];
            setSoilBookings(updated);
            writeLocalBookings(user.id, updated);
            setBookingsLocalFallback(true);
            setSavingBooking(false);
            return { data: localRec, error: null };
          }
          setSavingBooking(false);
          return { data: null, error: new Error(error.message || 'Failed to submit booking request.') };
        }

        const saved: SoilTestBookingRecord = {
          id: data.id,
          booking_id: data.booking_id,
          user_id: data.user_id,
          full_name: data.full_name,
          mobile: data.mobile,
          farm_location: data.farm_location,
          preferred_date: data.preferred_date,
          additional_info: data.additional_info || '',
          status: data.status || 'pending',
          confirmed_appointment_date: data.confirmed_appointment_date || null,
          assigned_lab_name: data.assigned_lab_name || null,
          assigned_lab_address: data.assigned_lab_address || null,
          assigned_lab_contact: data.assigned_lab_contact || null,
          admin_notes: data.admin_notes || null,
          created_at: data.created_at,
          updated_at: data.updated_at,
        };

        const updated = [saved, ...soilBookings];
        setSoilBookings(updated);
        writeLocalBookings(user.id, updated);
        setBookingsLocalFallback(false);
        setSavingBooking(false);
        return { data: saved, error: null };
      } catch (err: any) {
        setSavingBooking(false);
        return {
          data: null,
          error: new Error(err?.message || 'Unexpected error while submitting booking request.'),
        };
      }
    },
    [user, soilBookings]
  );

  const cancelSoilBooking = useCallback(
    async (id: string): Promise<{ error: Error | null }> => {
      if (!user) return { error: new Error('User is not authenticated.') };

      const target = soilBookings.find((b) => b.id === id);
      if (!target) return { error: new Error('Booking request not found.') };
      if (target.status !== 'pending') {
        return { error: new Error('Only pending booking requests can be cancelled.') };
      }

      if (!isSupabaseConfigured() || bookingsLocalFallback) {
        const updated = soilBookings.map((b) =>
          b.id === id
            ? { ...b, status: 'cancelled' as const, updated_at: new Date().toISOString() }
            : b
        );
        setSoilBookings(updated);
        writeLocalBookings(user.id, updated);
        return { error: null };
      }

      try {
        const { error } = await supabase
          .from('soil_test_bookings')
          .update({ status: 'cancelled', updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('user_id', user.id)
          .eq('status', 'pending');

        if (error) {
          return { error: new Error(error.message || 'Unable to cancel booking request.') };
        }

        const updated = soilBookings.map((b) =>
          b.id === id
            ? { ...b, status: 'cancelled' as const, updated_at: new Date().toISOString() }
            : b
        );
        setSoilBookings(updated);
        writeLocalBookings(user.id, updated);
        return { error: null };
      } catch (err: any) {
        return { error: new Error(err?.message || 'Unexpected error while cancelling booking.') };
      }
    },
    [user, soilBookings, bookingsLocalFallback]
  );

  const latestSoilTest = soilTests.length > 0 ? soilTests[0] : null;

  return (
    <SoilContext.Provider
      value={{
        soilTests,
        latestSoilTest,
        loadingSoilTests,
        savingSoilTest,
        soilError,
        isLocalStorageFallback,
        refreshSoilTests,
        saveSoilTest,
        deleteSoilTest,
        soilBookings,
        loadingBookings,
        savingBooking,
        bookingError,
        refreshSoilBookings,
        createSoilBooking,
        cancelSoilBooking,
      }}
    >
      {children}
    </SoilContext.Provider>
  );
};

export const useSoil = (): SoilContextType => {
  const ctx = useContext(SoilContext);
  if (!ctx) {
    throw new Error('useSoil must be used within a SoilProvider');
  }
  return ctx;
};

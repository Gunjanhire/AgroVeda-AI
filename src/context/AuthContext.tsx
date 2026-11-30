import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured, getOAuthRedirectUrl } from '../lib/supabase';
import { FarmDetails } from '../types/farm';

export interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  mobile: string | null;
  avatar_url: string | null;
  provider: string | null;
  created_at?: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  farmDetails: FarmDetails | null;
  loading: boolean;
  loadingProfile: boolean;
  loadingFarmDetails: boolean;
  initialDataLoaded: boolean;
  authError: string | null;
  signInWithEmail: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName: string,
    mobile: string
  ) => Promise<{ error: AuthError | null; needsEmailConfirmation: boolean }>;
  signInWithGoogle: () => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
  clearAuthError: () => void;
  fetchProfile: (targetUser?: User | null) => Promise<UserProfile | null>;
  updateProfile: (updates: {
    full_name?: string;
    mobile?: string;
  }) => Promise<{ data: UserProfile | null; error: Error | null }>;
  refreshProfile: () => Promise<void>;
  fetchFarmDetails: (userId?: string) => Promise<FarmDetails | null>;
  updateFarmDetails: (
    details: Partial<FarmDetails>
  ) => Promise<{ data: FarmDetails | null; error: Error | null; isLocalFallback?: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [farmDetails, setFarmDetails] = useState<FarmDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(false);
  const [loadingFarmDetails, setLoadingFarmDetails] = useState<boolean>(false);
  const [initialDataLoaded, setInitialDataLoaded] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  /**
   * Fetches existing profile from public.profiles using the authenticated user's UUID.
   * If on returning login or fresh session, fetches existing record without inserting duplicates.
   * If profile was just created via database trigger, handles latency and ensures initial record.
   */
  const fetchProfile = async (targetUser?: User | null): Promise<UserProfile | null> => {
    const currentUser = targetUser !== undefined ? targetUser : user;
    if (!currentUser || !isSupabaseConfigured()) {
      setProfile(null);
      setLoadingProfile(false);
      return null;
    }

    setLoadingProfile(true);
    try {
      // 1. Fetch profile from public.profiles using authenticated user's UUID
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, mobile, avatar_url, provider, created_at')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (error) {
        console.error('[KrishiMitra Auth] Profile fetch error:', error.message);
        setLoadingProfile(false);
        return null;
      }

      if (data) {
        // Enrich any missing profile fields from user metadata (e.g. Google avatar or phone)
        const meta = currentUser.user_metadata || {};
        const missingMobile = !data.mobile && meta.mobile;
        const missingAvatar = !data.avatar_url && (meta.avatar_url || meta.picture);
        const missingName = !data.full_name && (meta.full_name || meta.name);
        const missingProvider = !data.provider;

        if (missingMobile || missingAvatar || missingName || missingProvider) {
          const enrichments: Partial<UserProfile> = {};
          if (missingMobile) enrichments.mobile = meta.mobile;
          if (missingAvatar) enrichments.avatar_url = meta.avatar_url || meta.picture;
          if (missingName) enrichments.full_name = meta.full_name || meta.name;
          if (missingProvider) {
            enrichments.provider =
              currentUser.app_metadata?.provider ||
              (currentUser.identities && currentUser.identities[0]?.provider) ||
              'email';
          }

          const { data: enrichedData } = await supabase
            .from('profiles')
            .update(enrichments)
            .eq('id', currentUser.id)
            .select('id, full_name, email, mobile, avatar_url, provider, created_at')
            .maybeSingle();

          const finalProfile = enrichedData || data;
          setProfile(finalProfile);
          setLoadingProfile(false);
          return finalProfile;
        }

        setProfile(data);
        setLoadingProfile(false);
        return data;
      }

      // 2. If profile is not found immediately, retry after a short delay to allow database trigger completion
      await new Promise((res) => setTimeout(res, 600));
      const { data: retryData } = await supabase
        .from('profiles')
        .select('id, full_name, email, mobile, avatar_url, provider, created_at')
        .eq('id', currentUser.id)
        .maybeSingle();

      if (retryData) {
        setProfile(retryData);
        setLoadingProfile(false);
        return retryData;
      }

      // 3. Fallback: If trigger did not run, create initial profile safely
      const meta = currentUser.user_metadata || {};
      const provider =
        currentUser.app_metadata?.provider ||
        (currentUser.identities && currentUser.identities[0]?.provider) ||
        'email';

      const initialProfile = {
        id: currentUser.id,
        full_name: meta.full_name || meta.name || '',
        email: currentUser.email || '',
        mobile: meta.mobile || '',
        avatar_url: meta.avatar_url || meta.picture || null,
        provider: provider,
      };

      const { data: insertedData, error: insertError } = await supabase
        .from('profiles')
        .insert(initialProfile)
        .select('id, full_name, email, mobile, avatar_url, provider, created_at')
        .maybeSingle();

      if (!insertError && insertedData) {
        setProfile(insertedData);
        setLoadingProfile(false);
        return insertedData;
      }

      setLoadingProfile(false);
      return null;
    } catch (err) {
      console.error('[KrishiMitra Auth] Unexpected error in fetchProfile:', err);
      setLoadingProfile(false);
      return null;
    }
  };

  /**
   * Updates the user's full_name and mobile number in public.profiles respecting RLS policies.
   */
  const updateProfile = async (updates: {
    full_name?: string;
    mobile?: string;
  }): Promise<{ data: UserProfile | null; error: Error | null }> => {
    if (!user) {
      return { data: null, error: new Error('User is not authenticated') };
    }

    setLoadingProfile(true);
    try {
      const payload: Record<string, string> = {};
      if (updates.full_name !== undefined) payload.full_name = updates.full_name.trim();
      if (updates.mobile !== undefined) payload.mobile = updates.mobile.trim();

      const { data, error } = await supabase
        .from('profiles')
        .update(payload)
        .eq('id', user.id)
        .select('id, full_name, email, mobile, avatar_url, provider, created_at')
        .single();

      if (error) {
        console.error('[KrishiMitra Auth] Profile update failed:', error.message);
        setLoadingProfile(false);
        return { data: null, error: new Error(error.message) };
      }

      // Synchronize metadata in Supabase auth user
      await supabase.auth
        .updateUser({
          data: payload,
        })
        .catch((err) => {
          console.warn('[KrishiMitra Auth] Metadata sync warning:', err);
        });

      setProfile(data);
      setLoadingProfile(false);
      return { data, error: null };
    } catch (err: any) {
      setLoadingProfile(false);
      return { data: null, error: err };
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user);
    }
  };

  /**
   * Fetches farm details for the authenticated user from public.farm_details.
   * If table has not been created yet in Postgres, transparently restores from local storage cache.
   */
  const fetchFarmDetails = async (userId?: string): Promise<FarmDetails | null> => {
    const targetId = userId || user?.id;
    if (!targetId || !isSupabaseConfigured()) {
      setFarmDetails(null);
      setLoadingFarmDetails(false);
      return null;
    }

    setLoadingFarmDetails(true);
    try {
      const { data, error } = await supabase
        .from('farm_details')
        .select('*')
        .eq('user_id', targetId)
        .maybeSingle();

      if (error) {
        console.warn('[KrishiMitra Auth] Note on farm_details fetch:', error.message);
        const cached = localStorage.getItem(`krishimitra_farm_${targetId}`);
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setFarmDetails(parsed);
            setLoadingFarmDetails(false);
            return parsed;
          } catch (e) {
            // ignore
          }
        }
        setLoadingFarmDetails(false);
        return null;
      }

      if (data) {
        setFarmDetails(data);
        localStorage.setItem(`krishimitra_farm_${targetId}`, JSON.stringify(data));
        setLoadingFarmDetails(false);
        return data;
      }

      // If empty from database, check local cache
      const cached = localStorage.getItem(`krishimitra_farm_${targetId}`);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setFarmDetails(parsed);
          setLoadingFarmDetails(false);
          return parsed;
        } catch (e) {
          // ignore
        }
      }

      setFarmDetails(null);
      setLoadingFarmDetails(false);
      return null;
    } catch (err) {
      console.error('[KrishiMitra Auth] Error in fetchFarmDetails:', err);
      setLoadingFarmDetails(false);
      return null;
    }
  };

  /**
   * Saves or updates the farmer's agricultural details in public.farm_details.
   * Enforces RLS with user_id = auth.uid().
   * Provides seamless local persistence if the table has not yet been provisioned in Supabase.
   */
  const updateFarmDetails = async (
    details: Partial<FarmDetails>
  ): Promise<{ data: FarmDetails | null; error: Error | null; isLocalFallback?: boolean }> => {
    if (!user) {
      return { data: null, error: new Error('User is not authenticated') };
    }

    setLoadingFarmDetails(true);
    const payload: FarmDetails = {
      user_id: user.id,
      state:
        details.state !== undefined
          ? details.state.trim()
          : farmDetails?.state || '',
      district:
        details.district !== undefined
          ? details.district.trim()
          : farmDetails?.district || '',
      village:
        details.village !== undefined
          ? details.village.trim()
          : farmDetails?.village || '',
      land_area:
        details.land_area !== undefined
          ? details.land_area
          : farmDetails?.land_area ?? 0,
      soil_type:
        details.soil_type?.trim() ||
        farmDetails?.soil_type ||
        'Alluvial Loam',
      irrigation_method:
        details.irrigation_method?.trim() ||
        farmDetails?.irrigation_method ||
        'Tube-well / Borewell',
      current_crops:
        details.current_crops !== undefined
          ? details.current_crops.trim()
          : farmDetails?.current_crops || '',
      farming_experience:
        details.farming_experience?.trim() ||
        farmDetails?.farming_experience ||
        '15 - 25 Years (Master Farmer)',
      updated_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase
        .from('farm_details')
        .upsert(payload, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.warn('[KrishiMitra Auth] Supabase farm_details upsert error (using local storage):', error.message);
        localStorage.setItem(`krishimitra_farm_${user.id}`, JSON.stringify(payload));
        setFarmDetails(payload);
        setLoadingFarmDetails(false);
        return { data: payload, error: null, isLocalFallback: true };
      }

      setFarmDetails(data);
      localStorage.setItem(`krishimitra_farm_${user.id}`, JSON.stringify(data));
      setLoadingFarmDetails(false);
      return { data, error: null, isLocalFallback: false };
    } catch (err: any) {
      console.warn('[KrishiMitra Auth] Failed to save to Supabase farm_details, cached locally:', err);
      localStorage.setItem(`krishimitra_farm_${user.id}`, JSON.stringify(payload));
      setFarmDetails(payload);
      setLoadingFarmDetails(false);
      return { data: payload, error: null, isLocalFallback: true };
    }
  };

  useEffect(() => {
    // 0. Detect and capture any visible OAuth errors returned in the URL hash or query
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const hashStr = window.location.hash.startsWith('#')
        ? window.location.hash.substring(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hashStr);

      const errorParam = searchParams.get('error') || hashParams.get('error');
      const errorDesc =
        searchParams.get('error_description') || hashParams.get('error_description');

      if (errorParam || errorDesc) {
        const rawMessage = errorDesc || errorParam || 'Google authentication failed. Please try again.';
        const cleanMessage = decodeURIComponent(rawMessage).replace(/\+/g, ' ');
        setAuthError(cleanMessage);

        // Strip the error hash/query from the browser bar while preserving the pathname
        const cleanUrl = `${window.location.origin}${window.location.pathname}#login`;
        window.history.replaceState(null, '', cleanUrl);
      }
    } catch (e) {
      console.warn('[KrishiMitra Auth] Failed to parse URL parameters:', e);
    }

    // If Supabase is not configured, complete initial loading immediately
    if (!isSupabaseConfigured()) {
      setInitialDataLoaded(true);
      setLoading(false);
      return;
    }

    // 1. Initial active session restoration (handles OAuth token exchange on callback)
    supabase.auth
      .getSession()
      .then(async ({ data: { session: activeSession }, error }) => {
        if (error) {
          console.error('[KrishiMitra Auth] Failed to fetch session:', error.message);
          setAuthError(error.message);
        }
        setSession(activeSession);
        const currentUser = activeSession?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          await Promise.all([
            fetchProfile(currentUser),
            fetchFarmDetails(currentUser.id),
          ]);
        } else {
          setProfile(null);
          setFarmDetails(null);
        }
        setInitialDataLoaded(true);
        setLoading(false);
      })
      .catch((err) => {
        console.error('[KrishiMitra Auth] Unexpected session error:', err);
        setInitialDataLoaded(true);
        setLoading(false);
      });

    // 2. Real-time auth state subscription
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      const currentUser = newSession?.user ?? null;
      setUser(currentUser);
      setLoading(false);

      if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'TOKEN_REFRESHED') {
        setAuthError(null);
        if (currentUser) {
          Promise.all([
            fetchProfile(currentUser),
            fetchFarmDetails(currentUser.id),
          ]).then(() => {
            setInitialDataLoaded(true);
          });
        }
        // Clean lingering OAuth parameters from address bar while preserving app pathname
        if (
          typeof window !== 'undefined' &&
          (window.location.search.includes('code=') || window.location.hash.includes('access_token'))
        ) {
          const cleanUrl = `${window.location.origin}${window.location.pathname}#dashboard`;
          window.history.replaceState(null, '', cleanUrl);
        }
      } else if (event === 'SIGNED_OUT') {
        setUser(null);
        setSession(null);
        setProfile(null);
        setFarmDetails(null);
        setInitialDataLoaded(false);
      }
    });

    // Clean up subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const clearAuthError = () => {
    setAuthError(null);
  };

  /**
   * Email and password sign-in.
   * On successful authentication, fetches existing profile from public.profiles without duplicate insert.
   */
  const signInWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { error };
      }

      setSession(data.session);
      setUser(data.user);
      if (data.user) {
        await Promise.all([
          fetchProfile(data.user),
          fetchFarmDetails(data.user.id),
        ]);
        setInitialDataLoaded(true);
      }
      return { error: null };
    } catch (err: any) {
      const message = err?.message || 'Failed to sign in. Please try again.';
      setAuthError(message);
      return { error: err };
    }
  };

  /**
   * New farmer registration with metadata.
   * Saves full_name and mobile in user metadata.
   * Profile is created in public.profiles through the automatic trigger or fetched on session start.
   */
  const signUpWithEmail = async (
    email: string,
    password: string,
    fullName: string,
    mobile: string
  ) => {
    setAuthError(null);
    try {
      const redirectUrl = getOAuthRedirectUrl();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            mobile: mobile.trim(),
            role: 'farmer',
          },
          emailRedirectTo: redirectUrl,
        },
      });

      if (error) {
        setAuthError(error.message);
        return { error, needsEmailConfirmation: false };
      }

      const needsEmailConfirmation = !data.session;
      if (data.session && data.user) {
        setSession(data.session);
        setUser(data.user);
        await Promise.all([
          fetchProfile(data.user),
          fetchFarmDetails(data.user.id),
        ]);
        setInitialDataLoaded(true);
      }

      return { error: null, needsEmailConfirmation };
    } catch (err: any) {
      const message = err?.message || 'Failed to register account. Please try again.';
      setAuthError(message);
      return { error: err, needsEmailConfirmation: false };
    }
  };

  /**
   * Google OAuth Sign-in / Registration.
   * Generates redirect URL preserving the current app pathname and query parameters.
   */
  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      const redirectUrl = getOAuthRedirectUrl();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        setAuthError(error.message);
        return { error };
      }

      return { error: null };
    } catch (err: any) {
      const message = err?.message || 'Failed to initialize Google authentication.';
      setAuthError(message);
      return { error: err };
    }
  };

  /**
   * Sign out current user and clear profile state
   */
  const signOut = async () => {
    try {
      if (user?.id) {
        sessionStorage.removeItem(`krishimitra_reminder_dismissed_${user.id}`);
      }
      const { error } = await supabase.auth.signOut();
      if (error) {
        setAuthError(error.message);
        return { error };
      }
      setUser(null);
      setSession(null);
      setProfile(null);
      setFarmDetails(null);
      setInitialDataLoaded(false);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        farmDetails,
        loading,
        loadingProfile,
        loadingFarmDetails,
        initialDataLoaded,
        authError,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
        clearAuthError,
        fetchProfile,
        updateProfile,
        refreshProfile,
        fetchFarmDetails,
        updateFarmDetails,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile, UserRole } from '../types';

interface SignUpOptions {
  full_name: string;
  phone?: string;
  preferred_language: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  signUp: (email: string, password: string, options: SignUpOptions) => Promise<{ error: AuthError | Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | Error | null }>;
  signInAsDemo: (role: UserRole) => void;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: AuthError | Error | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: AuthError | Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch user profile from database with RLS
  const fetchProfile = async (userId: string, userMetadata?: Record<string, unknown>) => {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        // Fallback to metadata if DB table trigger hasn't finished yet or table is pending migration
        if (userMetadata) {
          const fallbackProfile: UserProfile = {
            id: userId,
            full_name: (userMetadata.full_name as string) || 'Member',
            phone: (userMetadata.phone as string) || null,
            preferred_language: (userMetadata.preferred_language as string) || 'en',
            role: (userMetadata.role as UserRole) || 'pregnant_woman',
            is_approved: (userMetadata.role as UserRole) === 'pregnant_woman',
          };
          setProfile(fallbackProfile);
          return fallbackProfile;
        }
        return null;
      }

      setProfile(data as UserProfile);
      return data as UserProfile;
    } catch {
      return null;
    }
  };

  // Fallback synthetic profiles for demo / offline prototype mode
  const DEMO_PROFILES: Record<UserRole, UserProfile> = {
    pregnant_woman: {
      id: 'pat-demo-ananya-sharma',
      full_name: 'Ananya Sharma',
      phone: '+91 98765 43210',
      preferred_language: 'en',
      role: 'pregnant_woman',
      is_approved: true,
      created_at: new Date().toISOString(),
    },
    asha_worker: {
      id: 'asha-worker-demo-001',
      full_name: 'Laxmi Devi (ASHA Sector 4)',
      phone: '+91 91234 56789',
      preferred_language: 'hi',
      role: 'asha_worker',
      is_approved: true,
      created_at: new Date().toISOString(),
    },
    hospital_coordinator: {
      id: 'coord-dist-01',
      full_name: 'Dr. Priya Nair (Triage In-Charge)',
      phone: '+91 22 2600 0108',
      preferred_language: 'en',
      role: 'hospital_coordinator',
      is_approved: true,
      created_at: new Date().toISOString(),
    },
  };

  const signInAsDemo = (role: UserRole) => {
    const demoProfile = DEMO_PROFILES[role];
    const demoUser = {
      id: demoProfile.id,
      email: `${role}@maatrucare.demo`,
      app_metadata: {},
      user_metadata: {
        full_name: demoProfile.full_name,
        role: demoProfile.role,
      },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    } as unknown as User;

    setUser(demoUser);
    setProfile(demoProfile);
    try {
      sessionStorage.setItem('maatrucare_demo_role', role);
    } catch {
      // Storage unavailable
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      try {
        const savedRole = sessionStorage.getItem('maatrucare_demo_role') as UserRole | null;
        if (savedRole && DEMO_PROFILES[savedRole]) {
          signInAsDemo(savedRole);
        }
      } catch {
        // Storage unavailable
      }
      setLoading(false);
      return;
    }

    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id, session.user.user_metadata).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    // 2. Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ?? null);
      if (newSession?.user) {
        await fetchProfile(newSession.user.id, newSession.user.user_metadata);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, options: SignUpOptions) => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured. Please add credentials to .env file.') };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: options.full_name,
            phone: options.phone || null,
            preferred_language: options.preferred_language,
            role: options.role,
          },
        },
      });

      if (error) return { error };

      // If user was created and session established immediately
      if (data.user) {
        await fetchProfile(data.user.id, data.user.user_metadata);
      }

      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error('Signup failed') };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured. Please add credentials to .env file.') };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error };

      if (data.user) {
        await fetchProfile(data.user.id, data.user.user_metadata);
      }

      return { error: null };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error('Sign in failed') };
    }
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      sessionStorage.removeItem('maatrucare_demo_role');
    } catch {
      // Storage unavailable
    }
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const resetPassword = async (email: string) => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured.') };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      return { error };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error('Reset request failed') };
    }
  };

  const updatePassword = async (newPassword: string) => {
    if (!supabase) {
      return { error: new Error('Supabase is not configured.') };
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      return { error };
    } catch (err: unknown) {
      return { error: err instanceof Error ? err : new Error('Password update failed') };
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user.id, user.user_metadata);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signInAsDemo,
        signOut,
        resetPassword,
        updatePassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

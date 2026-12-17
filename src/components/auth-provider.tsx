"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const DEMO_COOKIE_NAME = "autogarage_demo";

function hasDemoCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split("; ")
    .some((cookie) => cookie === `${DEMO_COOKIE_NAME}=1`);
}

export interface AuthActionResult {
  error: Error | null;
  needsEmailConfirmation?: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  configured: boolean;
  isDemoSession: boolean;
  enterDemoMode: () => void;
  exitDemoMode: () => void;
  signUp: (email: string, password: string) => Promise<AuthActionResult>;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isDemoSession, setIsDemoSession] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(configured);

  useEffect(() => {
    const demoActive = hasDemoCookie();
    if (demoActive) {
      setIsDemoSession(true);
    }

    if (!configured) {
      return;
    }

    const supabase = createClient();
    let active = true;

    async function initSession() {
      try {
        const {
          data: { session: initialSession },
          error,
        } = await supabase.auth.getSession();

        if (!active) return;
        if (error) {
          setSession(null);
          setUser(null);
        } else {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
        }
      } catch {
        if (!active) return;
        setSession(null);
        setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        document.cookie = `${DEMO_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
        setIsDemoSession(false);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  const enterDemoMode = useCallback(() => {
    if (typeof document !== "undefined") {
      document.cookie = `${DEMO_COOKIE_NAME}=1; path=/; max-age=604800; SameSite=Lax`;
    }
    setIsDemoSession(true);
    setLoading(false);
  }, []);

  const exitDemoMode = useCallback(() => {
    if (typeof document !== "undefined") {
      document.cookie = `${DEMO_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    }
    setIsDemoSession(false);
  }, []);

  const signUp = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!configured) {
        return { error: new Error("Supabase není nakonfigurován.") };
      }
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });
        if (error) return { error };
        return {
          error: null,
          needsEmailConfirmation: !data.session,
        };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err
              : new Error("Registrace se nezdařila."),
        };
      }
    },
    [configured]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!configured) {
        return { error: new Error("Supabase není nakonfigurován.") };
      }
      try {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) return { error };
        return { error: null };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err
              : new Error("Přihlášení se nezdařilo."),
        };
      }
    },
    [configured]
  );

  const signOut = useCallback(async () => {
    exitDemoMode();
    if (!configured) return;
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // Lokální stav vyčistíme i při chybě sítě
    } finally {
      setSession(null);
      setUser(null);
    }
  }, [configured, exitDemoMode]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      loading,
      configured,
      isDemoSession,
      enterDemoMode,
      exitDemoMode,
      signUp,
      signIn,
      signOut,
    }),
    [
      user,
      session,
      loading,
      configured,
      isDemoSession,
      enterDemoMode,
      exitDemoMode,
      signUp,
      signIn,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth musí být použit uvnitř AuthProvider.");
  }
  return ctx;
}
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  onAuthStateChanged,
  signInWithCustomToken,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { httpsCallable } from "firebase/functions";
import { getFirebaseClient, isFirebaseConfigured } from "@/lib/firebase/client";
import { createQwhisperApiClient } from "@/lib/api/qwhisper-server";

export interface UserPlanState {
  hasAccess: boolean;
  planName: string;
  credits: number | null;
  isUnlimitedPlan: boolean;
  isLifetimePlan: boolean;
}

interface AuthContextValue {
  user: User | null;
  plan: UserPlanState | null;
  loading: boolean;
  configured: boolean;
  error: string | null;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOut: () => Promise<void>;
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  refreshPlan: () => Promise<void>;
  updateCredits: (credits: number) => void;
  apiClient: ReturnType<typeof createQwhisperApiClient>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [plan, setPlan] = useState<UserPlanState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const configured = isFirebaseConfigured();

  const getIdToken = useCallback(async (forceRefresh = false): Promise<string | null> => {
    const fb = getFirebaseClient();
    if (!fb || !fb.auth.currentUser) return null;
    return fb.auth.currentUser.getIdToken(forceRefresh);
  }, []);

  const updateCredits = useCallback((credits: number) => {
    setPlan((prev) => (prev ? { ...prev, credits } : prev));
  }, []);

  const refreshPlan = useCallback(async () => {
    const fb = getFirebaseClient();
    if (!fb || !fb.auth.currentUser) {
      setPlan(null);
      return;
    }
    try {
      const fn = httpsCallable<Record<string, never>, Partial<UserPlanState>>(
        fb.functions,
        "getOrInitUserPlan",
      );
      const res = await fn({});
      const d = res.data || {};
      setPlan({
        hasAccess: Boolean(d.hasAccess),
        planName: String(d.planName || "Free"),
        credits: typeof d.credits === "number" ? d.credits : null,
        isUnlimitedPlan: Boolean(d.isUnlimitedPlan),
        isLifetimePlan: Boolean(d.isLifetimePlan),
      });
    } catch {
      // Non-fatal: server endpoints enforce plan/credits authoritatively
    }
  }, []);

  const apiClient = useMemo(
    () =>
      createQwhisperApiClient({
        getIdToken,
        onBalance: updateCredits,
      }),
    [getIdToken, updateCredits],
  );

  useEffect(() => {
    const fb = getFirebaseClient();
    if (!fb) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(fb.auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        void refreshPlan();
      } else {
        setPlan(null);
      }
    });

    // Support authenticated desktop-to-web handoff (?t=<customToken>)
    const params = new URLSearchParams(window.location.search);
    const customToken = params.get("t");
    if (customToken) {
      signInWithCustomToken(fb.auth, customToken)
        .then(() => {
          params.delete("t");
          const query = params.toString();
          const cleanUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
          window.history.replaceState({}, "", cleanUrl);
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "Sign-in link expired or invalid.");
        });
    }

    return () => unsubscribe();
  }, [refreshPlan]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setError(null);
    const fb = getFirebaseClient();
    if (!fb) {
      setError("Firebase is not configured yet. Add NEXT_PUBLIC_FIREBASE_* values in .env.local.");
      return false;
    }
    try {
      await signInWithPopup(fb.auth, fb.googleProvider);
      setAuthModalOpen(false);
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
      return false;
    }
  }, []);

  const signOut = useCallback(async () => {
    const fb = getFirebaseClient();
    if (!fb) return;
    await firebaseSignOut(fb.auth);
    setPlan(null);
  }, []);

  const openAuthModal = useCallback(() => {
    setError(null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => setAuthModalOpen(false), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      plan,
      loading,
      configured,
      error,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signOut,
      getIdToken,
      refreshPlan,
      updateCredits,
      apiClient,
    }),
    [
      user,
      plan,
      loading,
      configured,
      error,
      authModalOpen,
      openAuthModal,
      closeAuthModal,
      signInWithGoogle,
      signOut,
      getIdToken,
      refreshPlan,
      updateCredits,
      apiClient,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

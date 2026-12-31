"use client";

import { useEffect } from "react";
import { AlertCircle, X } from "lucide-react";
import { useAuth } from "@/modules/auth/AuthContext";

export function AuthModal() {
  const { authModalOpen, closeAuthModal, signInWithGoogle, configured, error } = useAuth();

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="qw-pop-in relative w-full max-w-[400px] rounded-[20px] border border-[var(--qw-border-subtle)] bg-[var(--qw-surface-elevated)] p-6 shadow-2xl">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign-in dialog"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[var(--qw-ink-3)] transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <img
          src="/assets/qwhisper-logo.webp"
          alt="Qwhisper"
          className="mb-4 h-8 w-auto object-contain"
        />

        <h2 id="auth-modal-title" className="text-lg font-bold text-white">
          Sign in to Qwhisper
        </h2>
        <p className="mt-1.5 text-sm text-[var(--qw-ink-3)]">
          Use the same Google account as Qwhisper Desktop to access live answers, voice transcription, and your credits.
        </p>

        {!configured ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Add <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_FIREBASE_*</code> keys in{" "}
              <code className="rounded bg-black/30 px-1">.env.local</code> (see{" "}
              <code className="rounded bg-black/30 px-1">.env.example</code>) to enable sign-in and live API calls.
            </span>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="qw-btn-primary mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
        >
          Continue with Google
        </button>
      </div>
    </div>
  );
}

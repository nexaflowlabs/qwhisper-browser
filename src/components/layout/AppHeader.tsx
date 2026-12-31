"use client";

import Link from "next/link";
import { Download, History, LogOut, User } from "lucide-react";
import { DOWNLOAD_URL } from "@/config/site";
import { useAuth } from "@/modules/auth/AuthContext";

export function AppHeader() {
  const { user, plan, openAuthModal, signOut } = useAuth();

  return (
    <header className="qw-safe-top flex shrink-0 items-center justify-between gap-2 border-b border-[var(--qw-border-subtle)] bg-[var(--qw-surface)] px-4 py-3 sm:px-6">
      <Link href="/dashboard/" className="flex shrink-0 items-center focus:outline-none">
        <img
          src="/assets/qwhisper-logo.webp"
          alt="Qwhisper"
          className="h-8 w-auto object-contain sm:h-9"
        />
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/history/"
          className="flex items-center gap-1.5 rounded-lg border border-[var(--qw-border-subtle)] bg-[var(--qw-tile-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--qw-ink-2)] transition hover:border-[var(--qw-border-hover)] hover:text-white sm:px-3"
          aria-label="Session History"
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">History</span>
        </Link>

        {user ? (
          <div className="flex items-center gap-1.5 rounded-lg border border-[var(--qw-border-subtle)] bg-[var(--qw-tile-bg)] px-2.5 py-1.5 text-xs">
            <User className="h-3.5 w-3.5 text-[var(--qw-accent-soft)]" />
            <span className="hidden max-w-[110px] truncate text-[var(--qw-ink-2)] sm:inline">
              {user.displayName || user.email?.split("@")[0] || "Account"}
            </span>
            {plan && typeof plan.credits === "number" ? (
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-[var(--qw-accent-soft)]">
                {plan.credits} cr
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => void signOut()}
              className="ml-0.5 text-[var(--qw-ink-3)] transition hover:text-white"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={openAuthModal}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--qw-border-subtle)] bg-[var(--qw-tile-bg)] px-3 py-1.5 text-xs font-medium text-[var(--qw-ink-2)] transition hover:border-[var(--qw-border-hover)] hover:text-white"
          >
            Sign in
          </button>
        )}

        <a
          href={DOWNLOAD_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="qw-btn-primary hidden items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold sm:inline-flex"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Get desktop app</span>
        </a>
      </div>
    </header>
  );
}

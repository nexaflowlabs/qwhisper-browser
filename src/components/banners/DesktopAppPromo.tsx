"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { DOWNLOAD_URL } from "@/config/site";
import { useCopyLink } from "@/lib/device";

const DISMISS_STORAGE_KEY = "qwhisper-desktop-promo-dismissed";

export function useDesktopAppPromo() {
  const [hydrated, setHydrated] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [justDismissed, setJustDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(DISMISS_STORAGE_KEY) === "1");
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
    setJustDismissed(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  }, []);

  return { hydrated, dismissed, justDismissed, dismiss };
}

interface DesktopAppActionButtonProps {
  isCompatible: boolean;
  className?: string;
}

function DesktopAppActionButton({
  isCompatible,
  className = "",
}: DesktopAppActionButtonProps) {
  const { copied, copy } = useCopyLink(DOWNLOAD_URL);

  if (isCompatible) {
    return (
      <a
        href={DOWNLOAD_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`qw-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold ${className}`}
      >
        <Download className="h-3.5 w-3.5 shrink-0" />
        <span>Install</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={`qw-btn-primary inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold ${
        copied ? "qw-btn-copied" : ""
      } ${className}`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 shrink-0" />
          <span>Copy link</span>
        </>
      )}
    </button>
  );
}

interface DesktopAppToastProps {
  isCompatible: boolean;
  visible: boolean;
  onDismiss: () => void;
}

export function DesktopAppToast({
  isCompatible,
  visible,
  onDismiss,
}: DesktopAppToastProps) {
  return (
    <div
      className={`qw-toast-layer fixed bottom-0 left-0 right-0 z-40 px-2.5 pt-1 pb-[max(10px,env(safe-area-inset-bottom))] sm:px-4 sm:pb-[max(12px,env(safe-area-inset-bottom))] ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[115%] opacity-0"
      }`}
      role="region"
      aria-label="Download Qwhisper Desktop"
      aria-hidden={!visible}
    >
      <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--qw-border-hover)] bg-[var(--qw-surface-elevated)] shadow-[0_-6px_28px_rgba(0,0,0,0.52),0_12px_32px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-3.5">
          <img
            src="/icons/icon.png"
            alt="Qwhisper"
            className="h-8 w-8 shrink-0 rounded-lg object-cover sm:h-9 sm:w-9"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="whitespace-nowrap text-sm font-semibold text-white">
                Qwhisper Desktop
              </span>
              <span className="hidden shrink-0 rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-2 py-0.5 text-xs font-medium text-[var(--qw-accent-soft)] sm:inline-flex">
                macOS &amp; Windows
              </span>
            </div>
            <p className="hidden whitespace-nowrap text-xs text-[var(--qw-ink-3)] sm:block">
              Stealth overlay, system audio &amp; shortcuts.
            </p>
            <p className="truncate text-xs text-[var(--qw-ink-3)] sm:hidden">
              Also on macOS &amp; Windows
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <DesktopAppActionButton isCompatible={isCompatible} />

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss desktop app banner and move to bottom"
              title="Dismiss and move to bottom of page"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-[var(--qw-ink-2)] transition hover:bg-white/[0.14] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DesktopAppSectionProps {
  isCompatible: boolean;
  pulse?: boolean;
}

export function DesktopAppSection({
  isCompatible,
  pulse = false,
}: DesktopAppSectionProps) {
  return (
    <section
      aria-label="Qwhisper Desktop download"
      className={`mt-6 rounded-2xl border border-[var(--qw-border-subtle)] bg-[var(--qw-surface)] p-4 shadow-[0_4px_18px_rgba(0,0,0,0.28)] sm:p-5 ${
        pulse ? "qw-dock-pulse" : ""
      }`}
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-3.5">
          <img
            src="/icons/icon.png"
            alt="Qwhisper"
            className="h-10 w-10 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-white">Qwhisper Desktop</h3>
              <span className="rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-2 py-0.5 text-xs font-medium text-[var(--qw-accent-soft)]">
                macOS &amp; Windows
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--qw-ink-3)]">
              Stealth overlay, system audio &amp; global shortcuts.
            </p>
          </div>
        </div>

        <DesktopAppActionButton
          isCompatible={isCompatible}
          className="w-full justify-center sm:w-auto sm:px-4"
        />
      </div>
    </section>
  );
}

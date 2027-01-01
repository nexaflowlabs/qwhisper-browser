"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface NavigatorUADataLike {
  mobile?: boolean;
  platform?: string;
}

type NavigatorWithUAData = Navigator & {
  userAgentData?: NavigatorUADataLike;
};

/**
 * Returns true only when running on a macOS or Windows desktop/laptop device
 * capable of installing Qwhisper Desktop. Mobile devices (iOS, iPadOS, Android)
 * and unsupported desktop OSes (Linux, ChromeOS) return false.
 */
export function isDesktopInstallCompatible(): boolean {
  if (typeof navigator === "undefined") return false;

  const nav = navigator as NavigatorWithUAData;
  const uaData = nav.userAgentData;
  if (uaData) {
    if (uaData.mobile) return false;
    const platform = (uaData.platform || "").toLowerCase();
    if (platform.includes("mac") || platform.includes("win")) {
      return true;
    }
    if (platform) return false;
  }

  const ua = (nav.userAgent || "").toLowerCase();
  const platform = (nav.platform || "").toLowerCase();

  // Exclude mobile phones, tablets, and iPadOS masquerading as desktop Macintosh
  if (
    /android|iphone|ipod|ipad|mobile|blackberry|iemobile|opera mini|cros/.test(ua) ||
    (platform.includes("mac") && nav.maxTouchPoints > 1)
  ) {
    return false;
  }

  return (
    platform.includes("mac") ||
    platform.includes("win") ||
    ua.includes("macintosh") ||
    ua.includes("mac os x") ||
    ua.includes("windows")
  );
}

/**
 * React hook returning true (macOS/Windows), false (mobile/unsupported OS),
 * or null while hydrating on the client.
 */
export function useIsDesktopInstallCompatible(): boolean | null {
  const [compatible, setCompatible] = useState<boolean | null>(null);

  useEffect(() => {
    setCompatible(isDesktopInstallCompatible());
  }, []);

  return compatible;
}

/**
 * Copies text using the async Clipboard API with a textarea fallback for older
 * mobile webviews and non-secure contexts.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to legacy fallback
    }
  }

  if (typeof document === "undefined") return false;

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Small reusable hook to copy a URL and briefly expose a confirmation state.
 */
export function useCopyLink(url: string, resetMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback(async () => {
    await copyTextToClipboard(url);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), resetMs);
  }, [url, resetMs]);

  return { copied, copy };
}

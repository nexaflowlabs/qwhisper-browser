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

export type QwhisperTheme = "oceanic" | "emerald" | "amber";

const THEME_STORAGE_KEY = "qwhisper-browser-theme";
const VALID_THEMES = new Set<QwhisperTheme>(["oceanic", "emerald", "amber"]);

interface ThemeContextValue {
  theme: QwhisperTheme;
  setTheme: (theme: QwhisperTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<QwhisperTheme>("oceanic");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as QwhisperTheme | null;
      if (saved && VALID_THEMES.has(saved)) {
        setThemeState(saved);
        document.documentElement.setAttribute("data-qw-theme", saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTheme = useCallback((next: QwhisperTheme) => {
    setThemeState(next);
    document.documentElement.setAttribute("data-qw-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }
  return ctx;
}

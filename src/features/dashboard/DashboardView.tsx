"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Headset,
  Keyboard,
  Mic,
} from "lucide-react";
import { getVisibleTools, type ToolDefinition } from "@/config/tools";
import {
  DesktopAppSection,
  DesktopAppToast,
  useDesktopAppPromo,
} from "@/components/banners/DesktopAppPromo";
import { AppHeader } from "@/components/layout/AppHeader";
import { DesktopOnlyModal } from "@/components/modals/DesktopOnlyModal";
import { useIsDesktopInstallCompatible } from "@/lib/device";
import { useTheme, type QwhisperTheme } from "@/modules/theme/ThemeContext";

const ICON_MAP = {
  headset: Headset,
  "file-text": FileText,
  mic: Mic,
  keyboard: Keyboard,
  "clipboard-check": ClipboardCheck,
} as const;

const THEME_OPTIONS: Array<{ id: QwhisperTheme; label: string; dot: string }> = [
  { id: "oceanic", label: "Oceanic", dot: "bg-[#06b6d4]" },
  { id: "emerald", label: "Emerald", dot: "bg-[#10b981]" },
  { id: "amber", label: "Amber", dot: "bg-[#f59e0b]" },
];

export function DashboardView() {
  const { theme, setTheme } = useTheme();
  const [selectedDesktopTool, setSelectedDesktopTool] = useState<ToolDefinition | null>(null);
  const isDesktopCompatible = useIsDesktopInstallCompatible();
  const { hydrated, dismissed, justDismissed, dismiss } = useDesktopAppPromo();
  const ready = hydrated && isDesktopCompatible !== null;
  const showToast = ready && !dismissed;

  const visibleTools = getVisibleTools();
  const heroTool = visibleTools.find((t) => t.id === "assistant");
  const secondaryBrowserTools = visibleTools.filter(
    (t) => t.runtime === "browser" && t.id !== "assistant",
  );
  const desktopOnlyTools = visibleTools.filter((t) => t.runtime === "desktop-only");

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--qw-bg)]">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Good afternoon
          </h1>
          <p className="mt-1 text-sm text-[var(--qw-ink-3)]">
            What do you want to do today?
          </p>
        </div>

        {/* Desktop 2-column hero layout */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:mt-6 lg:grid-cols-[1.25fr_1fr]">
          {heroTool ? (
            <section className="qw-hero-card flex min-w-0 flex-col justify-between rounded-[20px] p-5 sm:p-7">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                  <div className="qw-icon-badge flex h-11 w-11 items-center justify-center rounded-xl sm:h-12 sm:w-12">
                    <Headset className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <span className="rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-3 py-1 text-xs font-medium text-[var(--qw-accent-soft)]">
                    Works in your browser
                  </span>
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:mt-5 sm:text-3xl">
                  {heroTool.title}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--qw-ink-3)]">
                  Real-time answers while your interview, meeting, or sales call unfolds. Built to match Qwhisper Desktop.
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--qw-ink-2)] sm:mt-5">
                  <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1">
                    Manual Mode
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1">
                    Voice + Text
                  </span>
                  <span className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1">
                    Mobile Ready
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
                <Link
                  href="/live/"
                  className="qw-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold sm:w-auto sm:py-2.5"
                >
                  <span>Start</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[var(--qw-ink-4)]">
                  Interview, sales call, meeting, or custom setup
                </span>
              </div>
            </section>
          ) : null}

          {/* Right column on desktop / grouped iOS-style lists on mobile */}
          <div className="flex min-w-0 flex-col gap-5 lg:gap-3">
            {secondaryBrowserTools.length > 0 ? (
              <div className="min-w-0">
                <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-[var(--qw-ink-4)] lg:hidden">
                  Also on your phone
                </div>
                <div className="qw-mobile-group lg:flex lg:flex-col lg:gap-3 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
                  {secondaryBrowserTools.map((tool) => {
                    const Icon = ICON_MAP[tool.icon] ?? ClipboardCheck;
                    return (
                      <Link
                        key={tool.id}
                        href={tool.href ?? "/dashboard/"}
                        className="qw-mobile-row flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition hover:bg-white/[0.04] lg:rounded-2xl lg:border lg:border-[var(--qw-border-subtle)] lg:bg-[var(--qw-tile-bg)] lg:p-4 lg:shadow-[0_4px_16px_rgba(0,0,0,0.28)] lg:hover:border-[var(--qw-border-hover)] lg:hover:bg-[var(--qw-tile-hover)]"
                      >
                        <div className="qw-icon-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:h-11 lg:w-11">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white">{tool.title}</span>
                            <span className="rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-2 py-0.5 text-xs font-medium text-[var(--qw-accent-soft)]">
                              Works here
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs text-[var(--qw-ink-3)]">
                            {tool.description}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--qw-ink-4)]" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {desktopOnlyTools.length > 0 ? (
              <div className="min-w-0">
                <div className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-[var(--qw-ink-4)] lg:hidden">
                  On your computer
                </div>
                <div className="qw-mobile-group lg:flex lg:flex-col lg:gap-3 lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent">
                  {desktopOnlyTools.map((tool) => {
                    const Icon = ICON_MAP[tool.icon] ?? FileText;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => setSelectedDesktopTool(tool)}
                        className="qw-mobile-row flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition hover:bg-white/[0.04] lg:rounded-2xl lg:border lg:border-[var(--qw-border-subtle)] lg:bg-[var(--qw-tile-bg)] lg:p-4 lg:shadow-[0_4px_16px_rgba(0,0,0,0.28)] lg:hover:border-[var(--qw-border-hover)] lg:hover:bg-[var(--qw-tile-hover)]"
                      >
                        <div className="qw-icon-badge flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:h-11 lg:w-11">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white">{tool.title}</span>
                            <span className="rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-xs text-[var(--qw-ink-3)]">
                              Desktop app
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-xs text-[var(--qw-ink-3)]">
                            {tool.description}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[var(--qw-ink-4)]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Docked desktop app section shown after the toast is dismissed */}
        {ready && dismissed ? (
          <DesktopAppSection
            isCompatible={isDesktopCompatible}
            pulse={justDismissed}
          />
        ) : null}

        {/* Footer theme selector matching Qwhisper Desktop welcome screen */}
        <footer className="qw-safe-bottom mt-auto flex flex-wrap items-center justify-between gap-3 pb-4 pt-8 text-xs text-[var(--qw-ink-4)]">
          <span>Qwhisper Web Companion</span>
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Theme">
            <span>Theme:</span>
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition ${
                  theme === opt.id
                    ? "border-[var(--qw-border-hover)] bg-white/10 text-white"
                    : "border-white/10 text-[var(--qw-ink-3)] hover:border-white/25 hover:text-white"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </footer>

        {/* Bottom spacer while the persistent toast is visible so content is never covered */}
        <div
          aria-hidden="true"
          className={`shrink-0 transition-[height] duration-300 ${
            showToast ? "h-16 sm:h-[68px]" : "h-0"
          }`}
        />
      </main>

      {ready ? (
        <DesktopAppToast
          isCompatible={isDesktopCompatible}
          visible={showToast}
          onDismiss={dismiss}
        />
      ) : null}

      <DesktopOnlyModal
        tool={selectedDesktopTool}
        onClose={() => setSelectedDesktopTool(null)}
      />
    </div>
  );
}

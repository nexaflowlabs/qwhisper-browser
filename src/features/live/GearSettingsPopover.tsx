"use client";

import Link from "next/link";
import { History } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  type FontScale,
  type LongReplyMode,
  type ReplyDepth,
} from "@/config/prompts";
import { useTheme, type QwhisperTheme } from "@/modules/theme/ThemeContext";

interface GearSettingsPopoverProps {
  open: boolean;
  onClose: () => void;
  depth: ReplyDepth;
  onDepthChange: (depth: ReplyDepth) => void;
  fontScale: FontScale;
  onFontScaleChange: (scale: FontScale) => void;
  languageCode: string;
  onLanguageChange: (code: string) => void;
  longReplyMode: LongReplyMode;
  onLongReplyModeChange: (mode: LongReplyMode) => void;
  historyCount: number;
}

const DEPTH_OPTIONS: Array<{ id: ReplyDepth; label: string }> = [
  { id: "brief", label: "Brief" },
  { id: "balanced", label: "Balanced" },
  { id: "deep", label: "Deep" },
];

const FONT_OPTIONS: Array<{ id: FontScale; label: string }> = [
  { id: "small", label: "Small" },
  { id: "balanced", label: "Balanced" },
  { id: "bold", label: "Bold" },
];

const LONG_REPLY_OPTIONS: Array<{ id: LongReplyMode; label: string }> = [
  { id: "full", label: "Full view" },
  { id: "fold", label: "5-line fold" },
];

const THEME_DOTS: Array<{ id: QwhisperTheme; label: string; color: string }> = [
  { id: "oceanic", label: "Oceanic", color: "bg-[#06b6d4]" },
  { id: "emerald", label: "Emerald", color: "bg-[#10b981]" },
  { id: "amber", label: "Amber", color: "bg-[#f59e0b]" },
];

export function GearSettingsPopover({
  open,
  onClose,
  depth,
  onDepthChange,
  fontScale,
  onFontScaleChange,
  languageCode,
  onLanguageChange,
  longReplyMode,
  onLongReplyModeChange,
  historyCount,
}: GearSettingsPopoverProps) {
  const { theme, setTheme } = useTheme();

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-20 bg-black/30"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="qw-qs-menu qw-pop-in absolute right-2 top-[58px] z-30 w-[min(300px,calc(100%-16px))] p-3.5 text-xs"
        role="menu"
        aria-label="Quick settings"
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-white/10 pb-2">
          <span className="font-semibold text-white">Settings</span>
          <span className="rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 text-[var(--qw-ink-3)]">
            Manual mode
          </span>
        </div>

        {/* Reply Depth */}
        <div className="mb-3">
          <div className="mb-1.5 text-[var(--qw-ink-3)]">Reply depth</div>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/10 bg-[#0b0c10] p-0.5">
            {DEPTH_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onDepthChange(opt.id)}
                className={`rounded-md border py-1.5 font-medium transition ${
                  depth === opt.id
                    ? "qw-seg-active"
                    : "border-transparent text-[var(--qw-ink-3)] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Font Scale */}
        <div className="mb-3">
          <div className="mb-1.5 text-[var(--qw-ink-3)]">Font scale</div>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-white/10 bg-[#0b0c10] p-0.5">
            {FONT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onFontScaleChange(opt.id)}
                className={`rounded-md border py-1.5 font-medium transition ${
                  fontScale === opt.id
                    ? "qw-seg-active"
                    : "border-transparent text-[var(--qw-ink-3)] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <label htmlFor="qw-qs-lang" className="text-[var(--qw-ink-3)]">
            Language
          </label>
          <select
            id="qw-qs-lang"
            value={languageCode}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="rounded-lg border border-white/12 bg-[#0b0c10] px-2.5 py-1.5 text-xs font-medium text-white focus:border-[var(--qw-accent-bright)] focus:outline-none"
          >
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#101217]">
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        {/* Long Replies */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[var(--qw-ink-3)]">Long replies</span>
          <div className="flex gap-1 rounded-lg border border-white/10 bg-[#0b0c10] p-0.5">
            {LONG_REPLY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onLongReplyModeChange(opt.id)}
                className={`rounded-md border px-2 py-1 font-medium transition ${
                  longReplyMode === opt.id
                    ? "qw-seg-active"
                    : "border-transparent text-[var(--qw-ink-3)] hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-[var(--qw-ink-3)]">Theme</span>
          <div className="flex items-center gap-1.5">
            {THEME_DOTS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-label={opt.label}
                title={opt.label}
                onClick={() => setTheme(opt.id)}
                className={`h-5 w-5 rounded-full ${opt.color} ring-2 transition ${
                  theme === opt.id ? "ring-white" : "opacity-65 ring-transparent"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Session History inside popover */}
        <Link
          href="/history/"
          onClick={onClose}
          className="flex w-full items-center justify-between rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 font-medium text-white transition hover:bg-white/10"
        >
          <span className="flex items-center gap-2">
            <History className="h-3.5 w-3.5" />
            <span>Session History</span>
          </span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-[var(--qw-ink-2)]">
            {historyCount}
          </span>
        </Link>
      </div>
    </>
  );
}

"use client";

import { useEffect } from "react";
import {
  Check,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Headset,
  Keyboard,
  Mic,
  X,
} from "lucide-react";
import { DOWNLOAD_URL } from "@/config/site";
import type { ToolDefinition } from "@/config/tools";
import { useCopyLink, useIsDesktopInstallCompatible } from "@/lib/device";

const ICON_MAP = {
  headset: Headset,
  "file-text": FileText,
  mic: Mic,
  keyboard: Keyboard,
  "clipboard-check": ClipboardCheck,
} as const;

interface DesktopOnlyModalProps {
  tool: ToolDefinition | null;
  onClose: () => void;
}

export function DesktopOnlyModal({ tool, onClose }: DesktopOnlyModalProps) {
  const isCompatible = useIsDesktopInstallCompatible();
  const { copied, copy } = useCopyLink(DOWNLOAD_URL);
  const displayUrl = DOWNLOAD_URL.replace(/^https?:\/\//, "");

  useEffect(() => {
    if (!tool) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [tool, onClose]);

  if (!tool) return null;
  const Icon = ICON_MAP[tool.icon] ?? Download;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="desktop-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="qw-pop-in relative w-full max-w-[440px] rounded-[20px] border border-[var(--qw-border-subtle)] bg-[var(--qw-surface-elevated)] p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[var(--qw-ink-3)] transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="qw-icon-badge mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
          <Icon className="h-5 w-5" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h3 id="desktop-modal-title" className="text-lg font-bold text-white">
            {tool.title}
          </h3>
          <span className="rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-2.5 py-0.5 text-xs font-medium text-[var(--qw-accent-soft)]">
            Desktop app
          </span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[var(--qw-ink-3)]">
          {tool.description}
        </p>

        {tool.modalHighlights?.length ? (
          <ul className="mt-4 space-y-2.5 text-sm text-[var(--qw-ink-2)]">
            {tool.modalHighlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--qw-accent)]/20 text-[var(--qw-accent-soft)]">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {isCompatible ? (
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="qw-btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
          >
            <Download className="h-4 w-4" />
            <span>Install Qwhisper Desktop</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => void copy()}
            className={`qw-btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
              copied ? "qw-btn-copied" : ""
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.5} />
                <span>Link copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy download link</span>
              </>
            )}
          </button>
        )}

        <p className="mt-3 text-center text-xs text-[var(--qw-ink-4)]">
          macOS &amp; Windows ·{" "}
          <span className="text-[var(--qw-accent-soft)]">{displayUrl}</span>
        </p>
      </div>
    </div>
  );
}

import { FEATURE_FLAGS, type FeatureFlagKey } from "./feature-flags";

export type ToolRuntime = "browser" | "desktop-only";

export type ToolDefinition = {
  id: string;
  flag: FeatureFlagKey;
  title: string;
  description: string;
  runtime: ToolRuntime;
  badge?: string;
  href?: string;
  icon: "headset" | "file-text" | "mic" | "keyboard" | "clipboard-check";
  modalHighlights?: string[];
  desktopOnlyNote?: string;
};

/**
 * Tool catalog synced with currently enabled Qwhisper Desktop features.
 * Excluded (disabled in Qwhisper Desktop): Add a Friend, Lip Sync, Remote Desktop Access,
 * AI Feast, Ultra CV, Mock Interview.
 */
export const TOOLS: readonly ToolDefinition[] = [
  {
    id: "assistant",
    flag: "assistant",
    title: "Qwhisper Live",
    description: "Real-time AI wingman for interviews, meetings, and calls.",
    runtime: "browser",
    badge: "Works in browser",
    href: "/live/",
    icon: "headset",
    desktopOnlyNote:
      "Desktop app adds stealth screen-share hiding, click-through overlay, global shortcuts, and system audio capture.",
  },
  {
    id: "notetaker",
    flag: "notetaker",
    title: "Smart Notes",
    description: "Instant meeting recaps, summaries, and full transcripts.",
    runtime: "desktop-only",
    badge: "Desktop app",
    icon: "file-text",
    modalHighlights: [
      "Records meeting audio without a bot joining the call.",
      "Generates summaries, key points, action items, and transcripts.",
      "Listen back anytime inside Qwhisper Desktop.",
    ],
  },
  {
    id: "dictation",
    flag: "dictation",
    title: "Qwhisper Voice",
    description: "Speak and type anywhere across every desktop app.",
    runtime: "desktop-only",
    badge: "Desktop app",
    icon: "mic",
    modalHighlights: [
      "Start and stop with a single global shortcut.",
      "Works in any text box — email, Slack, docs, or code.",
      "Polishes grammar and punctuation as you speak.",
    ],
  },
  {
    id: "ghost-typing",
    flag: "ghostTyping",
    title: "Auto Type",
    description: "Instant smart replies typed naturally in any app.",
    runtime: "desktop-only",
    badge: "Desktop app",
    icon: "keyboard",
    modalHighlights: [
      "Types text character by character at natural speed.",
      "Pause, resume, or stop automatically when switching apps.",
      "Requires OS-level keyboard injection from the desktop app.",
    ],
  },
  {
    id: "tests",
    flag: "tests",
    title: "Qwhisper for Tests",
    description: "Answers online tests and coding assessments.",
    runtime: "browser",
    badge: "Works in browser",
    href: "/tests/",
    icon: "clipboard-check",
    desktopOnlyNote:
      "On desktop, capture questions directly with global screenshot shortcuts and Hide Mode.",
  },
];

export function getVisibleTools(): ToolDefinition[] {
  return TOOLS.filter((tool) => {
    if (!FEATURE_FLAGS[tool.flag]) return false;
    if (tool.id === "tests" && !FEATURE_FLAGS.welcomeExtraPrimaryTools) return false;
    return true;
  });
}

export type CallTypeId = "interview" | "sales" | "meeting" | "custom";
export type ReplyDepth = "brief" | "balanced" | "deep";
export type FontScale = "small" | "balanced" | "bold";
export type LongReplyMode = "full" | "fold";

export interface CallTypeConfig {
  id: CallTypeId;
  title: string;
  description: string;
  field1Label: string;
  field1Placeholder: string;
  field2Label: string;
  field2Placeholder: string;
}

export const CALL_TYPES: readonly CallTypeConfig[] = [
  {
    id: "interview",
    title: "Interview",
    description: "Real-time help for technical & behavioral rounds",
    field1Label: "Resume / Profile *",
    field1Placeholder: "Paste your resume highlights, skills, and key achievements…",
    field2Label: "Target Role (Optional)",
    field2Placeholder: "e.g., Senior Frontend Engineer",
  },
  {
    id: "sales",
    title: "Sales Call",
    description: "Handle objections and pitch points live",
    field1Label: "Sales Script / Context *",
    field1Placeholder: "Product value prop, pricing tiers, key objections…",
    field2Label: "Prospect Info (Optional)",
    field2Placeholder: "e.g., VP Engineering, Series B SaaS",
  },
  {
    id: "meeting",
    title: "Meeting",
    description: "Stay sharp across standups & reviews",
    field1Label: "Meeting Agenda / Context *",
    field1Placeholder: "Topics, goals, background notes…",
    field2Label: "Additional Details (Optional)",
    field2Placeholder: "e.g., Q1 architecture review",
  },
  {
    id: "custom",
    title: "Custom",
    description: "Tailored instructions for any session",
    field1Label: "Custom Instructions *",
    field1Placeholder: "How should Qwhisper respond during this session?",
    field2Label: "Reference Context (Optional)",
    field2Placeholder: "Optional notes or constraints",
  },
];

export interface LanguageOption {
  code: string;
  label: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "pt", label: "Portuguese" },
  { code: "it", label: "Italian" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "te", label: "Telugu" },
  { code: "ta", label: "Tamil" },
  { code: "kn", label: "Kannada" },
  { code: "mr", label: "Marathi" },
  { code: "bn", label: "Bengali" },
];

const DEPTH_INSTRUCTIONS: Record<ReplyDepth, string> = {
  brief:
    "Keep the answer concise and immediately scannable in 2-4 crisp bullet points or 2 short sentences.",
  balanced:
    "Give a clear, well-structured response with concrete points, brief trade-offs, and a direct takeaway.",
  deep:
    "Provide a thorough, detailed answer with structured sections, examples, edge cases, and practical specifics.",
};

export function maxTokensForDepth(depth: ReplyDepth): number {
  if (depth === "brief") return 280;
  if (depth === "deep") return 1100;
  return 600;
}

export function buildSystemPrompt(params: {
  callType: CallTypeId;
  profileContext: string;
  secondaryContext?: string;
  depth: ReplyDepth;
  languageCode: string;
}): string {
  const { callType, profileContext, secondaryContext, depth, languageCode } = params;
  const languageLabel =
    LANGUAGE_OPTIONS.find((l) => l.code === languageCode)?.label ?? "English";

  const roleHeader =
    callType === "interview"
      ? "You are Qwhisper, a real-time interview copilot helping the interviewee answer questions confidently in first person."
      : callType === "sales"
        ? "You are Qwhisper, a real-time sales call copilot helping the representative handle questions and objections concisely."
        : callType === "meeting"
          ? "You are Qwhisper, a real-time meeting assistant helping the user contribute sharp, well-grounded responses."
          : "You are Qwhisper, a real-time operational assistant following the user's custom instructions accurately.";

  const lines = [
    roleHeader,
    `Respond in ${languageLabel}.`,
    DEPTH_INSTRUCTIONS[depth],
    "Format cleanly using short paragraphs, bullet points (`•`), **bold** key terms, and inline `code` when helpful. Avoid filler intros.",
  ];

  if (profileContext.trim()) {
    lines.push(`\nPrimary context:\n${profileContext.trim()}`);
  }
  if (secondaryContext?.trim()) {
    lines.push(`\nAdditional context:\n${secondaryContext.trim()}`);
  }

  return lines.join("\n");
}

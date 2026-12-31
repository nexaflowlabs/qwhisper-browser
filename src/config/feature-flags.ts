/**
 * Mirrored feature flags from Qwhisper Desktop (`src/config/feature-flags.js`).
 * Only features currently enabled for the mobile web companion are active.
 * `tests` is explicitly hidden (`false`) for now.
 */
export const FEATURE_FLAGS = Object.freeze({
  // Enabled browser-operational features
  assistant: true,
  history: true,
  resumeChat: true,
  auth: true,
  managedServer: true,
  creditBilling: true,

  // Hidden per request
  tests: false,
  welcomeExtraPrimaryTools: false,

  // Enabled in Qwhisper Desktop, desktop-OS-only (show Download Desktop modal)
  notetaker: true,
  dictation: true,
  ghostTyping: true,

  // Disabled in Qwhisper Desktop (excluded completely)
  byokAi: false,
  voiceMeeting: false,
  addAFriend: false,
  screenShare: false,
  welcomeExtraProductiveTools: false,
} as const);

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

export const env = {
  firebase: {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  },
  api: {
    primaryUrl: (
      process.env.NEXT_PUBLIC_API_PRIMARY_URL ??
      "https://asia-south1-qwhisper-fdc25.cloudfunctions.net/qwhisperdesktopapis"
    ).replace(/\/+$/, ""),
    standbyUrl: (
      process.env.NEXT_PUBLIC_API_STANDBY_URL ??
      "https://us-central1-qwhisper-fdc25.cloudfunctions.net/qwhisperdesktopapisus"
    ).replace(/\/+$/, ""),
  },
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://qwhisperai.com").replace(
    /\/+$/,
    "",
  ),
} as const;

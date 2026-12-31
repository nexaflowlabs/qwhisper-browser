# qwhisper-browser

Mobile-compatible operational web companion for **Qwhisper Desktop**, built with the same stack as `qwhisperai.com` (`qwhisper-web`): **Next.js 16 (App Router, static export)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Firebase**.

## Project Structure

```text
qwhisper-browser/
├── firebase.json                # Firebase Hosting static export config (out/)
├── next.config.ts               # output: "export", trailingSlash: true
├── public/
│   ├── manifest.webmanifest     # PWA manifest for mobile installation
│   ├── assets/qwhisper-logo.webp
│   └── icons/icon.png
└── src/
    ├── app/
    │   ├── layout.tsx           # Root shell + Oceanic theme default
    │   ├── globals.css          # Qwhisper theme tokens (oceanic / emerald / amber)
    │   ├── page.tsx             # Redirects to /dashboard/
    │   ├── dashboard/page.tsx   # Mobile-first launcher dashboard
    │   ├── live/page.tsx        # Qwhisper Live web session
    │   └── tests/page.tsx       # Qwhisper for Tests (feature-flag gated)
    ├── components/
    │   ├── layout/              # Header & responsive shells
    │   ├── modals/              # Desktop-only download modal
    │   └── ui/                  # Shared UI primitives
    ├── config/
    │   ├── feature-flags.ts     # Synced with Qwhisper Desktop feature-flags.js
    │   ├── site.ts              # qwhisperai.com URLs
    │   └── tools.ts             # Enabled launcher tool definitions
    ├── features/
    │   ├── live/                # Qwhisper Live call-type flow & chat UI
    │   ├── tests/               # Qwhisper for Tests UI
    │   └── history/             # IndexedDB session history
    ├── lib/
    │   ├── api/                 # Managed backend (/v1/*) client
    │   ├── firebase/            # Firebase client SDK
    │   ├── formatters/          # Adapted pure-JS formatters from Qwhisper Desktop
    │   ├── rag/                 # Adapted pure-JS BM25 RAG modules from Qwhisper Desktop
    │   └── cn.ts
    └── modules/
        ├── auth/                # Auth provider & sign-in UI
        └── theme/               # Oceanic / Emerald / Amber theme switcher
```

## Feature Alignment with Qwhisper Desktop

| Feature | Desktop Flag (`feature-flags.js`) | Web Status |
| :--- | :--- | :--- |
| **Qwhisper Live** | `assistant` (core primary) | Browser / Mobile operational |
| **Smart Notes** | `notetaker: true` | Desktop-only download modal |
| **Qwhisper Voice** | `dictation: true` | Desktop-only download modal |
| **Auto Type** | `ghostTyping: true` | Desktop-only download modal |
| **Qwhisper for Tests** | `tests: true` (hidden by `welcomeExtraPrimaryTools: false`) | Scaffolded behind flag |
| **Add a Friend** | `addAFriend: false` | Excluded |
| **Qwhisper Lip Sync** | `voiceMeeting: false` | Excluded |
| **Remote Desktop Access** | `screenShare: false` | Excluded |
| **AI Feast / Ultra CV / Mock Interview** | `welcomeExtraProductiveTools: false` | Excluded |
| **BYOK API Keys** | `byokAi: false` | Excluded |

## Getting Started

```bash
npm install
npm run dev
```

## Build & Deploy (Static Export)

```bash
npm run build
# Outputs static site to out/ (deployable to Firebase Hosting)
```

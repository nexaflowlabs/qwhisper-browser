import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/modules/theme/ThemeContext";
import { AuthProvider } from "@/modules/auth/AuthContext";
import { AuthModal } from "@/components/modals/AuthModal";
import "./globals.css";

export const metadata: Metadata = {
  title: "Qwhisper — Mobile Web Companion",
  description: "Mobile-compatible operational web version of Qwhisper desktop.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/icon.png",
    apple: "/icons/icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#040d1a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-qw-theme="oceanic">
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <AuthModal />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

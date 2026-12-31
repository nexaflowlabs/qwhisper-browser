"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { FEATURE_FLAGS } from "@/config/feature-flags";

export default function TestsPage() {
  const router = useRouter();

  useEffect(() => {
    if (!FEATURE_FLAGS.tests) {
      router.replace("/dashboard/");
    }
  }, [router]);

  if (!FEATURE_FLAGS.tests) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--qw-bg)] text-sm text-[var(--qw-ink-3)]">
        Redirecting to dashboard…
      </div>
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col bg-[var(--qw-bg)] px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight text-white">Qwhisper for Tests</h1>
      <p className="mt-2 text-sm text-[var(--qw-ink-3)]">
        Feature flag enabled. Implement Tests workflow here when ready.
      </p>
    </main>
  );
}

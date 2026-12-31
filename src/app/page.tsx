"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard/");
  }, [router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[var(--qw-bg)] text-sm text-[var(--qw-ink-3)]">
      Loading Qwhisper…
    </div>
  );
}

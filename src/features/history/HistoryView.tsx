"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { deleteSession, listSessions, type StoredSession } from "@/lib/history/store";

export function HistoryView() {
  const [sessions, setSessions] = useState<StoredSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void listSessions()
      .then((rows) => setSessions(rows))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    await deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--qw-bg)]">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8">
        <Link
          href="/dashboard/"
          className="mb-4 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--qw-ink-3)] transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Dashboard</span>
        </Link>

        <h1 className="text-2xl font-bold tracking-tight text-white">Session History</h1>
        <p className="mt-1 text-sm text-[var(--qw-ink-3)]">
          Stored locally in your browser. Tap any session to resume.
        </p>

        <div className="mt-5 space-y-2.5">
          {loading ? (
            <div className="rounded-xl border border-white/10 bg-[var(--qw-surface)] p-5 text-sm text-[var(--qw-ink-3)]">
              Loading sessions…
            </div>
          ) : sessions.length === 0 ? (
            <div className="rounded-xl border border-[var(--qw-border-subtle)] bg-[var(--qw-surface)] p-6 text-center text-sm text-[var(--qw-ink-3)]">
              No saved sessions yet. Start a Qwhisper Live session to see it here.
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className="qw-tile flex items-center justify-between gap-2 rounded-xl p-3.5"
              >
                <Link
                  href={`/live/?session=${encodeURIComponent(session.id)}`}
                  className="flex min-w-0 flex-1 items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-white">
                        {session.title}
                      </span>
                      <span className="rounded-full border border-[var(--qw-border-subtle)] bg-[var(--qw-accent)]/15 px-2 py-0.5 text-xs capitalize text-[var(--qw-accent-soft)]">
                        {session.callType}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[var(--qw-ink-4)]">
                      {new Date(session.updatedAt).toLocaleString()} · {session.messages.length}{" "}
                      messages
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--qw-ink-4)]" />
                </Link>

                <button
                  type="button"
                  onClick={() => void handleDelete(session.id)}
                  aria-label="Delete session"
                  className="rounded-lg border border-transparent p-2 text-[var(--qw-ink-4)] transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

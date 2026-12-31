"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  ChevronRight,
  Lock,
  TrendingUp,
  Users,
  Wand2,
} from "lucide-react";
import { CALL_TYPES, type CallTypeId } from "@/config/prompts";
import { AppHeader } from "@/components/layout/AppHeader";

const CALL_ICONS = {
  interview: Briefcase,
  sales: TrendingUp,
  meeting: Users,
  custom: Wand2,
} as const;

interface CallTypeSetupProps {
  step: "type" | "setup";
  callType: CallTypeId;
  profileContext: string;
  secondaryContext: string;
  onSelectType: (type: CallTypeId) => void;
  onBackToType: () => void;
  onProfileChange: (value: string) => void;
  onSecondaryChange: (value: string) => void;
  onStart: () => void;
}

export function CallTypeSetup({
  step,
  callType,
  profileContext,
  secondaryContext,
  onSelectType,
  onBackToType,
  onProfileChange,
  onSecondaryChange,
  onStart,
}: CallTypeSetupProps) {
  const activeConfig = CALL_TYPES.find((c) => c.id === callType) ?? CALL_TYPES[0];
  const canStart = profileContext.trim().length > 0;

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--qw-bg)]">
      <AppHeader />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-5 sm:px-6 sm:py-8">
        {step === "type" ? (
          <>
            <Link
              href="/dashboard/"
              className="mb-4 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--qw-ink-3)] transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Dashboard</span>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              What kind of call is it?
            </h1>
            <p className="mt-1 text-sm text-[var(--qw-ink-3)]">
              Choose a preset so replies match your situation.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CALL_TYPES.map((ct) => {
                const Icon = CALL_ICONS[ct.id];
                return (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => onSelectType(ct.id)}
                    className="qw-tile flex min-w-0 items-center gap-3.5 rounded-2xl p-4 text-left"
                  >
                    <div className="qw-icon-badge flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-white">{ct.title}</div>
                      <div className="mt-0.5 text-xs text-[var(--qw-ink-3)]">
                        {ct.description}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--qw-ink-4)]" />
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
            <button
              type="button"
              onClick={onBackToType}
              className="mb-4 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[var(--qw-ink-3)] transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to call type</span>
            </button>

            <h1 className="text-2xl font-bold tracking-tight text-white">
              Setup {activeConfig.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--qw-ink-3)]">
              Provide your details for tailored live responses.
            </p>

            {/* Strictly two inputs — no RAG or file uploads */}
            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="qw-profile-input"
                  className="mb-1.5 block text-xs font-semibold text-[var(--qw-ink-2)]"
                >
                  {activeConfig.field1Label}
                </label>
                <textarea
                  id="qw-profile-input"
                  rows={6}
                  value={profileContext}
                  onChange={(e) => onProfileChange(e.target.value)}
                  placeholder={activeConfig.field1Placeholder}
                  className="w-full rounded-xl border border-[var(--qw-border-subtle)] bg-[var(--qw-surface)] p-3.5 text-sm text-white placeholder-[var(--qw-ink-4)] focus:border-[var(--qw-accent-bright)] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="qw-secondary-input"
                  className="mb-1.5 block text-xs font-semibold text-[var(--qw-ink-2)]"
                >
                  {activeConfig.field2Label}
                </label>
                <input
                  id="qw-secondary-input"
                  type="text"
                  value={secondaryContext}
                  onChange={(e) => onSecondaryChange(e.target.value)}
                  placeholder={activeConfig.field2Placeholder}
                  className="w-full rounded-xl border border-[var(--qw-border-subtle)] bg-[var(--qw-surface)] px-3.5 py-2.5 text-sm text-white placeholder-[var(--qw-ink-4)] focus:border-[var(--qw-accent-bright)] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!canStart}
              onClick={onStart}
              className={`qw-btn-primary mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold ${
                canStart ? "" : "cursor-not-allowed opacity-45"
              }`}
            >
              <span>Start with Qwhisper</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[var(--qw-ink-4)]">
              <Lock className="h-3.5 w-3.5" />
              <span>Your data is encrypted and secure</span>
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

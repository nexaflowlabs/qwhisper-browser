"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { CallTypeId } from "@/config/prompts";
import { CallTypeSetup } from "@/features/live/CallTypeSetup";
import { LiveChatView } from "@/features/live/LiveChatView";
import { getSession, type StoredMessage } from "@/lib/history/store";

function createSessionId(): string {
  return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function LivePageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeId = searchParams.get("session");

  const [step, setStep] = useState<"type" | "setup" | "chat">("type");
  const [sessionId, setSessionId] = useState<string>(() => createSessionId());
  const [callType, setCallType] = useState<CallTypeId>("interview");
  const [profileContext, setProfileContext] = useState("");
  const [secondaryContext, setSecondaryContext] = useState("");
  const [initialMessages, setInitialMessages] = useState<StoredMessage[]>([]);

  useEffect(() => {
    if (!resumeId) return;
    let active = true;
    void getSession(resumeId).then((saved) => {
      if (!active || !saved) return;
      setSessionId(saved.id);
      setCallType(saved.callType);
      setProfileContext(saved.profileContext);
      setSecondaryContext(saved.secondaryContext);
      setInitialMessages(saved.messages);
      setStep("chat");
    });
    return () => {
      active = false;
    };
  }, [resumeId]);

  if (step === "chat") {
    return (
      <LiveChatView
        key={sessionId}
        sessionId={sessionId}
        callType={callType}
        profileContext={profileContext}
        secondaryContext={secondaryContext}
        initialMessages={initialMessages}
        onEnd={() => router.push("/dashboard/")}
        onNewSession={() => {
          setSessionId(createSessionId());
          setInitialMessages([]);
        }}
      />
    );
  }

  return (
    <CallTypeSetup
      step={step}
      callType={callType}
      profileContext={profileContext}
      secondaryContext={secondaryContext}
      onSelectType={(type) => {
        setCallType(type);
        setStep("setup");
      }}
      onBackToType={() => setStep("type")}
      onProfileChange={setProfileContext}
      onSecondaryChange={setSecondaryContext}
      onStart={() => {
        setSessionId(createSessionId());
        setInitialMessages([]);
        setStep("chat");
      }}
    />
  );
}

export default function LivePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[var(--qw-bg)] text-sm text-[var(--qw-ink-3)]">
          Loading Qwhisper Live…
        </div>
      }
    >
      <LivePageInner />
    </Suspense>
  );
}

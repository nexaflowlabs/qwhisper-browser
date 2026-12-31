"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUp, Camera, MessageSquare, Mic, Plus, Settings, X } from "lucide-react";
import {
  buildSystemPrompt,
  maxTokensForDepth,
  type CallTypeId,
  type FontScale,
  type LongReplyMode,
  type ReplyDepth,
} from "@/config/prompts";
import type { ChatTurn } from "@/lib/api/qwhisper-server";
import { VoiceRecorder } from "@/lib/audio/recorder";
import { SafeMarkdown } from "@/lib/formatters/safe-markdown";
import { listSessions, saveSession, type StoredMessage } from "@/lib/history/store";
import { useAuth } from "@/modules/auth/AuthContext";
import { GearSettingsPopover } from "./GearSettingsPopover";

interface LiveChatViewProps {
  sessionId: string;
  callType: CallTypeId;
  profileContext: string;
  secondaryContext: string;
  initialMessages: StoredMessage[];
  onEnd: () => void;
  onNewSession: () => void;
}

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read image."));
    reader.readAsDataURL(file);
  });
}

function MessageBubble({
  msg,
  textCls,
  foldLong,
}: {
  msg: StoredMessage;
  textCls: string;
  foldLong: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const isUser = msg.role === "user";
  const shouldFold = !isUser && foldLong && !expanded && msg.content.split("\n").length > 6;

  return (
    <div
      className={`${
        isUser ? "qw-msg-user ml-auto max-w-[86%]" : "qw-msg-ai mr-auto w-full max-w-[96%]"
      } px-3 py-2 ${textCls}`}
    >
      <div className={shouldFold ? "line-clamp-5 overflow-hidden" : ""}>
        <SafeMarkdown text={msg.content} />
      </div>
      {shouldFold ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-1.5 text-xs font-medium text-[var(--qw-accent-soft)] hover:underline"
        >
          Show more
        </button>
      ) : null}
    </div>
  );
}

export function LiveChatView({
  sessionId,
  callType,
  profileContext,
  secondaryContext,
  initialMessages,
  onEnd,
  onNewSession,
}: LiveChatViewProps) {
  const { user, openAuthModal, apiClient } = useAuth();

  const [messages, setMessages] = useState<StoredMessage[]>(initialMessages);
  const [gearOpen, setGearOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [depth, setDepth] = useState<ReplyDepth>("balanced");
  const [fontScale, setFontScale] = useState<FontScale>("balanced");
  const [languageCode, setLanguageCode] = useState("en");
  const [longReplyMode, setLongReplyMode] = useState<LongReplyMode>("full");
  const [historyCount, setHistoryCount] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [statusText, setStatusText] = useState("Waiting for speech…");
  const [errorText, setErrorText] = useState<string | null>(null);

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToBottom = useCallback(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    void listSessions().then((rows) => setHistoryCount(rows.length));
  }, [messages.length]);

  useEffect(() => {
    if (composerOpen) {
      textareaRef.current?.focus();
    }
  }, [composerOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (gearOpen) setGearOpen(false);
        else if (composerOpen) setComposerOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [gearOpen, composerOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recorderRef.current?.cancel();
    };
  }, []);

  const persistMessages = useCallback(
    async (nextMessages: StoredMessage[]) => {
      if (!nextMessages.some((m) => m.role === "user")) return;
      const firstUser = nextMessages.find((m) => m.role === "user")?.content ?? "";
      const title =
        secondaryContext.trim() ||
        firstUser.slice(0, 48).trim() ||
        `${callType.charAt(0).toUpperCase()}${callType.slice(1)} session`;
      await saveSession({
        id: sessionId,
        title,
        callType,
        profileContext,
        secondaryContext,
        messages: nextMessages,
        updatedAt: Date.now(),
      });
    },
    [sessionId, callType, profileContext, secondaryContext],
  );

  const sendToApi = useCallback(
    async ({
      promptText,
      imageDataUrl,
      charge = "chat",
    }: {
      promptText: string;
      imageDataUrl?: string;
      charge?: "chat" | "voice";
    }) => {
      if (!user) {
        openAuthModal();
        return;
      }

      setErrorText(null);
      abortRef.current?.abort();
      const ctl = new AbortController();
      abortRef.current = ctl;

      const userMsg: StoredMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: promptText || (imageDataUrl ? "Analyze attached image." : ""),
        hasImage: Boolean(imageDataUrl),
        createdAt: Date.now(),
      };
      const aiMsgId = `a-${Date.now() + 1}`;
      const historyTurns: ChatTurn[] = messages.slice(-12).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setMessages((prev) => [
        ...prev,
        userMsg,
        { id: aiMsgId, role: "assistant", content: "", createdAt: Date.now() },
      ]);
      setIsWorking(true);
      setStatusText(imageDataUrl ? "Reading image…" : "Thinking…");

      const system = buildSystemPrompt({
        callType,
        profileContext,
        secondaryContext,
        depth,
        languageCode,
      });

      let accumulated = "";

      try {
        const res = await apiClient.streamChat({
          lane: imageDataUrl ? "vision" : "answer",
          system,
          history: historyTurns,
          message: promptText || "Analyze this image clearly and help me respond.",
          image: imageDataUrl,
          maxTokens: maxTokensForDepth(depth),
          charge,
          mode: imageDataUrl ? "web-screenshot" : "web-live",
          signal: ctl.signal,
          onDelta: (delta) => {
            accumulated += delta;
            setStatusText("Answering…");
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, content: accumulated } : m)),
            );
          },
          onReplace: (full) => {
            accumulated = full;
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, content: accumulated } : m)),
            );
          },
        });

        const finalText = res.text || accumulated;
        setMessages((prev) => {
          const updated = prev.map((m) =>
            m.id === aiMsgId ? { ...m, content: finalText } : m,
          );
          void persistMessages(updated);
          return updated;
        });
        setStatusText("Waiting for speech…");
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to get response from Qwhisper server.";
        if (!ctl.signal.aborted) {
          setErrorText(msg);
          setMessages((prev) => prev.filter((m) => !(m.id === aiMsgId && !m.content)));
        }
        setStatusText("Waiting for speech…");
      } finally {
        setIsWorking(false);
        if (abortRef.current === ctl) abortRef.current = null;
      }
    },
    [
      user,
      openAuthModal,
      messages,
      callType,
      profileContext,
      secondaryContext,
      depth,
      languageCode,
      apiClient,
      persistMessages,
    ],
  );

  const handleToggleMic = async () => {
    if (!user) {
      openAuthModal();
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      setStatusText("Transcribing…");
      setIsWorking(true);
      try {
        const audio = await recorderRef.current?.stop();
        if (!audio) {
          setStatusText("Waiting for speech…");
          setIsWorking(false);
          return;
        }
        const tx = await apiClient.transcribe({
          audioBase64: audio.base64,
          mime: audio.mime,
          language: languageCode,
        });
        const spoken = tx.text.trim();
        if (!spoken) {
          setStatusText("No speech detected. Try again.");
          setIsWorking(false);
          return;
        }
        await sendToApi({ promptText: spoken, charge: "voice" });
      } catch (err) {
        setErrorText(err instanceof Error ? err.message : "Audio transcription failed.");
        setStatusText("Waiting for speech…");
        setIsWorking(false);
      }
      return;
    }

    setErrorText(null);
    setComposerOpen(false);
    setGearOpen(false);

    if (!recorderRef.current) {
      recorderRef.current = new VoiceRecorder();
    }

    try {
      await recorderRef.current.start();
      setIsRecording(true);
      setStatusText("Listening (Manual)… tap Mic again when done");
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Microphone permission denied.");
    }
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!user) {
      openAuthModal();
      return;
    }
    try {
      const dataUrl = await readImageAsDataUrl(file);
      await sendToApi({
        promptText: "Read this image and help me answer.",
        imageDataUrl: dataUrl,
        charge: "chat",
      });
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : "Could not load selected image.");
    }
  };

  const submitDraft = async () => {
    const text = draft.trim();
    setComposerOpen(false);
    setDraft("");
    if (!text) return;
    await sendToApi({ promptText: text, charge: "chat" });
  };

  const textCls =
    fontScale === "small"
      ? "text-xs leading-relaxed"
      : fontScale === "bold"
        ? "text-[14.5px] font-medium leading-relaxed"
        : "text-[13px] leading-relaxed";

  return (
    <div className="qw-chat-shell qw-safe-top qw-safe-bottom relative flex h-dvh flex-col gap-1.5 overflow-hidden p-2">
      {/* 1. Pinned Top Title Bar (#14161b) — End | Centered Logo | Gear + New Session */}
      <header className="qw-chat-header relative z-30 flex shrink-0 items-center justify-between px-2.5">
        <div className="flex flex-1 items-center justify-start">
          <button type="button" onClick={onEnd} className="qw-end-btn">
            End
          </button>
        </div>

        <div className="flex shrink-0 items-center justify-center">
          <img
            src="/assets/qwhisper-logo.webp"
            alt="Qwhisper"
            className="h-6 w-auto object-contain"
          />
        </div>

        <div className="flex flex-1 items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              setGearOpen((prev) => !prev);
              setComposerOpen(false);
            }}
            aria-label="Settings"
            className={`qw-hdr-btn flex items-center justify-center ${gearOpen ? "is-active" : ""}`}
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              recorderRef.current?.cancel();
              setIsRecording(false);
              setComposerOpen(false);
              setGearOpen(false);
              setMessages([]);
              onNewSession();
            }}
            aria-label="New session"
            title="New session"
            className="qw-hdr-btn flex items-center justify-center"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <GearSettingsPopover
        open={gearOpen}
        onClose={() => setGearOpen(false)}
        depth={depth}
        onDepthChange={setDepth}
        fontScale={fontScale}
        onFontScaleChange={setFontScale}
        languageCode={languageCode}
        onLanguageChange={setLanguageCode}
        longReplyMode={longReplyMode}
        onLongReplyModeChange={setLongReplyMode}
        historyCount={historyCount}
      />

      {/* 2. Central Chat Frame (#101216) — ONLY the transcript scrolls */}
      <section className="qw-chat-frame relative flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          ref={scrollRef}
          className="qw-scroll min-h-0 flex-1 overflow-y-auto px-2 py-2.5"
        >
          <div className="flex flex-col gap-2">
            {messages.length === 0 ? (
              <div className="qw-msg-ai mr-auto w-full max-w-[96%] px-3 py-2.5 text-[13px] leading-relaxed text-[#dde4f0]">
                Ready in <strong className="font-semibold text-white">Manual mode</strong>. Tap{" "}
                <strong className="font-semibold text-white">Mic</strong> to listen, snap an image, or tap{" "}
                <strong className="font-semibold text-white">Message</strong> to type.
              </div>
            ) : (
              messages.map((m) => (
                <MessageBubble
                  key={m.id}
                  msg={m}
                  textCls={textCls}
                  foldLong={longReplyMode === "fold"}
                />
              ))
            )}
          </div>
        </div>

        {/* Status / error strip pinned inside bottom of #chatFrame */}
        <div className="shrink-0 space-y-1 px-2 pb-2 pt-1">
          {errorText ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-red-500/35 bg-red-500/15 px-2.5 py-1.5 text-xs text-red-200">
              <span className="truncate">{errorText}</span>
              <button
                type="button"
                onClick={() => setErrorText(null)}
                aria-label="Dismiss error"
                className="shrink-0 text-red-200 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : null}

          <div className="qw-live-transcript flex items-center gap-2 px-2.5 py-1.5 text-xs text-[var(--qw-ink-3)]">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                isRecording
                  ? "animate-pulse bg-[#ef4444]"
                  : isWorking
                    ? "animate-pulse bg-[var(--qw-accent-bright)]"
                    : "bg-[var(--qw-accent-bright)]"
              }`}
            />
            <span className="truncate">{statusText}</span>
          </div>
        </div>

        {/* Popup Textarea Composer (hidden until Message button touched) */}
        {composerOpen ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitDraft();
            }}
            className="qw-pop-in absolute inset-x-0 bottom-0 z-20 border-t border-white/12 bg-[#14161b] p-2 shadow-2xl"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={textareaRef}
                rows={3}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void submitDraft();
                  }
                }}
                placeholder="Ask Qwhisper anything…"
                className="min-h-[68px] flex-1 resize-none rounded-lg border border-white/14 bg-[#07090f] px-3 py-2 text-xs text-white placeholder-slate-400 focus:border-[var(--qw-accent-bright)] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="qw-btn-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            </div>
          </form>
        ) : null}
      </section>

      {/* 3. Pinned Bottom Controls Dock (#14161b) — Camera | Mic | Message */}
      <footer className="qw-chat-dock relative z-30 flex shrink-0 items-center justify-center px-3 py-1.5">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => void handleImageSelected(e)}
        />

        <div className="qw-control-group flex items-center gap-2.5 px-2.5 py-1">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isWorking || isRecording}
            aria-label="Read image"
            className="flex h-9 w-11 items-center justify-center rounded-[9px] border border-white/12 bg-white/[0.06] text-white transition hover:bg-white/[0.12] disabled:opacity-45"
          >
            <Camera className="h-[18px] w-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => void handleToggleMic()}
            aria-label={isRecording ? "Stop listening" : "Start listening"}
            className={`flex h-9 w-16 items-center justify-center rounded-[9px] transition ${
              isRecording ? "qw-mic-live" : "qw-mic-idle"
            }`}
          >
            {isRecording ? (
              <span className="flex items-center gap-1">
                <span className="qw-wave-bar" />
                <span className="qw-wave-bar" />
                <span className="qw-wave-bar" />
                <span className="qw-wave-bar" />
              </span>
            ) : (
              <Mic className="h-[18px] w-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setGearOpen(false);
            }}
            aria-label="Type message"
            className={`flex h-9 w-11 items-center justify-center rounded-[9px] border transition ${
              composerOpen
                ? "border-[var(--qw-border-hover)] bg-[var(--qw-accent)]/20 text-[var(--qw-accent-soft)]"
                : "border-white/12 bg-white/[0.06] text-white hover:bg-white/[0.12]"
            }`}
          >
            {composerOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <MessageSquare className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}

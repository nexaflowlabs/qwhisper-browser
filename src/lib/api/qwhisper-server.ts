import { env } from "@/config/env";

const HEADERS_TIMEOUT_MS = [4000, 9000] as const;
const SLOW_PATH_HEADERS_MS = 60_000;
const SLOW_PATHS = new Set(["/v1/transcribe", "/v1/complete"]);
const CONFIG_TIMEOUT_MS = 2500;
const FAILOVER_STATUS = new Set([0, 404, 408, 500, 502, 503, 504]);

export interface ServerConfig {
  serverAnswers: boolean;
  sttTokens: boolean;
  minVersion: string;
  updateUrl: string;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface StreamChatParams {
  lane?: "answer" | "vision";
  system: string;
  history?: ChatTurn[];
  message: string;
  image?: string;
  maxTokens?: number;
  charge?: "chat" | "voice" | "part";
  mode?: string;
  signal?: AbortSignal;
  onDelta?: (delta: string) => void;
  onReplace?: (fullText: string) => void;
}

export interface TranscribeParams {
  audioBase64: string;
  mime: string;
  language?: string;
  signal?: AbortSignal;
}

export class QwhisperServerError extends Error {
  status: number;
  code?: string;
  reason?: string;
  retryAfterMs?: number;
  server = true;

  constructor(
    status: number,
    message: string,
    extra?: { code?: string; reason?: string; retryAfterMs?: number },
  ) {
    super(message);
    this.name = "QwhisperServerError";
    this.status = status;
    this.code = extra?.code;
    this.reason = extra?.reason;
    this.retryAfterMs = extra?.retryAfterMs;
  }
}

async function* sseEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<Record<string, unknown>> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? "";
      for (const frame of frames) {
        for (const line of frame.split(/\r?\n/)) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload) continue;
          try {
            yield JSON.parse(payload) as Record<string, unknown>;
          } catch {
            // ignore non-JSON keepalive frames
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export interface QwhisperApiClientOptions {
  getIdToken: (forceRefresh?: boolean) => Promise<string | null>;
  onBalance?: (credits: number) => void;
  urls?: string[];
  clientVersion?: string;
}

/**
 * Browser-native client for qwhisper-api (/v1/*), matching Qwhisper Desktop's
 * failover, 401 token refresh, slow-path timeout guard, and SSE event parsing.
 */
export function createQwhisperApiClient(opts: QwhisperApiClientOptions) {
  const urls = (opts.urls?.length ? opts.urls : [env.api.primaryUrl, env.api.standbyUrl]).filter(
    Boolean,
  );
  let preferred = 0;

  const clientMeta = {
    version: opts.clientVersion ?? "0.1.0",
    platform: "web",
  };

  function emitBalance(credits: unknown) {
    if (typeof credits === "number" && Number.isFinite(credits) && opts.onBalance) {
      opts.onBalance(credits);
    }
  }

  async function post(
    path: string,
    body: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<Response> {
    let idToken = (await opts.getIdToken(false)) || "";
    if (!idToken) {
      throw new QwhisperServerError(401, "Please sign in to continue.", {
        code: "unauthenticated",
      });
    }

    const order = preferred
      ? [preferred, ...urls.keys()].filter((v, i, a) => a.indexOf(v) === i)
      : [...urls.keys()];
    let lastError: QwhisperServerError | null = null;
    const isSlow = SLOW_PATHS.has(path);

    for (const idx of order) {
      const baseUrl = urls[idx];
      for (let attempt = 0; attempt < 2; attempt++) {
        const ctl = new AbortController();
        const onOuterAbort = () => ctl.abort();
        if (signal) {
          if (signal.aborted) {
            throw new QwhisperServerError(0, "Request cancelled.", { code: "CANCELLED" });
          }
          signal.addEventListener("abort", onOuterAbort, { once: true });
        }

        const timeoutMs = isSlow
          ? SLOW_PATH_HEADERS_MS
          : HEADERS_TIMEOUT_MS[Math.min(idx, HEADERS_TIMEOUT_MS.length - 1)];
        let timedOut = false;
        const timer = setTimeout(() => {
          timedOut = true;
          ctl.abort();
        }, timeoutMs);

        let res: Response;
        try {
          res = await fetch(`${baseUrl}${path}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              ...body,
              client: { ...clientMeta, ...(body.client as Record<string, unknown> | undefined) },
            }),
            signal: ctl.signal,
          });
        } catch (err) {
          clearTimeout(timer);
          if (signal) signal.removeEventListener("abort", onOuterAbort);
          if (signal?.aborted) {
            throw new QwhisperServerError(0, "Request cancelled.", { code: "CANCELLED" });
          }
          const msg = err instanceof Error ? err.message : "Network error";
          lastError = new QwhisperServerError(0, `Server unreachable (${msg})`);
          // Never fail over a slow job that timed out — avoids double billing
          if (isSlow && timedOut) {
            throw new QwhisperServerError(
              0,
              `Server took too long (over ${Math.round(timeoutMs / 1000)}s).`,
              { code: "TIMEOUT" },
            );
          }
          break;
        }

        clearTimeout(timer);
        if (signal) signal.removeEventListener("abort", onOuterAbort);

        if (res.ok) {
          preferred = idx;
          return res;
        }

        const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null;
        const message =
          String(payload?.error || payload?.message || res.statusText || "Request failed");

        if (res.status === 401 && attempt === 0) {
          idToken = (await opts.getIdToken(true)) || "";
          if (idToken) continue;
        }

        const apiErr = new QwhisperServerError(res.status, message, {
          code: typeof payload?.code === "string" ? payload.code : undefined,
          retryAfterMs:
            typeof payload?.retryAfterMs === "number" ? payload.retryAfterMs : undefined,
        });
        lastError = apiErr;

        if (!FAILOVER_STATUS.has(res.status)) {
          throw apiErr;
        }
        break;
      }
    }

    throw lastError ?? new QwhisperServerError(0, "Server unreachable.");
  }

  return {
    async getConfig(): Promise<ServerConfig | null> {
      for (const baseUrl of urls) {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), CONFIG_TIMEOUT_MS);
        try {
          const res = await fetch(`${baseUrl}/v1/config`, { signal: ctl.signal });
          clearTimeout(timer);
          if (!res.ok) continue;
          const j = (await res.json()) as Record<string, unknown>;
          return {
            serverAnswers: j.serverAnswers === true,
            sttTokens: j.sttTokens === true,
            minVersion: typeof j.minVersion === "string" ? j.minVersion : "",
            updateUrl: typeof j.updateUrl === "string" ? j.updateUrl : "",
          };
        } catch {
          clearTimeout(timer);
        }
      }
      return null;
    },

    async streamChat(params: StreamChatParams): Promise<{ text: string; provider: string }> {
      const res = await post(
        "/v1/chat",
        {
          lane: params.lane ?? (params.image ? "vision" : "answer"),
          system: params.system,
          history: params.history ?? [],
          message: params.message,
          ...(params.image ? { image: params.image } : {}),
          ...(params.maxTokens ? { maxTokens: params.maxTokens } : {}),
          ...(params.charge ? { charge: params.charge } : {}),
          client: { ...clientMeta, mode: params.mode ?? "web-live" },
        },
        params.signal,
      );

      if (!res.body) {
        throw new QwhisperServerError(502, "Streaming body unavailable.");
      }

      let text = "";
      let provider = "";

      try {
        for await (const ev of sseEvents(res.body)) {
          if (ev.t === "delta" && typeof ev.d === "string") {
            text += ev.d;
            params.onDelta?.(ev.d);
          } else if (ev.t === "replace" && typeof ev.d === "string") {
            text = ev.d;
            params.onReplace?.(ev.d);
          } else if (ev.t === "done") {
            provider = String(ev.provider || "");
            emitBalance(ev.credits);
          } else if (ev.t === "error") {
            throw new QwhisperServerError(
              Number(ev.status) || 502,
              String(ev.message || ev.reason || "Every provider failed."),
              { reason: typeof ev.reason === "string" ? ev.reason : undefined },
            );
          }
        }
      } catch (err) {
        if (params.signal?.aborted) {
          throw new QwhisperServerError(0, "Request cancelled.", { code: "CANCELLED" });
        }
        if (err instanceof QwhisperServerError) throw err;
        throw new QwhisperServerError(
          0,
          `Stream interrupted (${err instanceof Error ? err.message : "network"})`,
        );
      }

      if (!provider) {
        throw new QwhisperServerError(0, "Stream ended without completing.");
      }

      return { text, provider };
    },

    async transcribe(params: TranscribeParams): Promise<{ text: string; provider: string }> {
      const res = await post(
        "/v1/transcribe",
        {
          audio: params.audioBase64,
          mime: params.mime,
          ...(params.language ? { language: params.language } : {}),
        },
        params.signal,
      );
      const j = (await res.json()) as Record<string, unknown>;
      emitBalance(j.credits);
      return {
        text: String(j.text || ""),
        provider: String(j.provider || ""),
      };
    },
  };
}

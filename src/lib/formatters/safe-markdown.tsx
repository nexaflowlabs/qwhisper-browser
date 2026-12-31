"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="my-2 overflow-hidden rounded-[10px] border border-white/14 bg-[#0b101b]">
      <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1 text-xs text-slate-400">
        <span>{lang || "code"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-[#22c55e]" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-2.5 text-xs leading-relaxed text-[#e2e8f0]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${partIdx++}`}
          className="rounded border border-white/14 bg-white/[0.08] px-1 py-0.5 text-[0.9em] text-[#e2e8f0]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**")) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${partIdx++}`} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/.exec(token);
      if (linkMatch) {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${partIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#93c5fd] underline"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Safe React markdown renderer adapted from Qwhisper Desktop's messageFormatter.js.
 * Renders directly to React nodes (no dangerouslySetInnerHTML) to avoid XSS.
 */
export function SafeMarkdown({ text }: { text: string }) {
  if (!text) return null;

  const segments = text.split(/(```[\s\S]*?```)/g);
  return (
    <div className="space-y-1.5 break-words">
      {segments.map((seg, segIdx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3);
          const firstNl = inner.indexOf("\n");
          const lang = firstNl >= 0 ? inner.slice(0, firstNl).trim() : "";
          const code = (firstNl >= 0 ? inner.slice(firstNl + 1) : inner).replace(/\n$/, "");
          return <CodeBlock key={`cb-${segIdx}`} code={code} lang={lang} />;
        }

        const lines = seg.split("\n");
        return (
          <div key={`tx-${segIdx}`} className="space-y-1">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith("### ") || trimmed.startsWith("## ") || trimmed.startsWith("# ")) {
                const content = trimmed.replace(/^#{1,3}\s+/, "");
                return (
                  <p key={`h-${lineIdx}`} className="font-semibold text-white">
                    {renderInline(content, `${segIdx}-${lineIdx}`)}
                  </p>
                );
              }
              return <p key={`p-${lineIdx}`}>{renderInline(line, `${segIdx}-${lineIdx}`)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

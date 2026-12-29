import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { apiRequest } from "../../lib/api";
import type { ChatMessage } from "../../types";
import { Button, LoadingSpinner, useToast } from "../ui";

/**
 * Safe minimal inline markdown renderer (bold + code) without dangerouslySetInnerHTML.
 */
function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith("**") && tok.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`")) {
      return (
        <code key={idx} className="rounded bg-slate-200/80 px-1 py-0.5 text-xs font-mono">
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{tok}</React.Fragment>;
  });
}

function SafeMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }
        if (/^[-*]\s+/.test(trimmed)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
              <span>{renderInline(trimmed.replace(/^[-*]\s+/, ""))}</span>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(trimmed)) {
          const match = trimmed.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="shrink-0 font-semibold text-emerald-800">{match?.[1]}</span>
              <span>{renderInline(match?.[2] ?? trimmed)}</span>
            </div>
          );
        }
        if (/^#{1,3}\s+/.test(trimmed)) {
          return (
            <p key={idx} className="pt-1 font-semibold text-slate-900">
              {renderInline(trimmed.replace(/^#{1,3}\s+/, ""))}
            </p>
          );
        }
        return <p key={idx}>{renderInline(trimmed)}</p>;
      })}
    </div>
  );
}

export function PlotCopilotChat({
  plotId,
  plotName,
}: {
  plotId: string;
  plotName: string;
}) {
  const { showToast } = useToast();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest<{ messages: ChatMessage[] }>(`/plots/${plotId}/chat`)
      .then((res) => {
        if (active) setMessages(res.messages);
      })
      .catch((err) => {
        if (active) {
          showToast(err instanceof Error ? err.message : "Failed to load chat history.", "error");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [plotId, showToast]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInput("");
    const tempId = `temp-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      { id: tempId, role: "user", content: trimmed, created_at: new Date().toISOString() },
    ]);

    try {
      const res = await apiRequest<{
        user_message: ChatMessage;
        assistant_message: ChatMessage;
      }>(`/plots/${plotId}/chat`, {
        method: "POST",
        body: { message: trimmed },
      });

      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempId),
        res.user_message,
        res.assistant_message,
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== tempId));
      setInput(trimmed);
      showToast(err instanceof Error ? err.message : "Failed to send message.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-2.5 border-b border-slate-200 bg-emerald-50/70 px-5 py-3.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Plot Copilot — {plotName}</h3>
          <p className="text-xs text-slate-600">
            Grounded in this plot&apos;s soil profile, crop stage, and last 3 advisories.
          </p>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
        {loading ? (
          <LoadingSpinner label="Loading conversation..." />
        ) : messages.length === 0 ? (
          <div className="mx-auto max-w-md rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm text-slate-600">
            Ask a follow-up question about <span className="font-semibold text-slate-900">{plotName}</span>.
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {[
                "Should I top-dress urea this week?",
                "How do I improve soil pH organically?",
                "What pest should I watch for right now?",
              ].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setInput(prompt)}
                  className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-900"
                }`}
              >
                {msg.role === "user" ? (
                  <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                ) : (
                  <SafeMarkdown content={msg.content} />
                )}
              </div>
            </div>
          ))
        )}
        {sending && (
          <div className="flex items-center gap-2.5 text-sm text-slate-500">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
              <Bot className="h-4 w-4" />
            </div>
            <span className="animate-pulse">AgriSage AI is analyzing your plot...</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 bg-slate-50 p-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about nutrients, irrigation, or pests for this plot..."
          maxLength={2000}
          className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
        />
        <Button type="submit" loading={sending} disabled={!input.trim()}>
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}

"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bot,
  Send,
  Trash2,
  FileText,
  Sparkles,
  User,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { SimpleCaseOption } from "@/components/modals/HearingFormModal";

interface RetrievedSource {
  documentId: string;
  documentName: string;
  category: string;
  caseId: string;
  caseTitle: string;
  caseNumber: string;
  excerpt: string;
  score: number;
}

interface ChatMsg {
  id: string;
  caseId: string | null;
  role: string;
  content: string;
  sources: RetrievedSource[];
  createdAt: string;
}

const SUGGESTED_QUESTIONS = [
  "Summarize this case.",
  "What are the main arguments in this petition?",
  "What relief is being requested?",
  "What does the uploaded judgment say?",
  "Find information related to the hearing.",
  "What are the important facts mentioned in this document?",
];

function renderInlineFormatting(line: string): React.ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#172642]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-100 text-[#172642] font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="text-slate-500">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedAnswer({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm text-slate-700 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        if (trimmed.startsWith(">")) {
          return (
            <blockquote
              key={i}
              className="pl-3 border-l-2 border-slate-300 text-xs text-slate-600 italic my-1"
            >
              {renderInlineFormatting(trimmed.slice(1).trim())}
            </blockquote>
          );
        }
        return <p key={i}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

export default function AssistantPage() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [cases, setCases] = useState<SimpleCaseOption[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(
    searchParams.get("caseId") || ""
  );
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const [cRes, mRes] = await Promise.all([
          fetch("/api/cases"),
          fetch("/api/assistant"),
        ]);
        if (cancelled) return;
        if (cRes.ok) {
          const json = await cRes.json();
          setCases(json.cases || []);
        }
        if (mRes.ok) {
          const json = await mRes.json();
          setMessages(json.messages || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendQuestion(questionText?: string) {
    const q = (questionText ?? input).trim();
    if (!q || sending) return;
    setSending(true);
    if (!questionText) setInput("");

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          caseId: selectedCaseId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to get response.", "error");
        return;
      }
      setMessages((prev) => [
        ...prev,
        data.userMessage,
        data.assistantMessage,
      ]);
    } catch {
      showToast("Network error contacting assistant.", "error");
    } finally {
      setSending(false);
    }
  }

  async function clearConversation() {
    const res = await fetch("/api/assistant", { method: "DELETE" });
    if (res.ok) {
      setMessages([]);
      showToast("Conversation cleared.");
    }
  }

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8.5rem)] flex flex-col gap-4">
      {/* Compact Scope & Controls Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCE8F5] text-[#172642]">
            Local Demo Assistant
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Keyword retrieval across your uploaded case documents
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-xl bg-white text-[#172642] focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] max-w-[240px] sm:max-w-xs"
          >
            <option value="">All Cases & Documents</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.caseNumber} — {c.title}
              </option>
            ))}
          </select>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearConversation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Chat Transcript */}
      <div className="flex-1 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-y-auto p-5 sm:p-6 space-y-5">
        {loading ? (
          <div className="space-y-4 animate-pulse py-4">
            <div className="h-14 w-2/3 bg-slate-100 rounded-2xl" />
            <div className="h-12 w-1/2 bg-slate-200/60 rounded-2xl ml-auto" />
            <div className="h-24 w-3/4 bg-slate-100 rounded-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <div className="max-w-xl mx-auto text-center py-10">
            <Sparkles className="w-7 h-7 text-[#172642] mx-auto mb-3" />
            <h2 className="text-base font-bold text-[#172642]">
              Ask about your case documents
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Scope to a specific case above or search all uploaded filings.
              Answers cite matching documents below.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="px-3.5 py-2.5 text-xs font-medium bg-[#FAF9F8] hover:bg-[#DCE8F5]/60 text-[#172642] border border-slate-200/80 rounded-xl transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-[#172642] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 ${
                    isUser
                      ? "bg-[#172642] text-white text-sm"
                      : "bg-[#FAF9F8] border border-slate-200/80"
                  }`}
                >
                  {isUser ? (
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </div>
                  ) : (
                    <FormattedAnswer content={msg.content} />
                  )}

                  {/* Compact Source References */}
                  {!isUser && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Sources ({msg.sources.length})
                      </div>
                      <div className="space-y-1.5">
                        {msg.sources.map((src, i) => (
                          <div
                            key={`${src.documentId}-${i}`}
                            className="p-2.5 rounded-xl bg-white border border-slate-200/80 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-semibold text-[#172642]">
                                <FileText className="w-3.5 h-3.5 text-[#172642]" />
                                <span>{src.documentName}</span>
                                <span className="text-slate-400 font-normal">
                                  ({src.category})
                                </span>
                              </div>
                              <Link
                                href={`/cases/${src.caseId}`}
                                className="text-[11px] font-semibold text-[#2E5A9E] hover:underline"
                              >
                                {src.caseNumber}
                              </Link>
                            </div>
                            <p className="text-slate-600 mt-1 line-clamp-2 italic">
                              &ldquo;{src.excerpt}&rdquo;
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-lg bg-[#DCE8F5] text-[#172642] flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Clean Message Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion();
        }}
        className="bg-white rounded-2xl border border-slate-200/80 p-2 shadow-xs flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about your uploaded case documents..."
          className="flex-1 px-3.5 py-2 text-sm bg-transparent focus:outline-none text-[#172642]"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-xl hover:bg-[#1F3358] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{sending ? "Searching..." : "Send"}</span>
        </button>
      </form>
    </div>
  );
}

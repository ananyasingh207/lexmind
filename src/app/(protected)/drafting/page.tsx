"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FilePenLine,
  Copy,
  Download,
  Sparkles,
  FileText,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { DRAFT_TYPES } from "@/lib/constants";
import { SimpleCaseOption } from "@/components/modals/HearingFormModal";

interface DraftReference {
  documentId: string;
  documentName: string;
  category: string;
  excerpt: string;
}

export default function DraftingPage() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [cases, setCases] = useState<SimpleCaseOption[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(
    searchParams.get("caseId") || ""
  );
  const [draftType, setDraftType] = useState<string>(DRAFT_TYPES[0].id);
  const [customInstructions, setCustomInstructions] = useState("");
  const [generating, setGenerating] = useState(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftText, setDraftText] = useState("");
  const [references, setReferences] = useState<DraftReference[]>([]);

  useEffect(() => {
    async function loadCases() {
      const res = await fetch("/api/cases");
      if (res.ok) {
        const json = await res.json();
        const list: SimpleCaseOption[] = json.cases || [];
        setCases(list);
        if (!searchParams.get("caseId") && list.length > 0) {
          setSelectedCaseId(list[0].id);
        }
      }
    }
    loadCases();
  }, [searchParams]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCaseId) {
      showToast("Please select a case first.", "error");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/drafting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: selectedCaseId,
          draftType,
          customInstructions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to generate draft.", "error");
        return;
      }
      setDraftTitle(data.draft.draftTitle);
      setDraftText(data.draft.content);
      setReferences(data.draft.references || []);
      showToast("Template draft generated.");
    } catch {
      showToast("Network error generating draft.", "error");
    } finally {
      setGenerating(false);
    }
  }

  async function copyDraft() {
    if (!draftText) return;
    await navigator.clipboard.writeText(draftText);
    showToast("Draft copied to clipboard.");
  }

  function downloadDraft() {
    if (!draftText) return;
    const blob = new Blob([draftText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeTitle = (draftTitle || "lexmind-draft")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `${safeTitle}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeTemplate = DRAFT_TYPES.find((d) => d.id === draftType);

  return (
    <div className="space-y-5">
      {/* Subtle Context Line */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Generate editable Indian legal drafts from your case, client, and
          document records.
        </p>
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#DCE8F5] text-[#172642]">
          Template-Based Demo
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-[#172642] mb-1.5">
              Select Case
            </label>
            <select
              required
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-[#FAF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
            >
              {cases.length === 0 ? (
                <option value="">No cases available</option>
              ) : (
                cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172642] mb-2">
              Document Type
            </label>
            <div className="space-y-1.5">
              {DRAFT_TYPES.map((dt) => {
                const selected = draftType === dt.id;
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => setDraftType(dt.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? "bg-[#172642] text-white"
                        : "bg-[#FAF9F8] text-[#172642] hover:bg-slate-100"
                    }`}
                  >
                    {dt.label}
                  </button>
                );
              })}
            </div>
            {activeTemplate && (
              <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                {activeTemplate.description}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172642] mb-1.5">
              Additional Instructions{" "}
              <span className="font-normal text-slate-400">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="e.g., Mention 15-day statutory notice period..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-[#FAF9F8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
            />
          </div>

          <button
            type="submit"
            disabled={generating || cases.length === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-[#172642] hover:bg-[#1F3358] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{generating ? "Generating..." : "Generate Draft"}</span>
          </button>
        </form>

        {/* Right Editable Workspace & References */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FilePenLine className="w-4 h-4 text-[#172642] shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#172642] truncate">
                    {draftTitle || "Draft Editor"}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Demo template output — verify statutory provisions and facts
                    before court use
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={copyDraft}
                  disabled={!draftText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#172642] bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
                <button
                  type="button"
                  onClick={downloadDraft}
                  disabled={!draftText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] disabled:opacity-40 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .TXT
                </button>
              </div>
            </div>

            <div className="p-5">
              <textarea
                rows={19}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Select a case and document type on the left, then click 'Generate Draft' to populate an editable legal draft here..."
                className="w-full p-4 text-xs sm:text-sm font-mono text-slate-800 border border-slate-200 rounded-xl bg-[#FAF9F8]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] leading-relaxed"
              />
            </div>
          </div>

          {/* Source References (shown cleanly once draft is generated) */}
          {draftText && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Source References ({references.length})
              </h3>
              {references.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Populated from case and client metadata (no uploaded documents
                  attached to this case).
                </p>
              ) : (
                <div className="space-y-2.5">
                  {references.map((ref) => (
                    <div
                      key={ref.documentId}
                      className="p-3.5 rounded-xl border border-slate-200/80 bg-[#FAF9F8]/60"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#172642]">
                          <FileText className="w-3.5 h-3.5 text-[#172642]" />
                          <span>{ref.documentName}</span>
                        </div>
                        <StatusBadge value={ref.category} />
                      </div>
                      <p className="text-xs text-slate-600 italic leading-relaxed">
                        &ldquo;{ref.excerpt}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

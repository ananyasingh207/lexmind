"use client";

import React, { useState } from "react";
import { Upload } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { DOCUMENT_CATEGORIES } from "@/lib/constants";
import { SimpleCaseOption } from "./HearingFormModal";

export function DocumentUploadModal({
  open,
  onClose,
  onUploaded,
  cases,
  defaultCaseId,
}: {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
  cases: SimpleCaseOption[];
  defaultCaseId?: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload Legal Document"
      subtitle="Supported formats: PDF, TXT, DOCX (max 10 MB). Text is extracted automatically for AI Assistant search."
      maxWidth="lg"
    >
      {open && (
        <DocumentUploadBody
          key={`${open}-${defaultCaseId ?? ""}`}
          cases={cases}
          defaultCaseId={defaultCaseId}
          onClose={onClose}
          onUploaded={onUploaded}
        />
      )}
    </Modal>
  );
}

function DocumentUploadBody({
  cases,
  defaultCaseId,
  onClose,
  onUploaded,
}: {
  cases: SimpleCaseOption[];
  defaultCaseId?: string;
  onClose: () => void;
  onUploaded: () => void;
}) {
  const { showToast } = useToast();
  const [caseId, setCaseId] = useState(defaultCaseId ?? cases[0]?.id ?? "");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(DOCUMENT_CATEGORIES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!caseId) {
      setError("Please select an associated case.");
      return;
    }
    if (!file) {
      setError("Please select a PDF, TXT, or DOCX file.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("caseId", caseId);
      formData.append("category", category);
      if (name.trim()) formData.append("name", name.trim());
      formData.append("file", file);

      const res = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Document upload failed.");
        return;
      }
      showToast("Document uploaded and text extracted for search.");
      onUploaded();
      onClose();
    } catch {
      setError("Network error while uploading document.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}
      {cases.length === 0 ? (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          Please create a case first before uploading documents.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Associated Case *
            </label>
            <select
              required
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Name (Optional)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Defaults to file name"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Document Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {DOCUMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Select Document File *
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 bg-slate-50 hover:bg-[#DCE8F5]/25 hover:border-[#2E5A9E] cursor-pointer transition-colors">
              <Upload className="w-6 h-6 text-[#2E5A9E] mb-2" />
              <span className="text-sm font-medium text-[#172642]">
                {file ? file.name : "Click to choose a PDF, TXT, or DOCX file"}
              </span>
              <span className="text-xs text-slate-500 mt-1">
                {file
                  ? `${(file.size / 1024).toFixed(1)} KB`
                  : "Maximum file size: 10 MB"}
              </span>
              <input
                type="file"
                accept=".pdf,.txt,.docx"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] disabled:opacity-60"
            >
              {uploading ? "Uploading & Extracting..." : "Upload Document"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

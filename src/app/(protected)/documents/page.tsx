"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Upload,
  Search,
  FileText,
  Download,
  Trash2,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import {
  DOCUMENT_CATEGORIES,
  formatBytes,
  formatDateIN,
} from "@/lib/constants";
import { DocumentUploadModal } from "@/components/modals/DocumentUploadModal";
import { SimpleCaseOption } from "@/components/modals/HearingFormModal";

interface DocumentItem {
  id: string;
  caseId: string;
  name: string;
  category: string;
  fileName: string;
  mimeType: string;
  fileType: string;
  fileSize: number;
  extractedText: string;
  uploadedAt: string;
  case: {
    id: string;
    title: string;
    caseNumber: string;
    client: { fullName: string };
  };
}

export default function DocumentsPage() {
  const { showToast } = useToast();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [cases, setCases] = useState<SimpleCaseOption[]>([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (category) params.set("category", category);

      const [dRes, cRes] = await Promise.all([
        fetch(`/api/documents?${params.toString()}`),
        fetch("/api/cases"),
      ]);
      if (dRes.ok) {
        const json = await dRes.json();
        setDocuments(json.documents || []);
      }
      if (cRes.ok) {
        const json = await cRes.json();
        setCases(json.cases || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, category]);

  useEffect(() => {
    const timer = setTimeout(loadData, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/documents/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Document "${deleteTarget.name}" deleted.`);
        setDeleteTarget(null);
        loadData();
      } else {
        showToast("Failed to delete document.", "error");
      }
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(q.trim() || category);

  return (
    <div className="space-y-5">
      {/* Compact Search, Category Filter & Upload Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search documents or extracted text..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] sm:w-48"
          >
            <option value="">All Categories</option>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setCategory("");
              }}
              className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#172642] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] transition-colors cursor-pointer shrink-0"
        >
          <Upload className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      {/* Clean Minimal Documents Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="divide-y divide-slate-100 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-56 bg-slate-200/70 rounded" />
                  <div className="h-3 w-40 bg-slate-200/50 rounded" />
                </div>
                <div className="h-6 w-20 bg-slate-200/60 rounded-full" />
              </div>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-[#172642] flex items-center justify-center mx-auto mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#172642]">
              No documents found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Upload a PDF, TXT, or DOCX file to extract text and link it to a
              case.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 font-semibold">Document</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Associated Case</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {documents.map((doc) => (
                  <tr
                    key={doc.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <FileText className="w-4 h-4 text-[#172642] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="font-semibold text-[#172642] hover:text-[#2E5A9E] text-left block cursor-pointer"
                          >
                            {doc.name}
                          </button>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {doc.fileType} · {formatBytes(doc.fileSize)} ·{" "}
                            {formatDateIN(doc.uploadedAt)}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge value={doc.category} />
                    </td>

                    <td className="px-4 py-4 text-xs">
                      <Link
                        href={`/cases/${doc.case.id}`}
                        className="font-semibold text-[#172642] hover:text-[#2E5A9E] block"
                      >
                        {doc.case.caseNumber}
                      </Link>
                      <span className="text-slate-500">
                        {doc.case.client.fullName}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={`/api/documents/${doc.id}/download`}
                          className="p-1.5 text-slate-400 hover:text-[#172642] hover:bg-slate-100 rounded-lg transition-colors"
                          title="Download File"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(doc)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Extracted Text Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name || "Document Text"}
        subtitle={
          previewDoc
            ? `${previewDoc.category} · ${previewDoc.case.caseNumber} · ${previewDoc.fileType}`
            : undefined
        }
        maxWidth="2xl"
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>File: {previewDoc.fileName}</span>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/documents/${previewDoc.id}/download?inline=1`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#2E5A9E] font-semibold hover:underline"
                >
                  Open Original File
                </a>
                <span>·</span>
                <a
                  href={`/api/documents/${previewDoc.id}/download`}
                  className="text-[#172642] font-semibold hover:underline"
                >
                  Download
                </a>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF9F8] border border-slate-200/80 max-h-[55vh] overflow-y-auto whitespace-pre-wrap text-xs sm:text-sm text-slate-800 leading-relaxed font-mono">
              {previewDoc.extractedText}
            </div>
          </div>
        )}
      </Modal>

      <DocumentUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={loadData}
        cases={cases}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Document"
        message={`Remove "${deleteTarget?.name}" and its stored file permanently?`}
      />
    </div>
  );
}

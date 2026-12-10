"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  FileText,
  CheckSquare,
  Sparkles,
  User,
  Phone,
  Mail,
  MapPin,
  Plus,
  Download,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Save,
  Bot,
  FilePenLine,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { formatBytes, formatDateIN } from "@/lib/constants";
import { CaseFormModal, SimpleClientOption } from "@/components/modals/CaseFormModal";
import { HearingFormModal, HearingFormValues } from "@/components/modals/HearingFormModal";
import { DocumentUploadModal } from "@/components/modals/DocumentUploadModal";
import { TaskFormModal, TaskFormValues } from "@/components/modals/TaskFormModal";

interface CaseDetail {
  id: string;
  title: string;
  caseNumber: string;
  clientId: string;
  courtName: string;
  courtLevel: string;
  caseType: string;
  partyRole: string;
  opposingParty: string | null;
  filingDate: string;
  status: string;
  description: string | null;
  caseNotes: string | null;
  client: {
    id: string;
    fullName: string;
    email: string | null;
    phone: string;
    address: string | null;
    clientType: string;
    notes: string | null;
  };
  hearings: Array<{
    id: string;
    hearingDate: string;
    courtName: string;
    hearingType: string;
    outcome: string | null;
    adjournmentReason: string | null;
    interimOrderSummary: string | null;
    nextAction: string | null;
    nextHearingDate: string | null;
  }>;
  documents: Array<{
    id: string;
    name: string;
    category: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    extractedText: string;
    uploadedAt: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    description: string | null;
    dueDate: string | null;
    priority: string;
    status: string;
  }>;
}

interface DemoSummary {
  headline: string;
  overview: string;
  proceduralSnapshot: string;
  documentHighlights: string[];
  actionReadiness: string;
}

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const caseId = params.id;

  const [caseData, setCaseData] = useState<CaseDetail | null>(null);
  const [demoSummary, setDemoSummary] = useState<DemoSummary | null>(null);
  const [clients, setClients] = useState<SimpleClientOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "overview" | "hearings" | "documents" | "tasks" | "notes"
  >("overview");

  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Modals
  const [editCaseOpen, setEditCaseOpen] = useState(false);
  const [hearingModalOpen, setHearingModalOpen] = useState(false);
  const [editingHearing, setEditingHearing] =
    useState<Partial<HearingFormValues> | null>(null);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<TaskFormValues> | null>(
    null
  );

  // Confirm delete state
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "hearing" | "document" | "task";
    id: string;
    label: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCase = useCallback(async () => {
    try {
      const [caseRes, clientsRes] = await Promise.all([
        fetch(`/api/cases/${caseId}`),
        fetch("/api/clients"),
      ]);
      if (!caseRes.ok) {
        router.push("/cases");
        return;
      }
      const json = await caseRes.json();
      setCaseData(json.case);
      setDemoSummary(json.demoSummary);
      setNotesDraft(json.case.caseNotes || "");
      if (clientsRes.ok) {
        const cJson = await clientsRes.json();
        setClients(cJson.clients || []);
      }
    } finally {
      setLoading(false);
    }
  }, [caseId, router]);

  useEffect(() => {
    loadCase();
  }, [loadCase]);

  async function saveNotes() {
    if (!caseData) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`/api/cases/${caseData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseNotes: notesDraft }),
      });
      if (res.ok) {
        showToast("Case notes saved.");
        loadCase();
      } else {
        showToast("Failed to save notes.", "error");
      }
    } finally {
      setSavingNotes(false);
    }
  }

  async function toggleTask(taskId: string, currentStatus: string) {
    const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(nextStatus === "Completed" ? "Task completed." : "Task reopened.");
      loadCase();
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.kind === "hearing"
          ? `/api/hearings/${deleteTarget.id}`
          : deleteTarget.kind === "document"
          ? `/api/documents/${deleteTarget.id}`
          : `/api/tasks/${deleteTarget.id}`;
      const res = await fetch(endpoint, { method: "DELETE" });
      if (res.ok) {
        showToast(`${deleteTarget.label} deleted.`);
        setDeleteTarget(null);
        loadCase();
      } else {
        showToast("Failed to delete item.", "error");
      }
    } finally {
      setDeleting(false);
    }
  }

  if (loading || !caseData || !demoSummary) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 w-80 bg-white/80 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-48 bg-white rounded-2xl border border-slate-200/80" />
          <div className="h-48 bg-white rounded-2xl border border-slate-200/80" />
        </div>
        <div className="h-72 bg-white rounded-2xl border border-slate-200/80" />
      </div>
    );
  }

  const caseOption = [
    {
      id: caseData.id,
      caseNumber: caseData.caseNumber,
      title: caseData.title,
      courtName: caseData.courtName,
    },
  ];

  const pendingTasksCount = caseData.tasks.filter(
    (t) => t.status === "Pending"
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/cases"
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#172642] hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded bg-[#DCE8F5] text-[#172642]">
                {caseData.caseNumber}
              </span>
              <StatusBadge value={caseData.status} />
              <StatusBadge value={caseData.partyRole} />
            </div>
            <h2 className="text-xl font-bold text-[#172642] mt-1">
              {caseData.title}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/assistant?caseId=${caseData.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#172642] bg-[#DCE8F5] rounded-lg hover:bg-[#CBE0F4]"
          >
            <Bot className="w-3.5 h-3.5" />
            Ask AI Assistant
          </Link>
          <Link
            href={`/drafting?caseId=${caseData.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#172642] bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
          >
            <FilePenLine className="w-3.5 h-3.5" />
            Draft Document
          </Link>
          <button
            type="button"
            onClick={() => setEditCaseOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358]"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Case
          </button>
        </div>
      </div>

      {/* Case Metadata + Client Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
            Basic Case Information
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <MetaField label="Court Name" value={caseData.courtName} />
            <MetaField label="Court Level" value={caseData.courtLevel} />
            <MetaField label="Case Type" value={caseData.caseType} />
            <MetaField
              label="Filing Date"
              value={formatDateIN(caseData.filingDate)}
            />
            <MetaField
              label="Opposing Party"
              value={caseData.opposingParty || "—"}
            />
            <MetaField label="Party Represented" value={caseData.partyRole} />
          </div>
          {caseData.description && (
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-500 mb-1">
                Case Synopsis
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {caseData.description}
              </p>
            </div>
          )}
        </div>

        {/* Client Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Associated Client
            </h3>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
              {caseData.client.clientType}
            </span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[#DCE8F5] text-[#172642] flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#172642] truncate">
                {caseData.client.fullName}
              </div>
              <Link
                href={`/clients?q=${encodeURIComponent(caseData.client.fullName)}`}
                className="text-xs text-[#2E5A9E] hover:underline"
              >
                View client directory
              </Link>
            </div>
          </div>
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{caseData.client.phone}</span>
            </div>
            {caseData.client.email && (
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{caseData.client.email}</span>
              </div>
            )}
            {caseData.client.address && (
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                <span>{caseData.client.address}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-4 sm:px-6 flex flex-wrap gap-1 bg-slate-50/70">
          {[
            {
              id: "overview",
              label: "Demo AI Summary",
              icon: Sparkles,
            },
            {
              id: "hearings",
              label: `Hearing Timeline (${caseData.hearings.length})`,
              icon: CalendarClock,
            },
            {
              id: "documents",
              label: `Documents (${caseData.documents.length})`,
              icon: FileText,
            },
            {
              id: "tasks",
              label: `Pending & Completed Tasks (${pendingTasksCount})`,
              icon: CheckSquare,
            },
            {
              id: "notes",
              label: "Case Notes",
              icon: Pencil,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`inline-flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors ${
                  active
                    ? "border-[#172642] text-[#172642] bg-white"
                    : "border-transparent text-slate-500 hover:text-[#172642]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* TAB 1: Demo-Generated Case Summary */}
          {activeTab === "overview" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 bg-[#DCE8F5]/55 border border-[#C1D7EE] rounded-xl px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#172642]">
                  <Sparkles className="w-4 h-4 text-[#2E5A9E]" />
                  <span>
                    Local Demo Case Summary (Synthesized from live SQLite records &
                    extracted document text)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-4 rounded-xl border border-slate-200 bg-[#F7F9FC]">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                    Matter Overview
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {demoSummary.overview}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-slate-200 bg-[#F7F9FC]">
                  <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                    Procedural & Hearing Snapshot
                  </h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {demoSummary.proceduralSnapshot}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                  Task & Action Readiness
                </h4>
                <p className="text-sm text-slate-700">
                  {demoSummary.actionReadiness}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-white">
                <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                  Uploaded Document Highlights
                </h4>
                {demoSummary.documentHighlights.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No documents uploaded for this case yet.
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm text-slate-700">
                    {demoSummary.documentHighlights.map((hl, idx) => (
                      <li
                        key={idx}
                        className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs leading-relaxed"
                      >
                        {hl}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Hearing Timeline */}
          {activeTab === "hearings" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172642]">
                  Chronological Hearing Timeline
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingHearing(null);
                    setHearingModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Schedule Hearing
                </button>
              </div>

              {caseData.hearings.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No hearings logged for this case yet.
                </p>
              ) : (
                <div className="relative pl-6 border-l-2 border-[#DCE8F5] space-y-5 ml-2">
                  {caseData.hearings.map((h) => (
                    <div
                      key={h.id}
                      className="relative bg-[#F7F9FC] rounded-xl border border-slate-200 p-4"
                    >
                      <span className="w-3 h-3 rounded-full bg-[#172642] ring-4 ring-white absolute -left-[31px] top-5" />
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-[#172642]">
                              {formatDateIN(h.hearingDate)}
                            </span>
                            <span className="text-xs font-medium text-slate-600">
                              • {h.hearingType}
                            </span>
                            <StatusBadge value={h.outcome || "Scheduled"} />
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {h.courtName}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingHearing({
                                id: h.id,
                                caseId: caseData.id,
                                hearingDate: h.hearingDate,
                                courtName: h.courtName,
                                hearingType: h.hearingType,
                                outcome: h.outcome || "Scheduled",
                                adjournmentReason: h.adjournmentReason || "",
                                interimOrderSummary: h.interimOrderSummary || "",
                                nextAction: h.nextAction || "",
                                nextHearingDate: h.nextHearingDate || "",
                              });
                              setHearingModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-[#172642] rounded hover:bg-white"
                            title="Edit hearing"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "hearing",
                                id: h.id,
                                label: "Hearing record",
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                            title="Delete hearing"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {h.interimOrderSummary && (
                        <div className="mt-2.5 text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-100">
                          <span className="font-semibold text-[#172642]">
                            Order Summary:{" "}
                          </span>
                          {h.interimOrderSummary}
                        </div>
                      )}
                      {h.adjournmentReason && (
                        <div className="mt-2 text-xs text-amber-800">
                          <span className="font-semibold">Adjournment: </span>
                          {h.adjournmentReason}
                        </div>
                      )}
                      {(h.nextAction || h.nextHearingDate) && (
                        <div className="mt-2 text-xs text-[#2E5A9E] font-medium flex flex-wrap gap-3">
                          {h.nextAction && <span>Next Action: {h.nextAction}</span>}
                          {h.nextHearingDate && (
                            <span>
                              Next Date: {formatDateIN(h.nextHearingDate)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Documents */}
          {activeTab === "documents" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172642]">
                  Case Documents & Extracted Text
                </h3>
                <button
                  type="button"
                  onClick={() => setDocModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Upload Document
                </button>
              </div>

              {caseData.documents.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No documents uploaded for this case yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {caseData.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl border border-slate-200 bg-[#F7F9FC] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#172642]">
                            {doc.name}
                          </span>
                          <StatusBadge value={doc.category} />
                          <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                            {doc.fileType} • {formatBytes(doc.fileSize)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                          {doc.extractedText}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={`/api/documents/${doc.id}/download`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#172642] bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "document",
                              id: doc.id,
                              label: doc.name,
                            })
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          title="Delete document"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Tasks */}
          {activeTab === "tasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#172642]">
                  Case Tasks & Filing Deadlines
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setTaskModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Task
                </button>
              </div>

              {caseData.tasks.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No tasks created for this case yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {caseData.tasks.map((t) => {
                    const done = t.status === "Completed";
                    return (
                      <div
                        key={t.id}
                        className="p-4 flex items-start justify-between gap-3 bg-white hover:bg-slate-50"
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleTask(t.id, t.status)}
                            className="mt-0.5 text-slate-400 hover:text-[#172642]"
                          >
                            {done ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </button>
                          <div>
                            <div
                              className={`text-sm font-medium ${
                                done ? "line-through text-slate-400" : "text-[#172642]"
                              }`}
                            >
                              {t.title}
                            </div>
                            {t.description && (
                              <p className="text-xs text-slate-500 mt-0.5">
                                {t.description}
                              </p>
                            )}
                            {t.dueDate && (
                              <div className="text-xs text-[#2E5A9E] mt-1 font-medium">
                                Due: {formatDateIN(t.dueDate)}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge value={t.priority} />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTask({
                                id: t.id,
                                title: t.title,
                                description: t.description || "",
                                caseId: caseData.id,
                                dueDate: t.dueDate || "",
                                priority: t.priority,
                                status: t.status,
                              });
                              setTaskModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-[#172642] rounded"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "task",
                                id: t.id,
                                label: t.title,
                              })
                            }
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Case Notes */}
          {activeTab === "notes" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-[#172642]">
                    Advocate Strategy & Case Notes
                  </h3>
                  <p className="text-xs text-slate-500">
                    Private chamber notes persisted to your case record.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={saveNotes}
                  disabled={savingNotes}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
              <textarea
                rows={8}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Write internal hearing prep points, witness observations, or settlement parameters..."
                className="w-full p-4 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CaseFormModal
        open={editCaseOpen}
        onClose={() => setEditCaseOpen(false)}
        onSaved={loadCase}
        clients={clients}
        initialData={{
          id: caseData.id,
          title: caseData.title,
          caseNumber: caseData.caseNumber,
          clientId: caseData.clientId,
          courtName: caseData.courtName,
          courtLevel: caseData.courtLevel,
          caseType: caseData.caseType,
          partyRole: caseData.partyRole,
          opposingParty: caseData.opposingParty || "",
          filingDate: caseData.filingDate,
          status: caseData.status,
          description: caseData.description || "",
        }}
      />
      <HearingFormModal
        open={hearingModalOpen}
        onClose={() => setHearingModalOpen(false)}
        onSaved={loadCase}
        cases={caseOption}
        defaultCaseId={caseData.id}
        initialData={editingHearing}
      />
      <DocumentUploadModal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        onUploaded={loadCase}
        cases={caseOption}
        defaultCaseId={caseData.id}
      />
      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSaved={loadCase}
        cases={caseOption}
        defaultCaseId={caseData.id}
        initialData={editingTask}
      />
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        title="Confirm Deletion"
        message={`Are you sure you want to delete "${deleteTarget?.label}"?`}
      />
    </div>
  );
}

function MetaField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs font-medium text-slate-400">{label}</div>
      <div className="text-sm font-semibold text-[#172642] mt-0.5">{value}</div>
    </div>
  );
}


"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  UserPlus,
  CalendarPlus,
  Upload,
  FileText,
  CalendarClock,
  CheckSquare,
  Plus,
  Check,
  Pencil,
  Trash2,
  ArrowUpRight,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { formatDateIN } from "@/lib/constants";
import { CaseFormModal, SimpleClientOption } from "@/components/modals/CaseFormModal";
import { ClientFormModal } from "@/components/modals/ClientFormModal";
import { HearingFormModal, SimpleCaseOption } from "@/components/modals/HearingFormModal";
import { DocumentUploadModal } from "@/components/modals/DocumentUploadModal";
import { TaskFormModal, TaskFormValues } from "@/components/modals/TaskFormModal";

interface DashboardData {
  stats: {
    totalCases: number;
    activeCases: number;
    pendingCases: number;
    closedCases: number;
    totalClients: number;
    upcomingHearings: number;
    pendingTasks: number;
  };
  upcomingHearings: Array<{
    id: string;
    hearingDate: string;
    courtName: string;
    hearingType: string;
    outcome: string | null;
    case: {
      id: string;
      title: string;
      caseNumber: string;
      client: { id: string; fullName: string };
    };
  }>;
  recentActivity: Array<{
    id: string;
    kind: "case" | "document" | "hearing" | "task";
    title: string;
    subtitle: string;
    timestamp: string;
    href: string;
  }>;
  tasks: Array<{
    id: string;
    title: string;
    description: string | null;
    caseId: string | null;
    dueDate: string | null;
    priority: string;
    status: string;
    case: { id: string; caseNumber: string; title: string } | null;
  }>;
}

function getDayAndMonthYear(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.toLocaleDateString("en-IN", { day: "2-digit" });
  const month = d.toLocaleDateString("en-IN", { month: "short" });
  const year = String(d.getFullYear()).slice(-2);
  return { day, monthYear: `${month} '${year}` };
}

export default function DashboardPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<DashboardData | null>(null);
  const [clients, setClients] = useState<SimpleClientOption[]>([]);
  const [cases, setCases] = useState<SimpleCaseOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [taskFilter, setTaskFilter] = useState<"Pending" | "Completed" | "All">(
    "Pending"
  );

  // Modals
  const [caseModalOpen, setCaseModalOpen] = useState(false);
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [hearingModalOpen, setHearingModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<TaskFormValues> | null>(
    null
  );
  const [deleteTaskId, setDeleteTaskId] = useState<string | null>(null);
  const [deletingTask, setDeletingTask] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [dashRes, clientsRes, casesRes] = await Promise.all([
        fetch("/api/dashboard"),
        fetch("/api/clients"),
        fetch("/api/cases"),
      ]);
      if (dashRes.ok) setData(await dashRes.json());
      if (clientsRes.ok) {
        const cJson = await clientsRes.json();
        setClients(cJson.clients || []);
      }
      if (casesRes.ok) {
        const kJson = await casesRes.json();
        setCases(kJson.cases || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function toggleTaskStatus(taskId: string, currentStatus: string) {
    const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      showToast(
        nextStatus === "Completed" ? "Task marked completed." : "Task reopened."
      );
      loadAll();
    } else {
      showToast("Failed to update task.", "error");
    }
  }

  async function confirmDeleteTask() {
    if (!deleteTaskId) return;
    setDeletingTask(true);
    try {
      const res = await fetch(`/api/tasks/${deleteTaskId}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Task deleted.");
        setDeleteTaskId(null);
        loadAll();
      } else {
        showToast("Failed to delete task.", "error");
      }
    } finally {
      setDeletingTask(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-96 bg-white/70 rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-80 bg-white rounded-2xl border border-slate-200/70" />
          <div className="lg:col-span-4 h-80 bg-white rounded-2xl border border-slate-200/70" />
        </div>
      </div>
    );
  }

  const { stats } = data;
  const filteredTasks = data.tasks.filter((t) =>
    taskFilter === "All" ? true : t.status === taskFilter
  );

  return (
    <div className="space-y-7">
      {/* Quick Actions Row */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setCaseModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] hover:bg-[#1F3358] rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Case
        </button>
        <button
          type="button"
          onClick={() => setClientModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#172642] bg-white border border-slate-200/90 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#172642]" />
          Add Client
        </button>
        <button
          type="button"
          onClick={() => setHearingModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#172642] bg-white border border-slate-200/90 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4 text-[#172642]" />
          Schedule Hearing
        </button>
        <button
          type="button"
          onClick={() => setDocModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-[#172642] bg-white border border-slate-200/90 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <Upload className="w-4 h-4 text-[#172642]" />
          Upload Document
        </button>
      </div>

      {/* Main 2-Column Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-8">
          {/* Open Minimalist Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-1">
            <OpenMetric
              label="Total Cases"
              value={stats.totalCases}
              href="/cases"
            />
            <OpenMetric
              label="Active Cases"
              value={stats.activeCases}
              href="/cases?status=Active"
            />
            <OpenMetric
              label="Total Clients"
              value={stats.totalClients}
              href="/clients"
            />
            <OpenMetric
              label="Upcoming Hearings"
              value={stats.upcomingHearings}
              href="/hearings"
            />
            <OpenMetric label="Pending Tasks" value={stats.pendingTasks} />
          </div>

          {/* Upcoming Hearings */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172642]">
                Upcoming Hearings
              </h2>
              <Link
                href="/hearings"
                className="text-xs font-semibold text-[#172642] hover:text-[#2E5A9E] inline-flex items-center gap-1 transition-colors"
              >
                View All <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {data.upcomingHearings.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No upcoming hearings scheduled.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.upcomingHearings.slice(0, 4).map((h) => {
                    const { day, monthYear } = getDayAndMonthYear(h.hearingDate);
                    return (
                      <Link
                        key={h.id}
                        href={`/cases/${h.case.id}`}
                        className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-12 text-center shrink-0">
                            <div className="text-xl font-bold text-[#172642] leading-none">
                              {day}
                            </div>
                            <div className="text-[11px] font-medium text-slate-500 mt-1">
                              {monthYear}
                            </div>
                          </div>

                          <div
                            aria-hidden="true"
                            className="w-[2px] h-9 rounded-full bg-[#172642] shrink-0"
                          />

                          <div className="min-w-0">
                            <div className="text-sm font-bold text-[#172642] truncate">
                              {h.case.caseNumber}
                            </div>
                            <div className="text-xs text-slate-500 truncate mt-0.5">
                              {h.case.client.fullName}
                            </div>
                          </div>
                        </div>

                        <div className="text-xs text-slate-500 text-right max-w-[200px] hidden sm:block">
                          {h.courtName}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Tasks & Deadlines */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#172642]">
                Tasks & Deadlines
              </h2>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1 text-xs">
                  {(["Pending", "Completed", "All"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTaskFilter(tab)}
                      className={`px-3 py-1 rounded-full font-medium transition-colors cursor-pointer ${
                        taskFilter === tab
                          ? "bg-[#172642] text-white font-semibold"
                          : "text-slate-500 hover:text-[#172642]"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingTask(null);
                    setTaskModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#172642] hover:bg-[#DCE8F5]/70 rounded-lg transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Task
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {filteredTasks.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No {taskFilter.toLowerCase()} tasks found.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredTasks.slice(0, 5).map((task) => {
                    const isDone = task.status === "Completed";
                    return (
                      <div
                        key={task.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 group"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleTaskStatus(task.id, task.status)}
                            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isDone
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "border-slate-300 bg-white hover:border-[#172642]"
                            }`}
                            title={isDone ? "Mark as Pending" : "Mark as Completed"}
                          >
                            {isDone && <Check className="w-3.5 h-3.5" />}
                          </button>

                          <div className="min-w-0">
                            <div
                              className={`text-sm font-medium ${
                                isDone
                                  ? "line-through text-slate-400"
                                  : "text-[#172642]"
                              }`}
                            >
                              {task.title}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                              {task.case && (
                                <Link
                                  href={`/cases/${task.case.id}`}
                                  className="hover:text-[#2E5A9E] font-medium"
                                >
                                  {task.case.caseNumber}
                                </Link>
                              )}
                              {task.case && task.dueDate && <span>•</span>}
                              {task.dueDate && (
                                <span>Due {formatDateIN(task.dueDate)}</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <StatusBadge value={task.priority} />
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTask({
                                id: task.id,
                                title: task.title,
                                description: task.description || "",
                                caseId: task.caseId || "",
                                dueDate: task.dueDate || "",
                                priority: task.priority,
                                status: task.status,
                              });
                              setTaskModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-[#172642] rounded-md hover:bg-slate-100 opacity-70 group-hover:opacity-100"
                            title="Edit task"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTaskId(task.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 opacity-70 group-hover:opacity-100"
                            title="Delete task"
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
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-8">
          {/* Case Overview Donut */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172642]">
                Case Overview
              </h2>
              <Link
                href="/cases"
                className="text-xs font-semibold text-[#172642] hover:text-[#D96B27] inline-flex items-center gap-1 transition-colors"
              >
                All Cases <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
              <CaseDonutOverview
                total={stats.totalCases}
                active={stats.activeCases}
                pending={stats.pendingCases}
                closed={stats.closedCases}
              />
            </div>
          </section>

          {/* Recent Activity */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-[#172642]">
              Recent Activity
            </h2>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              {data.recentActivity.length === 0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  No recent activity yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recentActivity.slice(0, 3).map((act) => (
                    <Link
                      key={act.id}
                      href={act.href}
                      className="px-4 py-3.5 flex items-center gap-3.5 hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate-200/90 text-[#172642] flex items-center justify-center shrink-0">
                        {act.kind === "case" && <Briefcase className="w-4 h-4" />}
                        {act.kind === "document" && (
                          <FileText className="w-4 h-4" />
                        )}
                        {act.kind === "hearing" && (
                          <CalendarClock className="w-4 h-4" />
                        )}
                        {act.kind === "task" && <CheckSquare className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#172642] truncate">
                          {act.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          · {formatDateIN(act.timestamp)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Modals */}
      <CaseFormModal
        open={caseModalOpen}
        onClose={() => setCaseModalOpen(false)}
        onSaved={loadAll}
        clients={clients}
      />
      <ClientFormModal
        open={clientModalOpen}
        onClose={() => setClientModalOpen(false)}
        onSaved={loadAll}
      />
      <HearingFormModal
        open={hearingModalOpen}
        onClose={() => setHearingModalOpen(false)}
        onSaved={loadAll}
        cases={cases}
      />
      <DocumentUploadModal
        open={docModalOpen}
        onClose={() => setDocModalOpen(false)}
        onUploaded={loadAll}
        cases={cases}
      />
      <TaskFormModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onSaved={loadAll}
        cases={cases}
        initialData={editingTask}
      />
      <ConfirmDialog
        open={Boolean(deleteTaskId)}
        onClose={() => setDeleteTaskId(null)}
        onConfirm={confirmDeleteTask}
        loading={deletingTask}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
      />
    </div>
  );
}

function OpenMetric({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href?: string;
}) {
  const content = (
    <div className="group">
      <div className="text-3xl font-bold text-[#172642] tracking-tight leading-none">
        {value}
      </div>
      <div className="w-7 h-[2px] bg-[#172642] rounded-full mt-2 mb-2 group-hover:w-10 transition-all" />
      <div className="text-xs font-medium text-slate-600">{label}</div>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

function CaseDonutOverview({
  total,
  active,
  pending,
  closed,
}: {
  total: number;
  active: number;
  pending: number;
  closed: number;
}) {
  const safeTotal = Math.max(total, 1);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const activeLen = (active / safeTotal) * circumference;
  const pendingLen = (pending / safeTotal) * circumference;
  const closedLen = (closed / safeTotal) * circumference;

  const activePct = total ? Math.round((active / total) * 100) : 0;
  const pendingPct = total ? Math.round((pending / total) * 100) : 0;
  const closedPct = total ? Math.round((closed / total) * 100) : 0;

  return (
    <div className="flex items-center gap-5">
      {/* SVG Donut */}
      <div className="relative w-28 h-28 shrink-0">
        <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90">
          <circle
            cx="54"
            cy="54"
            r={radius}
            fill="none"
            stroke="#ECEEF2"
            strokeWidth="12"
          />
          {total > 0 && (
            <>
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="#5B8C5A"
                strokeWidth="12"
                strokeDasharray={`${activeLen} ${circumference}`}
                strokeDashoffset={0}
              />
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="#EAB34B"
                strokeWidth="12"
                strokeDasharray={`${pendingLen} ${circumference}`}
                strokeDashoffset={-activeLen}
              />
              <circle
                cx="54"
                cy="54"
                r={radius}
                fill="none"
                stroke="#B8BDC4"
                strokeWidth="12"
                strokeDasharray={`${closedLen} ${circumference}`}
                strokeDashoffset={-(activeLen + pendingLen)}
              />
            </>
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-bold text-[#172642] leading-none">
            {total}
          </span>
          <span className="text-[11px] font-medium text-slate-500 mt-0.5">
            {total === 1 ? "Case" : "Cases"}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-2.5 text-xs">
        <LegendRow
          dotColor="bg-[#5B8C5A]"
          label="Active"
          count={active}
          pct={activePct}
        />
        <LegendRow
          dotColor="bg-[#EAB34B]"
          label="Pending"
          count={pending}
          pct={pendingPct}
        />
        <LegendRow
          dotColor="bg-[#B8BDC4]"
          label="Closed"
          count={closed}
          pct={closedPct}
        />
      </div>
    </div>
  );
}

function LegendRow({
  dotColor,
  label,
  count,
  pct,
}: {
  dotColor: string;
  label: string;
  count: number;
  pct: number;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span className={`w-2.5 h-2.5 rounded-full ${dotColor}`} />
        <span className="font-medium text-slate-700">{label}</span>
      </div>
      <span className="text-slate-600 font-medium tabular-nums">
        {count} ({pct}%)
      </span>
    </div>
  );
}

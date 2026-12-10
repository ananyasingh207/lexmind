"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, CalendarClock, Pencil, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { formatDateIN } from "@/lib/constants";
import {
  HearingFormModal,
  HearingFormValues,
  SimpleCaseOption,
} from "@/components/modals/HearingFormModal";

interface HearingItem {
  id: string;
  caseId: string;
  hearingDate: string;
  courtName: string;
  hearingType: string;
  outcome: string | null;
  adjournmentReason: string | null;
  interimOrderSummary: string | null;
  nextAction: string | null;
  nextHearingDate: string | null;
  case: {
    id: string;
    title: string;
    caseNumber: string;
    client: { id: string; fullName: string };
  };
}

function getDayAndMonthYear(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.toLocaleDateString("en-IN", { day: "2-digit" });
  const month = d.toLocaleDateString("en-IN", { month: "short" });
  const year = String(d.getFullYear()).slice(-2);
  return { day, monthYear: `${month} '${year}` };
}

export default function HearingsPage() {
  const { showToast } = useToast();
  const [hearings, setHearings] = useState<HearingItem[]>([]);
  const [cases, setCases] = useState<SimpleCaseOption[]>([]);
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("upcoming");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHearing, setEditingHearing] =
    useState<Partial<HearingFormValues> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HearingItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ filter });
      if (q.trim()) params.set("q", q.trim());

      const [hRes, cRes] = await Promise.all([
        fetch(`/api/hearings?${params.toString()}`),
        fetch("/api/cases"),
      ]);
      if (hRes.ok) {
        const json = await hRes.json();
        setHearings(json.hearings || []);
      }
      if (cRes.ok) {
        const json = await cRes.json();
        setCases(json.cases || []);
      }
    } finally {
      setLoading(false);
    }
  }, [filter, q]);

  useEffect(() => {
    const timer = setTimeout(loadData, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/hearings/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Hearing record deleted.");
        setDeleteTarget(null);
        loadData();
      } else {
        showToast("Failed to delete hearing.", "error");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Compact Top Strip: Tabs, Search & Schedule Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 text-xs self-start">
          {(
            [
              { id: "upcoming", label: "Upcoming" },
              { id: "past", label: "Past" },
              { id: "all", label: "All Hearings" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                filter === tab.id
                  ? "bg-[#172642] text-white font-semibold"
                  : "text-slate-600 hover:text-[#172642] hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search case or court..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingHearing(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Schedule Hearing
          </button>
        </div>
      </div>

      {/* Clean Editorial Hearings List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="divide-y divide-slate-100 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-5 py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-10 bg-slate-200/70 rounded" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-60 bg-slate-200/70 rounded" />
                    <div className="h-3 w-48 bg-slate-200/50 rounded" />
                  </div>
                </div>
                <div className="h-6 w-20 bg-slate-200/60 rounded-full" />
              </div>
            ))}
          </div>
        ) : hearings.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-[#172642] flex items-center justify-center mx-auto mb-3">
              <CalendarClock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#172642]">
              No {filter === "all" ? "" : filter} hearings found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Schedule a hearing date to keep your cause list updated.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {hearings.map((h) => {
              const { day, monthYear } = getDayAndMonthYear(h.hearingDate);
              const noteLine =
                h.interimOrderSummary ||
                h.adjournmentReason ||
                h.nextAction ||
                "";

              return (
                <div
                  key={h.id}
                  className="px-5 py-4 hover:bg-slate-50/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                    {/* Date Column */}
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
                      className="w-[2px] h-10 rounded-full bg-[#172642] shrink-0"
                    />

                    {/* Matter & Court Hierarchy */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <Link
                          href={`/cases/${h.case.id}`}
                          className="text-sm font-bold text-[#172642] hover:text-[#2E5A9E] transition-colors"
                        >
                          {h.case.caseNumber}
                        </Link>
                        <span className="text-xs font-medium text-slate-600">
                          · {h.hearingType}
                        </span>
                        <span className="text-xs text-slate-400 truncate">
                          · {h.case.client.fullName}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 mt-0.5 truncate">
                        {h.courtName}
                        {h.nextHearingDate &&
                          ` · Next: ${formatDateIN(h.nextHearingDate)}`}
                      </div>

                      {noteLine && (
                        <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                          {noteLine}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status & Quiet Row Actions */}
                  <div className="flex items-center justify-end gap-2 shrink-0 pl-16 sm:pl-0">
                    <StatusBadge value={h.outcome || "Scheduled"} />
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHearing({
                          id: h.id,
                          caseId: h.caseId,
                          hearingDate: h.hearingDate,
                          courtName: h.courtName,
                          hearingType: h.hearingType,
                          outcome: h.outcome || "Scheduled",
                          adjournmentReason: h.adjournmentReason || "",
                          interimOrderSummary: h.interimOrderSummary || "",
                          nextAction: h.nextAction || "",
                          nextHearingDate: h.nextHearingDate || "",
                        });
                        setModalOpen(true);
                      }}
                      className="p-1.5 text-slate-400 hover:text-[#172642] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Edit hearing"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(h)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete hearing"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <HearingFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadData}
        cases={cases}
        initialData={editingHearing}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Hearing Record"
        message={`Delete the hearing on ${formatDateIN(
          deleteTarget?.hearingDate
        )} for ${deleteTarget?.case.caseNumber}?`}
      />
    </div>
  );
}

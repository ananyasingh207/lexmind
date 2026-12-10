"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Pencil, Trash2, Briefcase, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { CASE_STATUSES, CASE_TYPES } from "@/lib/constants";
import {
  CaseFormModal,
  CaseFormValues,
  SimpleClientOption,
} from "@/components/modals/CaseFormModal";

interface CaseItem {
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
  client: { id: string; fullName: string; clientType: string };
}

export default function CasesPage() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [allMatchedCases, setAllMatchedCases] = useState<CaseItem[]>([]);
  const [clients, setClients] = useState<SimpleClientOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [caseTypeFilter, setCaseTypeFilter] = useState("");
  const [courtFilter, setCourtFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || ""
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Partial<CaseFormValues> | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<CaseItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (caseTypeFilter) params.set("caseType", caseTypeFilter);
      if (courtFilter.trim()) params.set("court", courtFilter.trim());

      const [casesRes, clientsRes] = await Promise.all([
        fetch(`/api/cases?${params.toString()}`),
        fetch("/api/clients"),
      ]);
      if (casesRes.ok) {
        const json = await casesRes.json();
        setAllMatchedCases(json.cases || []);
      }
      if (clientsRes.ok) {
        const json = await clientsRes.json();
        setClients(json.clients || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q, caseTypeFilter, courtFilter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 180);
    return () => clearTimeout(timer);
  }, [loadData]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: allMatchedCases.length,
      Active: 0,
      Pending: 0,
      Closed: 0,
    };
    for (const c of allMatchedCases) {
      if (counts[c.status] !== undefined) counts[c.status] += 1;
    }
    return counts;
  }, [allMatchedCases]);

  const visibleCases = useMemo(() => {
    if (!statusFilter) return allMatchedCases;
    return allMatchedCases.filter((c) => c.status === statusFilter);
  }, [allMatchedCases, statusFilter]);

  const hasActiveFilters = Boolean(
    q.trim() || caseTypeFilter || courtFilter.trim() || statusFilter
  );

  function clearFilters() {
    setQ("");
    setCaseTypeFilter("");
    setCourtFilter("");
    setStatusFilter("");
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/cases/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Case ${deleteTarget.caseNumber} deleted.`);
        setDeleteTarget(null);
        loadData();
      } else {
        showToast("Failed to delete case.", "error");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top Bar: Status Tabs + New Case */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 text-xs">
          {[
            { label: "All", value: "" },
            ...CASE_STATUSES.map((s) => ({ label: s, value: s })),
          ].map((tab) => {
            const active = statusFilter === tab.value;
            const count = statusCounts[tab.label] ?? 0;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3.5 py-1.5 rounded-full font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#172642] text-white font-semibold"
                    : "text-slate-600 hover:text-[#172642] hover:bg-white"
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCase(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Case
        </button>
      </div>

      {/* Compact Search & Filter Strip */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or case number..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
          />
        </div>

        <select
          value={caseTypeFilter}
          onChange={(e) => setCaseTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] sm:w-48"
        >
          <option value="">All Case Types</option>
          {CASE_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={courtFilter}
          onChange={(e) => setCourtFilter(e.target.value)}
          placeholder="Filter by court..."
          className="px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] sm:w-44"
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 hover:text-[#172642] bg-white border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {/* Clean Minimal Case Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="divide-y divide-slate-100 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-64 bg-slate-200/70 rounded" />
                  <div className="h-3 w-44 bg-slate-200/50 rounded" />
                </div>
                <div className="h-6 w-16 bg-slate-200/60 rounded-full" />
              </div>
            ))}
          </div>
        ) : visibleCases.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-[#172642] flex items-center justify-center mx-auto mb-3">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#172642]">
              No cases match your criteria
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Create a new case or clear active filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 font-semibold">Case</th>
                  <th className="px-4 py-3 font-semibold">Court & Type</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleCases.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/60 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/cases/${c.id}`}
                        className="font-semibold text-[#172642] hover:text-[#2E5A9E] transition-colors block"
                      >
                        {c.title}
                      </Link>
                      <div className="text-xs text-slate-500 mt-0.5">
                        <span className="font-medium text-slate-600">
                          {c.caseNumber}
                        </span>
                        {" · "}
                        {c.client.fullName}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <div className="text-xs font-medium text-slate-700">
                        {c.courtName}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {c.caseType} · {c.partyRole}
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge value={c.status} />
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCase({
                              id: c.id,
                              title: c.title,
                              caseNumber: c.caseNumber,
                              clientId: c.clientId,
                              courtName: c.courtName,
                              courtLevel: c.courtLevel,
                              caseType: c.caseType,
                              partyRole: c.partyRole,
                              opposingParty: c.opposingParty || "",
                              filingDate: c.filingDate,
                              status: c.status,
                              description: c.description || "",
                            });
                            setModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#172642] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Case"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(c)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Case"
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

      <CaseFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={loadData}
        clients={clients}
        initialData={editingCase}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Case Record"
        message={`Deleting "${deleteTarget?.caseNumber}" will also remove its hearings, tasks, and uploaded documents. Continue?`}
      />
    </div>
  );
}

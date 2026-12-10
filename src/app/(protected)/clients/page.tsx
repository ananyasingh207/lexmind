"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  Phone,
  Mail,
  MapPin,
  X,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/Toast";
import { CLIENT_TYPES, formatDateIN } from "@/lib/constants";
import {
  ClientFormModal,
  ClientFormValues,
} from "@/components/modals/ClientFormModal";

interface ClientListItem {
  id: string;
  fullName: string;
  email: string | null;
  phone: string;
  address: string | null;
  clientType: string;
  notes: string | null;
  createdAt: string;
  _count: { cases: number };
}

interface ClientDetail extends ClientListItem {
  cases: Array<{
    id: string;
    title: string;
    caseNumber: string;
    courtName: string;
    caseType: string;
    status: string;
    filingDate: string;
  }>;
}

export default function ClientsPage() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [clients, setClients] = useState<ClientListItem[]>([]);
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [typeFilter, setTypeFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] =
    useState<Partial<ClientFormValues> | null>(null);

  const [viewingClient, setViewingClient] = useState<ClientDetail | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClientListItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadClients = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`/api/clients?${params.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setClients(json.clients || []);
      }
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(loadClients, 180);
    return () => clearTimeout(timer);
  }, [loadClients]);

  const visibleClients = useMemo(() => {
    if (!typeFilter) return clients;
    return clients.filter((c) => c.clientType === typeFilter);
  }, [clients, typeFilter]);

  async function openClientDetail(id: string) {
    const res = await fetch(`/api/clients/${id}`);
    if (res.ok) {
      const json = await res.json();
      setViewingClient(json.client);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/clients/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast(`Client "${deleteTarget.fullName}" deleted.`);
        setDeleteTarget(null);
        loadClients();
      } else {
        showToast("Failed to delete client.", "error");
      }
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(q.trim() || typeFilter);

  return (
    <div className="space-y-5">
      {/* Compact Search, Filter & Primary Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search clients by name, phone, or email..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642] sm:w-48"
          >
            <option value="">All Client Types</option>
            {CLIENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setTypeFilter("");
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
          onClick={() => {
            setEditingClient(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Client
        </button>
      </div>

      {/* Clean Minimal Client Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="divide-y divide-slate-100 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-52 bg-slate-200/70 rounded" />
                  <div className="h-3 w-64 bg-slate-200/50 rounded" />
                </div>
                <div className="h-6 w-16 bg-slate-200/60 rounded-full" />
              </div>
            ))}
          </div>
        ) : visibleClients.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-[#172642] flex items-center justify-center mx-auto mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-[#172642]">
              No clients found
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Add a new client to start linking cases and documents.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 font-semibold">Client</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Cases</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleClients.map((cl) => (
                  <tr
                    key={cl.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => openClientDetail(cl.id)}
                        className="font-semibold text-[#172642] hover:text-[#2E5A9E] text-left block cursor-pointer"
                      >
                        {cl.fullName}
                      </button>
                      <div className="text-xs text-slate-500 mt-0.5 truncate max-w-md">
                        <span>{cl.clientType}</span>
                        {cl.address && <span> · {cl.address}</span>}
                      </div>
                    </td>

                    <td className="px-4 py-4 text-xs">
                      <div className="font-medium text-slate-700">{cl.phone}</div>
                      {cl.email && (
                        <div className="text-slate-500 mt-0.5">{cl.email}</div>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => openClientDetail(cl.id)}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCE8F5] text-[#172642] hover:bg-[#CBE0F4] transition-colors cursor-pointer"
                      >
                        {cl._count.cases}{" "}
                        {cl._count.cases === 1 ? "case" : "cases"}
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClient({
                              id: cl.id,
                              fullName: cl.fullName,
                              email: cl.email || "",
                              phone: cl.phone,
                              address: cl.address || "",
                              clientType: cl.clientType,
                              notes: cl.notes || "",
                            });
                            setFormOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-[#172642] hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit Client"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cl)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Client"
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

      {/* Client Details Modal */}
      <Modal
        open={Boolean(viewingClient)}
        onClose={() => setViewingClient(null)}
        title={viewingClient?.fullName || "Client Details"}
        subtitle={viewingClient?.clientType}
        maxWidth="xl"
      >
        {viewingClient && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#FAF9F8] p-4 rounded-xl border border-slate-200/80 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Phone className="w-4 h-4 text-[#172642]" />
                <span>{viewingClient.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-[#172642]" />
                <span>{viewingClient.email || "No email provided"}</span>
              </div>
              <div className="sm:col-span-2 flex items-start gap-2 text-slate-700">
                <MapPin className="w-4 h-4 text-[#172642] shrink-0 mt-0.5" />
                <span>{viewingClient.address || "No address provided"}</span>
              </div>
            </div>

            {viewingClient.notes && (
              <div className="text-xs text-slate-600 bg-white border border-slate-200/80 rounded-xl p-3">
                <span className="font-semibold text-[#172642]">Notes: </span>
                {viewingClient.notes}
              </div>
            )}

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Associated Cases ({viewingClient.cases.length})
              </h4>
              {viewingClient.cases.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No cases associated with this client yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {viewingClient.cases.map((c) => (
                    <Link
                      key={c.id}
                      href={`/cases/${c.id}`}
                      onClick={() => setViewingClient(null)}
                      className="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 hover:border-[#172642]/40 hover:bg-slate-50 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#172642]">
                          {c.caseNumber} — {c.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {c.courtName} · Filed {formatDateIN(c.filingDate)}
                        </div>
                      </div>
                      <StatusBadge value={c.status} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ClientFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={loadClients}
        initialData={editingClient}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Client"
        message={`Deleting "${deleteTarget?.fullName}" will also delete their ${deleteTarget?._count.cases || 0} linked case(s). Are you sure?`}
      />
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import {
  CASE_STATUSES,
  CASE_TYPES,
  COURT_LEVELS,
  PARTY_ROLES,
  toInputDate,
} from "@/lib/constants";

export interface SimpleClientOption {
  id: string;
  fullName: string;
}

export interface CaseFormValues {
  id?: string;
  title: string;
  caseNumber: string;
  clientId: string;
  courtName: string;
  courtLevel: string;
  caseType: string;
  partyRole: string;
  opposingParty: string;
  filingDate: string;
  status: string;
  description: string;
}

export function CaseFormModal({
  open,
  onClose,
  onSaved,
  clients,
  initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  clients: SimpleClientOption[];
  initialData?: Partial<CaseFormValues> | null;
}) {
  const isEdit = Boolean(initialData?.id);
  const formKey = `${open}-${initialData?.id ?? "new"}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Case Details" : "Register New Case"}
      subtitle="Capture court filing metadata, client representation, and status."
      maxWidth="2xl"
    >
      {open && (
        <CaseFormBody
          key={formKey}
          isEdit={isEdit}
          clients={clients}
          initialData={initialData}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

function CaseFormBody({
  isEdit,
  clients,
  initialData,
  onClose,
  onSaved,
}: {
  isEdit: boolean;
  clients: SimpleClientOption[];
  initialData?: Partial<CaseFormValues> | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [caseNumber, setCaseNumber] = useState(initialData?.caseNumber ?? "");
  const [clientId, setClientId] = useState(
    initialData?.clientId ?? clients[0]?.id ?? ""
  );
  const [courtName, setCourtName] = useState(initialData?.courtName ?? "");
  const [courtLevel, setCourtLevel] = useState<string>(
    initialData?.courtLevel ?? COURT_LEVELS[0]
  );
  const [caseType, setCaseType] = useState<string>(
    initialData?.caseType ?? CASE_TYPES[0]
  );
  const [partyRole, setPartyRole] = useState<string>(
    initialData?.partyRole ?? "Petitioner"
  );
  const [opposingParty, setOpposingParty] = useState(
    initialData?.opposingParty ?? ""
  );
  const [filingDate, setFilingDate] = useState(
    initialData?.filingDate
      ? toInputDate(initialData.filingDate)
      : toInputDate(new Date())
  );
  const [status, setStatus] = useState<string>(initialData?.status ?? "Active");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!clientId) {
      setError("Please add or select a client before creating a case.");
      return;
    }
    setSaving(true);
    try {
      const url = isEdit ? `/api/cases/${initialData?.id}` : "/api/cases";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          caseNumber,
          clientId,
          courtName,
          courtLevel,
          caseType,
          partyRole,
          opposingParty,
          filingDate,
          status,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save case.");
        return;
      }
      showToast(isEdit ? "Case updated successfully." : "Case created successfully.");
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving case.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {error}
        </div>
      )}
      {clients.length === 0 ? (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          You don&apos;t have any clients yet. Please add a client first from the
          Clients section or Quick Actions.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Case Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sharma Traders vs. Apex Logistics Ltd."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Case Number *
              </label>
              <input
                type="text"
                required
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                placeholder="e.g., CS(COMM) 412/2026"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Client *
              </label>
              <select
                required
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Court Name *
              </label>
              <input
                type="text"
                required
                value={courtName}
                onChange={(e) => setCourtName(e.target.value)}
                placeholder="e.g., High Court of Judicature at Bombay"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Court Level *
              </label>
              <select
                value={courtLevel}
                onChange={(e) => setCourtLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {COURT_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Case Type *
              </label>
              <select
                value={caseType}
                onChange={(e) => setCaseType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {CASE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Party Role *
              </label>
              <select
                value={partyRole}
                onChange={(e) => setPartyRole(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {PARTY_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Opposing Party
              </label>
              <input
                type="text"
                value={opposingParty}
                onChange={(e) => setOpposingParty(e.target.value)}
                placeholder="Opposing party name"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Filing Date *
              </label>
              <input
                type="date"
                required
                value={filingDate}
                onChange={(e) => setFilingDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Case Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {CASE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Case Description / Synopsis
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Summary of dispute, claims, and relief sought..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>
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
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] disabled:opacity-60"
            >
              {saving ? "Saving..." : isEdit ? "Update Case" : "Create Case"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

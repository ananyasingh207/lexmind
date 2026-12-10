"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { HEARING_OUTCOMES, HEARING_TYPES, toInputDate } from "@/lib/constants";

export interface SimpleCaseOption {
  id: string;
  caseNumber: string;
  title: string;
  courtName?: string;
}

export interface HearingFormValues {
  id?: string;
  caseId: string;
  hearingDate: string;
  courtName: string;
  hearingType: string;
  outcome: string;
  adjournmentReason: string;
  interimOrderSummary: string;
  nextAction: string;
  nextHearingDate: string;
}

export function HearingFormModal({
  open,
  onClose,
  onSaved,
  cases,
  defaultCaseId,
  initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  cases: SimpleCaseOption[];
  defaultCaseId?: string;
  initialData?: Partial<HearingFormValues> | null;
}) {
  const isEdit = Boolean(initialData?.id);
  const formKey = `${open}-${initialData?.id ?? "new"}-${defaultCaseId ?? ""}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Hearing Record" : "Schedule Court Hearing"}
      subtitle="Log court dates, outcomes, adjournments, and interim orders."
      maxWidth="2xl"
    >
      {open && (
        <HearingFormBody
          key={formKey}
          isEdit={isEdit}
          cases={cases}
          defaultCaseId={defaultCaseId}
          initialData={initialData}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

function HearingFormBody({
  isEdit,
  cases,
  defaultCaseId,
  initialData,
  onClose,
  onSaved,
}: {
  isEdit: boolean;
  cases: SimpleCaseOption[];
  defaultCaseId?: string;
  initialData?: Partial<HearingFormValues> | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const initialCaseId =
    initialData?.caseId ?? defaultCaseId ?? cases[0]?.id ?? "";
  const initialMatched = cases.find((c) => c.id === initialCaseId);

  const [caseId, setCaseId] = useState(initialCaseId);
  const [hearingDate, setHearingDate] = useState(
    initialData?.hearingDate
      ? toInputDate(initialData.hearingDate)
      : toInputDate(new Date())
  );
  const [courtName, setCourtName] = useState(
    initialData?.courtName ?? initialMatched?.courtName ?? ""
  );
  const [hearingType, setHearingType] = useState<string>(
    initialData?.hearingType ?? HEARING_TYPES[0]
  );
  const [outcome, setOutcome] = useState<string>(
    initialData?.outcome ?? "Scheduled"
  );
  const [adjournmentReason, setAdjournmentReason] = useState(
    initialData?.adjournmentReason ?? ""
  );
  const [interimOrderSummary, setInterimOrderSummary] = useState(
    initialData?.interimOrderSummary ?? ""
  );
  const [nextAction, setNextAction] = useState(initialData?.nextAction ?? "");
  const [nextHearingDate, setNextHearingDate] = useState(
    initialData?.nextHearingDate ? toInputDate(initialData.nextHearingDate) : ""
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleCaseChange(newCaseId: string) {
    setCaseId(newCaseId);
    const matched = cases.find((c) => c.id === newCaseId);
    if (matched?.courtName && !isEdit) {
      setCourtName(matched.courtName);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!caseId) {
      setError("Please select an associated case.");
      return;
    }
    setSaving(true);
    try {
      const url = isEdit ? `/api/hearings/${initialData?.id}` : "/api/hearings";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId,
          hearingDate,
          courtName,
          hearingType,
          outcome,
          adjournmentReason,
          interimOrderSummary,
          nextAction,
          nextHearingDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save hearing.");
        return;
      }
      showToast(
        isEdit ? "Hearing updated successfully." : "Hearing scheduled successfully."
      );
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving hearing.");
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
      {cases.length === 0 ? (
        <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800">
          Please create a case first before scheduling a hearing.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Associated Case *
              </label>
              <select
                required
                value={caseId}
                onChange={(e) => handleCaseChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.caseNumber} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hearing Date *
              </label>
              <input
                type="date"
                required
                value={hearingDate}
                onChange={(e) => setHearingDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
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
                placeholder="Court name & room number"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hearing Type *
              </label>
              <select
                value={hearingType}
                onChange={(e) => setHearingType(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {HEARING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Hearing Outcome
              </label>
              <select
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              >
                {HEARING_OUTCOMES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Adjournment Reason
              </label>
              <input
                type="text"
                value={adjournmentReason}
                onChange={(e) => setAdjournmentReason(e.target.value)}
                placeholder="If adjourned, note reason"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Next Hearing Date (Optional)
              </label>
              <input
                type="date"
                value={nextHearingDate}
                onChange={(e) => setNextHearingDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Interim Order Summary
              </label>
              <textarea
                rows={2}
                value={interimOrderSummary}
                onChange={(e) => setInterimOrderSummary(e.target.value)}
                placeholder="Key directions, stay order, or court observations..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Next Action Item
              </label>
              <input
                type="text"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="e.g., File rejoinder affidavit and serve copy on opposing counsel"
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
              {saving ? "Saving..." : isEdit ? "Update Hearing" : "Schedule Hearing"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

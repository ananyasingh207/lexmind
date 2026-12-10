"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { TASK_PRIORITIES, TASK_STATUSES, toInputDate } from "@/lib/constants";
import { SimpleCaseOption } from "./HearingFormModal";

export interface TaskFormValues {
  id?: string;
  title: string;
  description: string;
  caseId: string;
  dueDate: string;
  priority: string;
  status: string;
}

export function TaskFormModal({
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
  initialData?: Partial<TaskFormValues> | null;
}) {
  const isEdit = Boolean(initialData?.id);
  const formKey = `${open}-${initialData?.id ?? "new"}-${defaultCaseId ?? ""}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Task" : "Add Legal Task"}
      subtitle="Track chamber deadlines, filings, and client follow-ups."
      maxWidth="lg"
    >
      {open && (
        <TaskFormBody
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

function TaskFormBody({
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
  initialData?: Partial<TaskFormValues> | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [caseId, setCaseId] = useState(
    initialData?.caseId ?? defaultCaseId ?? cases[0]?.id ?? ""
  );
  const [dueDate, setDueDate] = useState(
    initialData?.dueDate ? toInputDate(initialData.dueDate) : ""
  );
  const [priority, setPriority] = useState(initialData?.priority ?? "Medium");
  const [status, setStatus] = useState(initialData?.status ?? "Pending");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = isEdit ? `/api/tasks/${initialData?.id}` : "/api/tasks";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          caseId: caseId || null,
          dueDate: dueDate || null,
          priority,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save task.");
        return;
      }
      showToast(isEdit ? "Task updated." : "Task added.");
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving task.");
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
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Task Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Draft Written Statement and share for client verification"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Associated Case
            </label>
            <select
              value={caseId}
              onChange={(e) => setCaseId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            >
              <option value="">General Chamber Task</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional notes or checklist items..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
          />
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
            {saving ? "Saving..." : isEdit ? "Update Task" : "Save Task"}
          </button>
        </div>
      </form>
    </>
  );
}

"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { CLIENT_TYPES } from "@/lib/constants";

export interface ClientFormValues {
  id?: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  clientType: string;
  notes: string;
}

export function ClientFormModal({
  open,
  onClose,
  onSaved,
  initialData,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  initialData?: Partial<ClientFormValues> | null;
}) {
  const isEdit = Boolean(initialData?.id);
  const formKey = `${open}-${initialData?.id ?? "new"}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Client Profile" : "Add New Client"}
      subtitle="Store client contact details and representation notes."
      maxWidth="lg"
    >
      {open && (
        <ClientFormBody
          key={formKey}
          isEdit={isEdit}
          initialData={initialData}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

function ClientFormBody({
  isEdit,
  initialData,
  onClose,
  onSaved,
}: {
  isEdit: boolean;
  initialData?: Partial<ClientFormValues> | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [fullName, setFullName] = useState(initialData?.fullName ?? "");
  const [email, setEmail] = useState(initialData?.email ?? "");
  const [phone, setPhone] = useState(initialData?.phone ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [clientType, setClientType] = useState<string>(
    initialData?.clientType ?? "Individual"
  );
  const [notes, setNotes] = useState(initialData?.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const url = isEdit ? `/api/clients/${initialData?.id}` : "/api/clients";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          address,
          clientType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save client.");
        return;
      }
      showToast(isEdit ? "Client updated successfully." : "Client added successfully.");
      onSaved();
      onClose();
    } catch {
      setError("Network error while saving client.");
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
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name / Entity Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Aarav Mehta or Zenith Enterprises Pvt. Ltd."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Phone Number *
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98200 12345"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@example.in"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Client Type
            </label>
            <select
              value={clientType}
              onChange={(e) => setClientType(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            >
              {CLIENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City, State & Pin"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E5A9E]/25 focus:border-[#2E5A9E]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Additional Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Authorised signatory details, billing preferences, or instructions..."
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
            {saving ? "Saving..." : isEdit ? "Update Client" : "Save Client"}
          </button>
        </div>
      </form>
    </>
  );
}

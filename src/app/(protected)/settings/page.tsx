"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  chamberName: string | null;
  barRegistration: string | null;
  phone: string | null;
}

export default function SettingsPage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [chamberName, setChamberName] = useState("");
  const [barRegistration, setBarRegistration] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    async function loadMe() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const json = await res.json();
        const u: UserProfile = json.user;
        setProfile(u);
        setName(u.name);
        setChamberName(u.chamberName || "");
        setBarRegistration(u.barRegistration || "");
        setPhone(u.phone || "");
      }
    }
    loadMe();
  }, []);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          chamberName,
          barRegistration,
          phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update profile.", "error");
        return;
      }
      setProfile(data.user);
      showToast("Advocate profile updated.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPassword(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to update password.", "error");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      showToast("Password changed successfully.");
    } finally {
      setSavingPassword(false);
    }
  }

  if (!profile) {
    return (
      <div className="max-w-4xl space-y-8 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 space-y-2">
            <div className="h-4 w-40 bg-slate-200/80 rounded" />
            <div className="h-3 w-52 bg-slate-200/60 rounded" />
          </div>
          <div className="md:col-span-8 h-64 bg-white rounded-2xl border border-slate-200/80" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 space-y-2">
            <div className="h-4 w-36 bg-slate-200/80 rounded" />
            <div className="h-3 w-48 bg-slate-200/60 rounded" />
          </div>
          <div className="md:col-span-8 h-44 bg-white rounded-2xl border border-slate-200/80" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      {/* Section 1: Advocate & Chamber Profile */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-4 space-y-1">
          <h2 className="text-sm font-bold text-[#172642]">
            Advocate & Chamber Profile
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Details used across your workspace header and generated legal
            drafts.
          </p>
        </div>

        <form
          onSubmit={saveProfile}
          className="md:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Advocate Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Registered Email
              </label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl bg-slate-100/70 text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Chamber / Law Firm
              </label>
              <input
                type="text"
                value={chamberName}
                onChange={(e) => setChamberName(e.target.value)}
                placeholder="e.g., Deshmukh & Associates, Mumbai"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Bar Enrolment No.
              </label>
              <input
                type="text"
                value={barRegistration}
                onChange={(e) => setBarRegistration(e.target.value)}
                placeholder="e.g., MAH/4812/2016"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Chamber Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98204 51290"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#172642] rounded-lg hover:bg-[#1F3358] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>

      <div className="border-t border-slate-200/80" />

      {/* Section 2: Password & Security */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-4 space-y-1">
          <h2 className="text-sm font-bold text-[#172642]">
            Password & Security
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Update the password used to sign in to your chamber workspace.
          </p>
        </div>

        <form
          onSubmit={updatePassword}
          className="md:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#172642] mb-1.5">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full px-3.5 py-2 text-sm bg-[#FAF9F8] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#172642]/15 focus:border-[#172642]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-[#172642] bg-[#DCE8F5] rounded-lg hover:bg-[#CBE0F4] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

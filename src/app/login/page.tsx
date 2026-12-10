"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { AuthSplitLayout } from "@/components/AuthSplitLayout";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      showToast(`Welcome back, ${data.user.name}`);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount() {
    setEmail("advocate@lexmind.in");
    setPassword("Password@123");
    setError("");
  }

  return (
    <AuthSplitLayout
      headlinePrefix="Manage cases, hearings, clients, and briefs in"
      headlineHighlight="one workspace."
      subtitle="A focused legal workflow platform for Indian advocates and small law chambers."
    >
      <div className="w-full max-w-[430px] bg-white rounded-2xl border border-slate-200/80 shadow-[0_20px_50px_rgba(15,27,51,0.08)] p-8 sm:p-10">
        <h2 className="text-2xl font-bold text-[#172642] tracking-tight">
          Sign in to LexMind
        </h2>
        <p className="text-sm text-slate-500 mt-1.5">
          Access your cases, hearings, and legal documents.
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#172642] mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="advocate@lexmind.in"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#172642] bg-[#F8FAFC] border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 focus:border-[#F97316] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172642] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 text-sm text-[#172642] bg-[#F8FAFC] border border-slate-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F97316]/25 focus:border-[#F97316] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs sm:text-sm text-slate-600">
          New advocate or chamber?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#F97316] hover:text-[#EA580C] underline underline-offset-4"
          >
            Create an account
          </Link>
        </div>
      </div>

      <div className="mt-4 text-center text-xs text-slate-500">
        Demo account:{" "}
        <button
          type="button"
          onClick={fillDemoAccount}
          className="font-medium text-[#172642] underline underline-offset-2 hover:text-[#F97316] cursor-pointer"
        >
          advocate@lexmind.in / Password@123 (Fill)
        </button>
      </div>
    </AuthSplitLayout>
  );
}

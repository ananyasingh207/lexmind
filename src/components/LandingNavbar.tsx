"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export function LandingNavbar({ isLoggedIn = false }: { isLoggedIn?: boolean }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "How It Works", href: "#how-it-works" },
    { label: "Resources", href: "#resources" },
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("Logged out.");
      setMobileOpen(false);
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="relative z-20 w-full">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 h-24 flex items-center justify-between">
        {/* LexMind Logo */}
        <Link href="/" className="flex items-center shrink-0">
          <Image
            src="/logos/LexMindLogo.png"
            alt="LexMind"
            width={240}
            height={70}
            className="h-12 sm:h-14 w-auto object-contain"
            priority
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/90">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="hover:text-[#F97316] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-white/90 hover:text-white px-3 py-2 transition-colors"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="text-sm font-semibold text-[#F97316] hover:text-[#EA580C] px-3 py-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-white/90 hover:text-white px-3 py-2 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold text-[#F97316] hover:text-[#EA580C] px-3 py-2 transition-colors"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileOpen && (
        <div className="md:hidden mx-6 mb-4 rounded-xl bg-[#172642]/95 backdrop-blur-md border border-white/15 p-4 space-y-2 shadow-xl">
          {navLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-white/90 hover:bg-white/10"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-white/15 flex flex-col gap-2">
            {isLoggedIn ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center px-3 py-2 rounded-lg text-sm font-medium text-white border border-white/25 hover:bg-white/10"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="block w-full text-center px-3 py-2 text-sm font-semibold text-[#F97316] hover:text-[#EA580C] transition-colors cursor-pointer"
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center px-3 py-2 rounded-lg text-sm font-medium text-white border border-white/25 hover:bg-white/10"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center px-3 py-2 text-sm font-semibold text-[#F97316] hover:text-[#EA580C] transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

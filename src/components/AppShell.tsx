"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid,
  Briefcase,
  Users,
  Calendar,
  FileText,
  Sparkles,
  FilePenLine,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  CheckSquare,
  ChevronRight,
  CalendarClock,
} from "lucide-react";
import { formatDateIN } from "@/lib/constants";

export interface ShellUser {
  id: string;
  name: string;
  email: string;
  chamberName: string | null;
}

export interface ShellNotification {
  id: string;
  type: "hearing" | "task";
  title: string;
  subtitle: string;
  dateLabel: string;
  href: string;
}

interface SearchResults {
  cases: Array<{ id: string; title: string; caseNumber: string; status: string }>;
  clients: Array<{ id: string; fullName: string; clientType: string }>;
  documents: Array<{ id: string; name: string; category: string; caseId: string }>;
  hearings: Array<{
    id: string;
    hearingType: string;
    hearingDate: string;
    caseId: string;
    case: { caseNumber: string };
  }>;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/cases", label: "Cases", icon: Briefcase },
  { href: "/clients", label: "Clients", icon: Users },
  { href: "/hearings", label: "Hearings", icon: Calendar },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/assistant", label: "AI Legal Assistant", icon: Sparkles },
  { href: "/drafting", label: "AI Drafting", icon: FilePenLine },
  { href: "/settings", label: "Settings", icon: Settings },
];

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/cases/")) return "Case Details";
  const matched = NAV_ITEMS.find((item) => pathname.startsWith(item.href));
  return matched ? matched.label : "LexMind";
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getShortAdvocateName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2 && /^adv\.?$/i.test(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0] || name;
}

function getInitials(name: string): string {
  const cleaned = name.replace(/^Adv\.\s*/i, "").trim();
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || "AD";
}

export function AppShell({
  user,
  notifications,
  children,
}: {
  user: ShellUser;
  notifications: ShellNotification[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitle(pathname);

  function handleSearchChange(val: string) {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults(null);
      setSearchOpen(false);
    }
  }

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = (await res.json()) as SearchResults;
          setSearchResults(data);
          setSearchOpen(true);
        }
      } finally {
        setSearching(false);
      }
    }, 240);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/");
    } finally {
      setLoggingOut(false);
    }
  }

  const totalSearchHits = searchResults
    ? searchResults.cases.length +
      searchResults.clients.length +
      searchResults.documents.length +
      searchResults.hearings.length
    : 0;

  return (
    <div className="min-h-screen flex bg-[#FAF9F8] text-[#172642]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#0F1B33]/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Persistent Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#FAF9F8] border-r border-slate-200/80 text-[#172642] flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 overflow-hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="relative z-10 h-20 px-5 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center">
            <Image
              src="/logos/LexMindLogo.png"
              alt="LexMind"
              width={210}
              height={60}
              className="h-12 w-auto object-contain mix-blend-multiply"
              priority
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-500 hover:text-[#172642]"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="relative z-10 flex-1 px-3 py-3 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`relative flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm transition-colors ${
                  active
                    ? "bg-[#FDE5D7] text-[#172642] font-semibold"
                    : "text-[#172642]/85 font-medium hover:bg-slate-200/50 hover:text-[#172642]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-[#EA580C]"
                  />
                )}
                <Icon
                  className="w-[18px] h-[18px] shrink-0 text-[#172642]"
                  strokeWidth={active ? 2.1 : 1.75}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom-Left Decorative Soft Peach Circle & Line-Art Courthouse */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none relative h-36 shrink-0"
        >
          <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#FDE5D7]/65" />
          <svg
            viewBox="0 0 180 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute bottom-0 left-0 w-40 h-auto"
          >
            {/* Pediment */}
            <polygon
              points="-8,42 74,10 156,42"
              stroke="#D98A63"
              strokeWidth="1.2"
            />
            <polygon
              points="10,38 74,16 138,38"
              stroke="#D98A63"
              strokeWidth="0.9"
            />
            {/* Cornice */}
            <rect x="-4" y="42" width="156" height="7" stroke="#D98A63" strokeWidth="1.1" />
            <rect x="0" y="49" width="148" height="6" stroke="#D98A63" strokeWidth="1" />

            {/* Column 1 */}
            <rect x="10" y="55" width="18" height="5" stroke="#D98A63" strokeWidth="1" />
            <rect x="13" y="60" width="12" height="62" stroke="#D98A63" strokeWidth="1" />
            <line x1="17" y1="60" x2="17" y2="122" stroke="#D98A63" strokeWidth="0.8" />
            <line x1="21" y1="60" x2="21" y2="122" stroke="#D98A63" strokeWidth="0.8" />

            {/* Column 2 */}
            <rect x="44" y="55" width="18" height="5" stroke="#D98A63" strokeWidth="1" />
            <rect x="47" y="60" width="12" height="62" stroke="#D98A63" strokeWidth="1" />
            <line x1="51" y1="60" x2="51" y2="122" stroke="#D98A63" strokeWidth="0.8" />
            <line x1="55" y1="60" x2="55" y2="122" stroke="#D98A63" strokeWidth="0.8" />

            {/* Column 3 */}
            <rect x="78" y="55" width="18" height="5" stroke="#D98A63" strokeWidth="1" />
            <rect x="81" y="60" width="12" height="62" stroke="#D98A63" strokeWidth="1" />
            <line x1="85" y1="60" x2="85" y2="122" stroke="#D98A63" strokeWidth="0.8" />
            <line x1="89" y1="60" x2="89" y2="122" stroke="#D98A63" strokeWidth="0.8" />

            {/* Column 4 */}
            <rect x="112" y="55" width="18" height="5" stroke="#D98A63" strokeWidth="1" />
            <rect x="115" y="60" width="12" height="62" stroke="#D98A63" strokeWidth="1" />
            <line x1="119" y1="60" x2="119" y2="122" stroke="#D98A63" strokeWidth="0.8" />
            <line x1="123" y1="60" x2="123" y2="122" stroke="#D98A63" strokeWidth="0.8" />
          </svg>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        <header className="bg-[#FAF9F8]/95 backdrop-blur-xs border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-200/60"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            {pathname === "/dashboard" ? (
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-[#172642] tracking-tight truncate">
                  {getGreeting()}, {getShortAdvocateName(user.name)}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Here&apos;s what&apos;s on your docket.
                </p>
              </div>
            ) : (
              <h1 className="text-lg sm:text-xl font-bold text-[#172642] truncate">
                {pageTitle}
              </h1>
            )}
          </div>

          {/* Search + Notifications + Profile + Logout */}
          <div className="flex items-center gap-3">
            {/* Global Search */}
            <div ref={searchRef} className="relative hidden md:block w-64 lg:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => searchResults && setSearchOpen(true)}
                placeholder="Search cases, clients, documents..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-white border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D96B27]/20 focus:border-[#D96B27] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults(null);
                    setSearchOpen(false);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchOpen && searchResults && (
                <div className="absolute left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-xl max-h-96 overflow-y-auto z-50 p-2">
                  {searching ? (
                    <div className="p-3 text-xs text-slate-500">Searching...</div>
                  ) : totalSearchHits === 0 ? (
                    <div className="p-3 text-xs text-slate-500">
                      No matching records found for &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {searchResults.cases.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                            Cases
                          </div>
                          {searchResults.cases.map((c) => (
                            <Link
                              key={c.id}
                              href={`/cases/${c.id}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#DCE8F5]/45 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-[#172642] truncate">
                                  {c.caseNumber}
                                </div>
                                <div className="text-slate-500 truncate">
                                  {c.title}
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults.clients.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                            Clients
                          </div>
                          {searchResults.clients.map((cl) => (
                            <Link
                              key={cl.id}
                              href={`/clients?q=${encodeURIComponent(cl.fullName)}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#DCE8F5]/45 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-[#172642] truncate">
                                  {cl.fullName}
                                </div>
                                <div className="text-slate-500">{cl.clientType}</div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults.documents.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                            Documents
                          </div>
                          {searchResults.documents.map((d) => (
                            <Link
                              key={d.id}
                              href={`/cases/${d.caseId}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#DCE8F5]/45 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-[#172642] truncate">
                                  {d.name}
                                </div>
                                <div className="text-slate-500">{d.category}</div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults.hearings.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">
                            Hearings
                          </div>
                          {searchResults.hearings.map((h) => (
                            <Link
                              key={h.id}
                              href={`/cases/${h.caseId}`}
                              onClick={() => setSearchOpen(false)}
                              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#DCE8F5]/45 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-[#172642] truncate">
                                  {h.case.caseNumber} • {h.hearingType}
                                </div>
                                <div className="text-slate-500">
                                  {formatDateIN(h.hearingDate)}
                                </div>
                              </div>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-lg text-[#172642] hover:bg-slate-200/60 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#EA580C] ring-2 ring-[#FAF9F8]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-xl z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#172642] uppercase tracking-wide">
                      Upcoming Deadlines & Hearings
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      {notifications.length} items
                    </span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-xs text-slate-500 text-center">
                        All caught up! No urgent hearings or tasks.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.href}
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
                        >
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              n.type === "hearing"
                                ? "bg-[#DCE8F5] text-[#172642]"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {n.type === "hearing" ? (
                              <CalendarClock className="w-3.5 h-3.5" />
                            ) : (
                              <CheckSquare className="w-3.5 h-3.5" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold text-[#172642] truncate">
                              {n.title}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">
                              {n.subtitle}
                            </div>
                            <div className="text-[11px] font-medium text-[#2E5A9E] mt-1">
                              {n.dateLabel}
                            </div>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Circle */}
            <Link
              href="/settings"
              title={`${user.name}${user.chamberName ? ` • ${user.chamberName}` : ""}`}
              className="w-9 h-9 rounded-full bg-[#172642] text-white text-xs font-semibold flex items-center justify-center hover:bg-[#1F3358] transition-colors shrink-0"
            >
              {getInitials(user.name)}
            </Link>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
              title="Log out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {loggingOut ? "Logging out..." : "Logout"}
              </span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}


import Link from "next/link";
import {
  Folder,
  Users,
  User,
  Calendar,
  FileText,
  Sparkles,
  PenLine,
  FilePenLine,
  Scale,
  Landmark,
  ArrowRight,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { LandingNavbar } from "@/components/LandingNavbar";
import { GetStartedButton } from "@/components/ui/GetStartedButton";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Folder,
    title: "Case & Docket Management",
    description:
      "Track case numbers, courts, party roles, filing dates, and live matter statuses in one structured docket.",
  },
  {
    icon: Calendar,
    title: "Hearing Cause List",
    description:
      "Log scheduled hearings, adjournment reasons, interim order summaries, and next action items chronologically.",
  },
  {
    icon: Users,
    title: "Client Directory",
    description:
      "Maintain isolated client profiles with contact details, notes, and instant access to every linked matter.",
  },
  {
    icon: FileText,
    title: "Document Text Extraction",
    description:
      "Upload PDF, TXT, and DOCX legal filings locally with automatic text extraction stored securely per advocate.",
  },
  {
    icon: Sparkles,
    title: "AI Legal Assistant",
    description:
      "Ask questions across your uploaded petitions, notices, and orders with cited source document excerpts.",
  },
  {
    icon: PenLine,
    title: "Template Legal Drafting",
    description:
      "Generate editable Legal Notices, Bail Applications, Written Statements, and Petitions from live case data.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: User,
    title: "Set up your chamber",
    description:
      "Create an advocate account or sign in with your chamber profile. Every record stays strictly isolated to your workspace.",
  },
  {
    step: "02",
    icon: Folder,
    title: "Organize cases, hearings & files",
    description:
      "Link clients to court matters, schedule upcoming hearing dates, track filing deadlines, and upload PDF or TXT documents.",
  },
  {
    step: "03",
    icon: FilePenLine,
    title: "Retrieve & draft faster",
    description:
      "Query uploaded documents in the AI Legal Assistant with source references and populate editable drafts in seconds.",
  },
];

const RESOURCES = [
  {
    icon: FileText,
    tag: "Document Processing",
    title: "PDF, TXT & DOCX Extraction",
    description:
      "Learn document parsing, relevant metadata capture and structured text extraction from various legal file types.",
  },
  {
    icon: Scale,
    tag: "Drafting Support",
    title: "Indian Legal Formats",
    description:
      "Explore legal notice, bail application, written statement, and other commonly used and customizable Indian formats.",
  },
  {
    icon: Landmark,
    tag: "Domain Context",
    title: "Pre-Seeded Indian Chambers",
    description:
      "Explore sample clients, cases, courts and documents to try the core workflow with realistic, India-specific sample data.",
  },
];

export default async function HomePage() {
  const user = await getSessionUser();
  const isLoggedIn = Boolean(user);

  return (
    <div className="bg-[#FAF9F8] text-[#172642]">
      {/* Full-Screen Cinematic Video Hero */}
      <section className="relative min-h-screen w-full overflow-hidden bg-[#172642] text-white flex flex-col">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/videos/hero.mp4" type="video/mp4" />
        </video>

        {/* 10% Dark Navy Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#172642]/10"
        />

        {/* Minimal Top Navigation */}
        <LandingNavbar isLoggedIn={isLoggedIn} />

        {/* Centered Hero Content */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-10 py-16">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.12] text-white drop-shadow-sm">
              A smarter workspace for modern{" "}
              <span className="text-[#F97316]">legal practice</span>.
            </h1>

            <p className="mt-6 text-base sm:text-lg md:text-xl text-slate-100/90 max-w-2xl mx-auto leading-relaxed font-normal">
              Organize cases, court hearings, client files, and intelligent legal
              drafting in one calm, focused chamber workspace built for Indian
              advocates.
            </p>

            <div className="mt-10">
              <GetStartedButton href={isLoggedIn ? "/dashboard" : "/register"}>
                Get Started
              </GetStartedButton>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Features */}
      <section
        id="features"
        className="scroll-mt-4 py-20 sm:py-24 px-6 sm:px-10 max-w-7xl mx-auto"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#F97316]">
                Features
              </span>
              <span
                aria-hidden="true"
                className="w-14 h-[1px] bg-slate-300"
              />
            </div>

            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[#172642] tracking-tight leading-[1.15]">
              Everything your chamber needs in{" "}
              <span className="text-[#F97316] italic">one place</span>
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Purpose-built modules for solo advocates and small law firms to
              stay on top of every court date, client record, and filing.
            </p>
          </div>

          {/* Decorative Arched Courthouse Element */}
          <div
            aria-hidden="true"
            className="hidden lg:block relative w-64 h-44 shrink-0 select-none"
          >
            {/* Smaller outlined orange arch overlapping on the left */}
            <div className="absolute -left-32 bottom-0 w-24 h-16 rounded-t-full border-[1.5px] border-[#D97745]/75 border-b-0 z-10" />
            {/* Darker outlined orange arch overlapping the peach frame */}
            <div className="absolute -left-16 bottom-0 w-36 h-24 rounded-t-full border-[1.5px] border-[#D97745]/90 border-b-0 z-10" />
            {/* Soft peach arched frame */}
            <div className="absolute right-0 bottom-0 w-52 h-44 rounded-t-full bg-[#FDE5D7]/65 overflow-hidden flex items-end justify-center">
              <svg
                viewBox="0 0 200 175"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-48 h-auto"
              >
                <defs>
                  <linearGradient id="featCol" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#F5F2EE" />
                    <stop offset="55%" stopColor="#E6E1DA" />
                    <stop offset="100%" stopColor="#C8C1B8" />
                  </linearGradient>
                </defs>
                {/* Pediment / Cornice */}
                <polygon
                  points="10,48 115,6 205,48"
                  fill="#EDE9E3"
                  stroke="#B8B0A6"
                  strokeWidth="1.2"
                />
                <rect
                  x="16"
                  y="48"
                  width="186"
                  height="11"
                  fill="#E4DFD8"
                  stroke="#B8B0A6"
                  strokeWidth="1"
                />
                <rect
                  x="22"
                  y="59"
                  width="174"
                  height="9"
                  fill="#D8D2C9"
                  stroke="#B8B0A6"
                  strokeWidth="1"
                />
                {/* Column 1 */}
                <rect x="38" y="68" width="26" height="10" rx="2" fill="#E6E1DA" stroke="#B8B0A6" />
                <rect x="42" y="78" width="18" height="98" fill="url(#featCol)" stroke="#B8B0A6" />
                <line x1="47" y1="80" x2="47" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="51" y1="80" x2="51" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="55" y1="80" x2="55" y2="174" stroke="#B8B0A6" strokeWidth="1" />

                {/* Column 2 */}
                <rect x="92" y="68" width="26" height="10" rx="2" fill="#E6E1DA" stroke="#B8B0A6" />
                <rect x="96" y="78" width="18" height="98" fill="url(#featCol)" stroke="#B8B0A6" />
                <line x1="101" y1="80" x2="101" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="105" y1="80" x2="105" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="109" y1="80" x2="109" y2="174" stroke="#B8B0A6" strokeWidth="1" />

                {/* Column 3 */}
                <rect x="146" y="68" width="26" height="10" rx="2" fill="#E6E1DA" stroke="#B8B0A6" />
                <rect x="150" y="78" width="18" height="98" fill="url(#featCol)" stroke="#B8B0A6" />
                <line x1="155" y1="80" x2="155" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="159" y1="80" x2="159" y2="174" stroke="#B8B0A6" strokeWidth="1" />
                <line x1="163" y1="80" x2="163" y2="174" stroke="#B8B0A6" strokeWidth="1" />
              </svg>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex items-start gap-5 hover:border-[#F97316]/40 hover:shadow-sm transition-all"
              >
                <div className="pt-1 shrink-0">
                  <Icon className="w-6 h-6 text-[#172642]" strokeWidth={1.75} />
                </div>

                <div
                  aria-hidden="true"
                  className="w-[1px] self-stretch bg-slate-200/80 shrink-0"
                />

                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#172642] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-4 py-20 sm:py-24 px-6 sm:px-10 bg-white border-y border-slate-200/70"
      >
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#F97316]">
                How It Works
              </span>
              <span
                aria-hidden="true"
                className="w-14 h-[1px] bg-[#F97316]/60"
              />
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[#172642] tracking-tight leading-[1.15]">
              From filing upload to ready-to-edit draft in{" "}
              <span className="text-[#F97316] italic">three steps</span>
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.step}
                  className="relative bg-white rounded-2xl border border-slate-200/85 p-6 shadow-xs flex flex-col justify-between"
                >
                  {/* Exact Gap-Centered Connector Line & Dot (Desktop) */}
                  {idx < WORKFLOW_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden md:flex items-center justify-center absolute left-full top-1/2 -translate-y-1/2 w-8 h-4 pointer-events-none"
                    >
                      <span className="w-full h-[1.5px] bg-[#F97316]/60" />
                      <span className="absolute w-2.5 h-2.5 rounded-full bg-[#F97316]" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-[#FDE5D7]/80 text-[#172642] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" strokeWidth={1.75} />
                      </div>
                      <span className="text-xl font-bold text-[#F97316]">
                        {step.step}
                      </span>
                    </div>

                    <h3 className="mt-5 text-base font-bold text-[#172642]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Resources */}
      <section
        id="resources"
        className="scroll-mt-4 py-20 sm:py-24 px-6 sm:px-10 max-w-7xl mx-auto"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-[#F97316]">
                Resources
              </span>
              <span
                aria-hidden="true"
                className="w-14 h-[1px] bg-[#F97316]/60"
              />
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[#172642] tracking-tight">
              Chamber guides &amp; prototype overview
            </h2>
          </div>

          <Link
            href={isLoggedIn ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172642] hover:text-[#F97316] border-b-2 border-[#F97316] pb-1 transition-colors self-start sm:self-auto"
          >
            <span>{isLoggedIn ? "Open Dashboard" : "Open Resources"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESOURCES.map((res) => {
            const Icon = res.icon;
            return (
              <div
                key={res.title}
                className="bg-white rounded-2xl border border-slate-200/85 p-6 shadow-xs hover:border-[#F97316]/40 hover:shadow-sm transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="shrink-0">
                    <Icon
                      className="w-6 h-6 text-[#172642]"
                      strokeWidth={1.75}
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="w-[1px] h-9 bg-slate-200/90 shrink-0"
                  />

                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                      {res.tag}
                    </span>
                    <h3 className="text-base font-bold text-[#172642] leading-snug mt-0.5">
                      {res.title}
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {res.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200/80 py-8 px-6 sm:px-10 text-center text-xs text-slate-500">
        LexMind — Legal Workflow Management Prototype for Indian Advocates
      </footer>
    </div>
  );
}

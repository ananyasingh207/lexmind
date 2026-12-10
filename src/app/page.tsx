import Link from "next/link";
import {
  Briefcase,
  Users,
  Calendar,
  FileText,
  Sparkles,
  FilePenLine,
  ArrowRight,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { LandingNavbar } from "@/components/LandingNavbar";
import { GetStartedButton } from "@/components/ui/GetStartedButton";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    icon: Briefcase,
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
    icon: FilePenLine,
    title: "Template Legal Drafting",
    description:
      "Generate editable Legal Notices, Bail Applications, Written Statements, and Petitions from live case data.",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Set up your chamber",
    description:
      "Create an advocate account or sign in with your chamber profile. Every record stays strictly isolated to your workspace.",
  },
  {
    step: "02",
    title: "Organize cases, hearings & files",
    description:
      "Link clients to court matters, schedule upcoming hearing dates, track filing deadlines, and upload PDF or TXT documents.",
  },
  {
    step: "03",
    title: "Retrieve & draft faster",
    description:
      "Query uploaded documents in the AI Legal Assistant with source references and populate editable drafts in seconds.",
  },
];

const RESOURCES = [
  {
    tag: "Supported Formats",
    title: "PDF, TXT & DOCX Extraction",
    description:
      "Local document parsing extracts searchable plain text from court orders, petitions, and notices without external cloud APIs.",
  },
  {
    tag: "Drafting Templates",
    title: "5 Indian Legal Formats",
    description:
      "Includes Legal Notice, Bail Application, Written Statement, Case Summary, and Basic Petition with verified source references.",
  },
  {
    tag: "Demo Workspace",
    title: "Pre-Seeded Indian Chambers",
    description:
      "Explore sample District, Family, Commercial, Consumer, and High Court matters using advocate@lexmind.in / Password@123.",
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
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
            Features
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#172642] tracking-tight">
            Everything your chamber needs in one place
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Purpose-built modules for solo advocates and small law firms to stay
            on top of every court date, client record, and filing.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs"
              >
                <Icon className="w-5 h-5 text-[#172642]" />
                <h3 className="mt-4 text-base font-bold text-[#172642]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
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
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              How It Works
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#172642] tracking-tight">
              From filing upload to ready-to-edit draft in three steps
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.step} className="space-y-3">
                <div className="text-2xl font-bold text-[#F97316]">
                  {step.step}
                </div>
                <div className="w-8 h-[2px] bg-[#172642] rounded-full" />
                <h3 className="text-base font-bold text-[#172642] pt-1">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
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
            <span className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
              Resources
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold text-[#172642] tracking-tight">
              Chamber guides & prototype overview
            </h2>
          </div>

          <Link
            href={isLoggedIn ? "/dashboard" : "/login"}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172642] hover:text-[#F97316] transition-colors"
          >
            <span>{isLoggedIn ? "Open Dashboard" : "Try Demo Account"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {RESOURCES.map((res) => (
            <div
              key={res.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {res.tag}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#172642]">
                  {res.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {res.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200/80 py-8 px-6 sm:px-10 text-center text-xs text-slate-500">
        LexMind — Legal Workflow Management Prototype for Indian Advocates
      </footer>
    </div>
  );
}

import React from "react";

const BADGE_STYLES: Record<string, string> = {
  // Case Statuses
  Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Closed: "bg-slate-100 text-slate-600 border-slate-200",

  // Task Priorities
  High: "bg-rose-50 text-rose-700 border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-sky-50 text-sky-700 border-sky-200",

  // Task Status
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",

  // Hearing Outcomes
  Scheduled: "bg-[#DCE8F5] text-[#172642] border-[#B8D0EA]",
  Adjourned: "bg-amber-50 text-amber-800 border-amber-200",
  "Interim Order Passed": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Notice Issued": "bg-sky-50 text-sky-700 border-sky-200",
  "Part-Heard": "bg-purple-50 text-purple-700 border-purple-200",
  "Evidence Recorded": "bg-teal-50 text-teal-700 border-teal-200",
  "Disposed / Reserved": "bg-slate-100 text-slate-700 border-slate-200",

  // Roles
  Petitioner: "bg-[#DCE8F5] text-[#172642] border-[#C1D7EE]",
  Respondent: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatusBadge({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const style =
    BADGE_STYLES[value] || "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {value}
    </span>
  );
}


export const COURT_LEVELS = [
  "District & Sessions Court",
  "Civil Judge / Magistrate Court",
  "High Court",
  "Supreme Court of India",
  "Commercial Court",
  "Tribunal (NCLT / DRT / RERA)",
  "Consumer Disputes Redressal Commission",
  "Family Court",
] as const;

export const CASE_TYPES = [
  "Civil Suit",
  "Criminal",
  "Writ Petition",
  "Commercial Dispute",
  "NI Act (Sec. 138)",
  "Family & Matrimonial",
  "Arbitration",
  "Consumer Complaint",
  "Property & Real Estate",
  "Labour & Employment",
] as const;

export const PARTY_ROLES = ["Petitioner", "Respondent"] as const;

export const CASE_STATUSES = ["Active", "Pending", "Closed"] as const;

export const CLIENT_TYPES = [
  "Individual",
  "Corporate / Pvt Ltd",
  "Partnership / LLP",
  "MSME / Proprietorship",
  "Trust / Society",
] as const;

export const HEARING_TYPES = [
  "First Hearing / Admission",
  "Arguments",
  "Evidence & Examination",
  "Cross-Examination",
  "Interim Application",
  "Framing of Issues / Charges",
  "Mediation / Settlement",
  "Final Disposal",
  "Mentioning",
] as const;

export const HEARING_OUTCOMES = [
  "Scheduled",
  "Adjourned",
  "Interim Order Passed",
  "Part-Heard",
  "Notice Issued",
  "Evidence Recorded",
  "Disposed / Reserved",
] as const;

export const DOCUMENT_CATEGORIES = [
  "Petition",
  "Written Statement",
  "Judgment",
  "Court Order",
  "Legal Notice",
  "Evidence",
  "Other",
] as const;

export const TASK_PRIORITIES = ["High", "Medium", "Low"] as const;

export const TASK_STATUSES = ["Pending", "Completed"] as const;

export const DRAFT_TYPES = [
  {
    id: "Legal Notice",
    label: "Legal Notice",
    description: "Formal pre-litigation demand or statutory notice on behalf of the client.",
  },
  {
    id: "Bail Application",
    label: "Bail Application",
    description: "Structured regular/anticipatory bail application template with grounds & undertakings.",
  },
  {
    id: "Written Statement",
    label: "Written Statement",
    description: "Para-wise reply and preliminary objections for civil or commercial proceedings.",
  },
  {
    id: "Case Summary",
    label: "Case Summary",
    description: "Concise brief covering facts, procedural history, documents, and next steps.",
  },
  {
    id: "Basic Petition",
    label: "Basic Petition",
    description: "Foundational petition format with parties, facts, grounds, and prayer clause.",
  },
] as const;

export function formatDateIN(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTimeIN(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toInputDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}


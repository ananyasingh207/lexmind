import { formatDateIN } from "./constants";

export interface CaseSummaryInput {
  title: string;
  caseNumber: string;
  courtName: string;
  courtLevel: string;
  caseType: string;
  partyRole: string;
  opposingParty: string | null;
  status: string;
  filingDate: Date;
  description: string | null;
  clientName: string;
  hearings: Array<{
    hearingDate: Date;
    hearingType: string;
    outcome: string | null;
    interimOrderSummary: string | null;
    nextAction: string | null;
    nextHearingDate: Date | null;
  }>;
  documents: Array<{
    name: string;
    category: string;
    extractedText: string;
  }>;
  tasks: Array<{
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
  }>;
}

export interface DemoCaseSummary {
  headline: string;
  overview: string;
  proceduralSnapshot: string;
  documentHighlights: string[];
  actionReadiness: string;
}

export function buildDemoCaseSummary(c: CaseSummaryInput): DemoCaseSummary {
  const now = new Date();
  const sortedHearings = [...c.hearings].sort(
    (a, b) => new Date(a.hearingDate).getTime() - new Date(b.hearingDate).getTime()
  );
  const upcomingHearing = sortedHearings.find(
    (h) => new Date(h.hearingDate).getTime() >= now.getTime()
  );
  const latestPastHearing = [...sortedHearings]
    .reverse()
    .find((h) => new Date(h.hearingDate).getTime() < now.getTime());

  const pendingTasks = c.tasks.filter((t) => t.status === "Pending");
  const highPriorityTasks = pendingTasks.filter((t) => t.priority === "High");

  const headline = `${c.title} (${c.caseNumber}) — ${c.status} ${c.caseType} matter before ${c.courtName}`;

  const overview =
    `Representing ${c.clientName} as ${c.partyRole}` +
    (c.opposingParty ? ` against ${c.opposingParty}` : "") +
    ` before the ${c.courtName} (${c.courtLevel}), filed on ${formatDateIN(c.filingDate)}. ` +
    (c.description ? c.description : "No detailed case description has been added yet.");

  let proceduralSnapshot = `Total hearings logged: ${c.hearings.length}. `;
  if (latestPastHearing) {
    proceduralSnapshot += `Last proceeding on ${formatDateIN(latestPastHearing.hearingDate)} (${latestPastHearing.hearingType}) resulted in "${latestPastHearing.outcome || "Recorded"}"${
      latestPastHearing.interimOrderSummary
        ? ` — ${latestPastHearing.interimOrderSummary}`
        : ""
    }. `;
  }
  if (upcomingHearing) {
    proceduralSnapshot += `Next scheduled hearing is on ${formatDateIN(upcomingHearing.hearingDate)} (${upcomingHearing.hearingType}).`;
  } else if (latestPastHearing?.nextHearingDate) {
    proceduralSnapshot += `Follow-up hearing date noted as ${formatDateIN(latestPastHearing.nextHearingDate)}.`;
  } else {
    proceduralSnapshot += "No future hearing date is currently scheduled.";
  }

  const documentHighlights = c.documents.slice(0, 4).map((d) => {
    const snippet = d.extractedText.replace(/\s+/g, " ").trim().slice(0, 180);
    return `${d.name} (${d.category}): "${snippet}${d.extractedText.length > 180 ? "..." : ""}"`;
  });

  const actionReadiness =
    pendingTasks.length === 0
      ? "All logged tasks for this matter are completed."
      : `${pendingTasks.length} pending task(s) remaining (${highPriorityTasks.length} high priority). Top item: "${pendingTasks[0].title}"${
          pendingTasks[0].dueDate ? ` due ${formatDateIN(pendingTasks[0].dueDate)}` : ""
        }.`;

  return {
    headline,
    overview,
    proceduralSnapshot,
    documentHighlights,
    actionReadiness,
  };
}


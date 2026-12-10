import { formatDateIN } from "./constants";

export interface AssistantDocumentRecord {
  id: string;
  name: string;
  category: string;
  fileType: string;
  uploadedAt: Date;
  extractedText: string;
  caseId: string;
  caseTitle: string;
  caseNumber: string;
}

export interface AssistantCaseRecord {
  id: string;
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
    adjournmentReason: string | null;
    interimOrderSummary: string | null;
    nextAction: string | null;
    nextHearingDate: Date | null;
  }>;
  tasks: Array<{
    title: string;
    status: string;
    priority: string;
    dueDate: Date | null;
  }>;
}

export interface RetrievedSource {
  documentId: string;
  documentName: string;
  category: string;
  caseId: string;
  caseTitle: string;
  caseNumber: string;
  excerpt: string;
  score: number;
}

export interface AssistantReply {
  answer: string;
  sources: RetrievedSource[];
  matchedKeywords: string[];
}

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "by", "can",
  "could", "did", "do", "does", "for", "from", "had", "has", "have", "he",
  "her", "here", "him", "his", "how", "i", "if", "in", "into", "is", "it",
  "its", "me", "more", "most", "my", "no", "not", "of", "on", "or", "our",
  "out", "please", "said", "say", "says", "she", "should", "so", "some",
  "such", "tell", "than", "that", "the", "their", "them", "then", "there",
  "these", "they", "this", "those", "to", "under", "up", "us", "was", "we",
  "were", "what", "when", "where", "which", "who", "why", "will", "with",
  "would", "you", "your", "about", "find", "information", "related", "document",
  "documents", "uploaded", "file", "case", "cases", "mention", "mentioned",
]);

const LEGAL_INTENT_EXPANSIONS: Array<{
  triggers: string[];
  boostTerms: string[];
  preferredCategories?: string[];
  intent: "summary" | "relief" | "arguments" | "judgment" | "hearing" | "facts" | "general";
}> = [
  {
    intent: "summary",
    triggers: ["summarize", "summary", "overview", "brief", "gist", "explain"],
    boostTerms: ["facts", "dispute", "prayer", "order", "petition", "claim", "relief"],
  },
  {
    intent: "relief",
    triggers: ["relief", "prayer", "prayed", "claim", "claimed", "seeking", "sought", "compensation", "damages"],
    boostTerms: ["relief", "prayer", "pray", "prays", "decree", "direct", "compensation", "damages", "interest", "cost", "injunction", "stay", "bail", "quash", "award", "rupees", "rs"],
    preferredCategories: ["Petition", "Legal Notice"],
  },
  {
    intent: "arguments",
    triggers: ["argument", "arguments", "ground", "grounds", "contention", "contentions", "defence", "defense", "plea", "objection"],
    boostTerms: ["ground", "grounds", "submit", "submits", "contend", "contends", "contention", "aver", "breach", "illegal", "arbitrary", "maintainable", "limitation", "jurisdiction", "section"],
    preferredCategories: ["Petition", "Written Statement"],
  },
  {
    intent: "judgment",
    triggers: ["judgment", "order", "held", "ruling", "verdict", "bench", "directed", "direction"],
    boostTerms: ["held", "ordered", "directed", "observed", "court", "bench", "interim", "stay", "dismissed", "allowed", "disposed", "appeal"],
    preferredCategories: ["Judgment", "Court Order"],
  },
  {
    intent: "hearing",
    triggers: ["hearing", "hearings", "adjournment", "adjourned", "next", "proceeding", "proceedings", "schedule"],
    boostTerms: ["hearing", "adjourned", "adjournment", "listed", "date", "arguments", "evidence", "notice", "counsel"],
    preferredCategories: ["Court Order"],
  },
  {
    intent: "facts",
    triggers: ["fact", "facts", "background", "chronology", "happened", "timeline", "evidence"],
    boostTerms: ["dated", "executed", "agreement", "cheque", "invoice", "payment", "default", "notice", "contract", "issued", "delivered", "amount"],
    preferredCategories: ["Petition", "Evidence", "Legal Notice"],
  },
];

export function extractKeywords(query: string): string[] {
  const cleaned = query
    .toLowerCase()
    .replace(/[^a-z0-9\s./-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));

  return Array.from(new Set(cleaned));
}

function detectIntent(query: string, keywords: string[]) {
  const lower = query.toLowerCase();
  for (const rule of LEGAL_INTENT_EXPANSIONS) {
    if (rule.triggers.some((t) => lower.includes(t) || keywords.includes(t))) {
      return rule;
    }
  }
  return {
    intent: "general" as const,
    triggers: [],
    boostTerms: [] as string[],
    preferredCategories: undefined,
  };
}

function splitIntoParagraphs(text: string): string[] {
  const rawParas = text
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 25);

  const chunks: string[] = [];
  for (const para of rawParas) {
    if (para.length <= 520) {
      chunks.push(para);
    } else {
      // Split long paragraph cleanly on sentence boundaries
      const sentences = para.match(/[^.!?]+[.!?]+(\s|$)/g) || [para];
      let current = "";
      for (const s of sentences) {
        if ((current + " " + s).trim().length > 480 && current.length > 0) {
          chunks.push(current.trim());
          current = s;
        } else {
          current = (current + " " + s).trim();
        }
      }
      if (current.trim().length >= 25) {
        chunks.push(current.trim());
      }
    }
  }
  return chunks;
}

export function generateLocalAssistantReply(params: {
  question: string;
  documents: AssistantDocumentRecord[];
  cases: AssistantCaseRecord[];
  scopedCaseId?: string | null;
}): AssistantReply {
  const { question, documents, cases, scopedCaseId } = params;
  const keywords = extractKeywords(question);
  const intentRule = detectIntent(question, keywords);

  const scopedDocs = scopedCaseId
    ? documents.filter((d) => d.caseId === scopedCaseId)
    : documents;
  const scopedCases = scopedCaseId
    ? cases.filter((c) => c.id === scopedCaseId)
    : cases;

  // Score paragraphs across scoped documents
  const scoredChunks: RetrievedSource[] = [];

  for (const doc of scopedDocs) {
    const chunks = splitIntoParagraphs(doc.extractedText);
    const docMetaLower = `${doc.name} ${doc.category} ${doc.caseTitle} ${doc.caseNumber}`.toLowerCase();

    for (let idx = 0; idx < chunks.length; idx++) {
      const chunk = chunks[idx];
      const lower = chunk.toLowerCase();
      let score = 0;

      for (const kw of keywords) {
        if (lower.includes(kw)) {
          // Whole word bonus
          const wordRegex = new RegExp(`\\b${escapeRegex(kw)}\\b`, "i");
          score += wordRegex.test(chunk) ? 4 : 2;
        }
        if (docMetaLower.includes(kw)) {
          score += 2;
        }
      }

      for (const boost of intentRule.boostTerms) {
        if (lower.includes(boost)) {
          score += 1.5;
        }
      }

      if (
        intentRule.preferredCategories &&
        intentRule.preferredCategories.includes(doc.category)
      ) {
        score += 2;
      }

      // For summary queries, give slight priority to opening paragraphs if few keywords matched
      if (intentRule.intent === "summary" && idx < 2) {
        score += 2;
      }

      if (score > 0) {
        scoredChunks.push({
          documentId: doc.id,
          documentName: doc.name,
          category: doc.category,
          caseId: doc.caseId,
          caseTitle: doc.caseTitle,
          caseNumber: doc.caseNumber,
          excerpt: chunk.slice(0, 460) + (chunk.length > 460 ? "..." : ""),
          score: Number(score.toFixed(1)),
        });
      }
    }
  }

  // Deduplicate keeping top 2 excerpts per document, max 4 total
  scoredChunks.sort((a, b) => b.score - a.score);
  const perDocCount = new Map<string, number>();
  const topSources: RetrievedSource[] = [];

  for (const item of scoredChunks) {
    const count = perDocCount.get(item.documentId) ?? 0;
    if (count >= 2) continue;
    perDocCount.set(item.documentId, count + 1);
    topSources.push(item);
    if (topSources.length >= 4) break;
  }

  // Find most relevant case from matched sources or scoped cases
  const primaryCase =
    (topSources[0] && scopedCases.find((c) => c.id === topSources[0].caseId)) ||
    scopedCases[0] ||
    null;

  // Build structured local demo response
  if (scopedDocs.length === 0 && scopedCases.length === 0) {
    return {
      answer:
        "No cases or uploaded documents were found in your workspace yet. Please add a case and upload a PDF, TXT, or DOCX legal document first so I can search its extracted text and provide referenced answers.",
      sources: [],
      matchedKeywords: keywords,
    };
  }

  // Handle hearing-focused queries with real hearing records + documents
  if (intentRule.intent === "hearing") {
    const hearingLines: string[] = [];
    const casesToInspect = primaryCase ? [primaryCase] : scopedCases.slice(0, 3);
    for (const c of casesToInspect) {
      if (c.hearings.length > 0) {
        const sorted = [...c.hearings].sort(
          (a, b) => new Date(b.hearingDate).getTime() - new Date(a.hearingDate).getTime()
        );
        const latest = sorted[0];
        hearingLines.push(
          `- **${c.caseNumber} (${c.title})**: ${latest.hearingType} on **${formatDateIN(latest.hearingDate)}** — Outcome: *${latest.outcome || "Scheduled"}*` +
            (latest.adjournmentReason ? ` (Adjournment: ${latest.adjournmentReason})` : "") +
            (latest.interimOrderSummary ? `. Order summary: ${latest.interimOrderSummary}` : "") +
            (latest.nextHearingDate ? `. Next date: **${formatDateIN(latest.nextHearingDate)}**` : "") +
            (latest.nextAction ? ` — Next action: ${latest.nextAction}` : "")
        );
      }
    }

    const parts: string[] = [
      `**Local Demo Assistant (Keyword & Record Retrieval)**`,
    ];
    if (hearingLines.length > 0) {
      parts.push(
        `Here is the hearing information found in your database records:\n${hearingLines.join("\n")}`
      );
    } else {
      parts.push("No formal hearing entries were found in the selected scope.");
    }

    if (topSources.length > 0) {
      parts.push(
        `Additionally, ${topSources.length} matching excerpt(s) were retrieved from your uploaded documents (see **Source References** below).`
      );
    }

    return {
      answer: parts.join("\n\n"),
      sources: topSources,
      matchedKeywords: keywords,
    };
  }

  // Handle summary-focused queries
  if (intentRule.intent === "summary" && primaryCase) {
    const pendingTasks = primaryCase.tasks.filter((t) => t.status === "Pending");
    const latestHearing = [...primaryCase.hearings].sort(
      (a, b) => new Date(b.hearingDate).getTime() - new Date(a.hearingDate).getTime()
    )[0];

    const summaryLines = [
      `**Local Demo Assistant — Case & Document Summary**`,
      `**Matter:** ${primaryCase.title} (\`${primaryCase.caseNumber}\`)`,
      `**Client:** ${primaryCase.clientName} (${primaryCase.partyRole}) | **Court:** ${primaryCase.courtName} (${primaryCase.courtLevel}) | **Status:** ${primaryCase.status}`,
    ];

    if (primaryCase.description) {
      summaryLines.push(`**Case Brief:** ${primaryCase.description}`);
    }
    if (latestHearing) {
      summaryLines.push(
        `**Latest Hearing (${formatDateIN(latestHearing.hearingDate)}):** ${latestHearing.hearingType} — ${latestHearing.outcome || "Scheduled"}` +
          (latestHearing.interimOrderSummary ? `. ${latestHearing.interimOrderSummary}` : "") +
          (latestHearing.nextHearingDate
            ? ` Next hearing: ${formatDateIN(latestHearing.nextHearingDate)}.`
            : "")
      );
    }
    if (pendingTasks.length > 0) {
      summaryLines.push(
        `**Pending Tasks (${pendingTasks.length}):** ${pendingTasks
          .slice(0, 3)
          .map((t) => `${t.title}${t.dueDate ? ` (due ${formatDateIN(t.dueDate)})` : ""}`)
          .join("; ")}`
      );
    }

    if (topSources.length > 0) {
      summaryLines.push(
        `**Key Document Excerpts Found:**\n${topSources
          .map((s) => `- From **${s.documentName}** (${s.category}): "${s.excerpt}"`)
          .join("\n")}`
      );
    } else {
      summaryLines.push(
        `No uploaded document excerpts matched this case yet. Upload a PDF, TXT, or DOCX under **Documents** to enrich retrieval.`
      );
    }

    return {
      answer: summaryLines.join("\n\n"),
      sources: topSources,
      matchedKeywords: keywords,
    };
  }

  // General / Relief / Arguments / Judgment / Facts document Q&A
  if (topSources.length === 0) {
    return {
      answer: [
        `**Local Demo Assistant (Keyword Retrieval)**`,
        `I searched ${scopedDocs.length} uploaded document(s)${
          scopedCaseId && primaryCase ? ` in **${primaryCase.caseNumber}**` : ""
        } for keywords (${keywords.length ? keywords.map((k) => `\`${k}\``).join(", ") : "general terms"}), but found no directly matching paragraphs.`,
        `Try asking with specific terms present in your documents (such as party names, relief sought, section numbers, cheque/invoice numbers, or dates) or switch the case filter above.`,
      ].join("\n\n"),
      sources: [],
      matchedKeywords: keywords,
    };
  }

  const headingByIntent: Record<string, string> = {
    relief: "Relief & Prayer Details Retrieved",
    arguments: "Arguments & Legal Grounds Retrieved",
    judgment: "Judgment / Court Order Excerpts Retrieved",
    facts: "Key Factual Excerpts Retrieved",
    general: "Relevant Document Excerpts Retrieved",
  };

  const lead = headingByIntent[intentRule.intent] || headingByIntent.general;
  const bulletSummary = topSources
    .map(
      (s, i) =>
        `${i + 1}. **${s.documentName}** (*${s.category}* — \`${s.caseNumber}\`):\n   > "${s.excerpt}"`
    )
    .join("\n\n");

  const answer = [
    `**Local Demo Assistant — ${lead}**`,
    `Based on keyword retrieval across your uploaded case documents${
      keywords.length ? ` (matched terms: ${keywords.slice(0, 6).map((k) => `\`${k}\``).join(", ")})` : ""
    }, here are the most relevant passages:`,
    bulletSummary,
    `*Note: This response is generated locally from your uploaded document text without an external AI model. Always verify original documents before court reliance.*`,
  ].join("\n\n");

  return {
    answer,
    sources: topSources,
    matchedKeywords: keywords,
  };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


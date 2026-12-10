import { formatDateIN } from "./constants";

export interface DraftInputCase {
  id: string;
  title: string;
  caseNumber: string;
  courtName: string;
  courtLevel: string;
  caseType: string;
  partyRole: string;
  opposingParty: string | null;
  filingDate: Date;
  status: string;
  description: string | null;
  client: {
    fullName: string;
    email: string | null;
    phone: string;
    address: string | null;
    clientType: string;
  };
  hearings: Array<{
    hearingDate: Date;
    hearingType: string;
    outcome: string | null;
    adjournmentReason: string | null;
    interimOrderSummary: string | null;
    nextAction: string | null;
    nextHearingDate: Date | null;
  }>;
  documents: Array<{
    id: string;
    name: string;
    category: string;
    extractedText: string;
    uploadedAt: Date;
  }>;
}

export interface DraftInputAdvocate {
  name: string;
  email: string;
  chamberName: string | null;
  barRegistration: string | null;
  phone: string | null;
}

export interface DraftReference {
  documentId: string;
  documentName: string;
  category: string;
  excerpt: string;
}

export interface GeneratedDraft {
  draftTitle: string;
  content: string;
  references: DraftReference[];
}

function pickRelevantExcerpts(
  documents: DraftInputCase["documents"],
  draftType: string
): DraftReference[] {
  const priorityByDraft: Record<string, string[]> = {
    "Legal Notice": ["Legal Notice", "Evidence", "Petition"],
    "Bail Application": ["Court Order", "Petition", "Evidence", "Judgment"],
    "Written Statement": ["Petition", "Written Statement", "Evidence", "Legal Notice"],
    "Case Summary": ["Petition", "Court Order", "Judgment", "Written Statement", "Evidence"],
    "Basic Petition": ["Legal Notice", "Evidence", "Petition", "Court Order"],
  };

  const preferred = priorityByDraft[draftType] || [];
  const sorted = [...documents].sort((a, b) => {
    const idxA = preferred.indexOf(a.category);
    const idxB = preferred.indexOf(b.category);
    const scoreA = idxA === -1 ? 99 : idxA;
    const scoreB = idxB === -1 ? 99 : idxB;
    return scoreA - scoreB;
  });

  return sorted.slice(0, 3).map((doc) => {
    const clean = doc.extractedText.replace(/\s+/g, " ").trim();
    return {
      documentId: doc.id,
      documentName: doc.name,
      category: doc.category,
      excerpt: clean.slice(0, 320) + (clean.length > 320 ? "..." : ""),
    };
  });
}

export function generateTemplateDraft(params: {
  draftType: string;
  caseRecord: DraftInputCase;
  advocate: DraftInputAdvocate;
  customInstructions?: string;
}): GeneratedDraft {
  const { draftType, caseRecord, advocate, customInstructions } = params;
  const references = pickRelevantExcerpts(caseRecord.documents, draftType);

  const clientName = caseRecord.client.fullName;
  const clientAddr = caseRecord.client.address || "[CLIENT ADDRESS PLACEHOLDER]";
  const opposing = caseRecord.opposingParty || "[OPPOSING PARTY NAME PLACEHOLDER]";
  const advName = advocate.name;
  const chamber = advocate.chamberName || "[ADVOCATE CHAMBER / OFFICE ADDRESS]";
  const barReg = advocate.barRegistration || "[BAR COUNCIL ENROLMENT NO.]";
  const advPhone = advocate.phone || "[ADVOCATE PHONE]";
  const todayStr = formatDateIN(new Date());

  const sortedHearings = [...caseRecord.hearings].sort(
    (a, b) => new Date(b.hearingDate).getTime() - new Date(a.hearingDate).getTime()
  );
  const latestHearing = sortedHearings[0];

  const briefFacts =
    caseRecord.description?.trim() ||
    "[INSERT BRIEF STATEMENT OF FACTS FROM CLIENT INSTRUCTIONS AND CASE RECORD]";

  const docContextBlock =
    references.length > 0
      ? references
          .map(
            (r, idx) =>
              `   (${idx + 1}) [${r.documentName} - ${r.category}]: "${r.excerpt}"`
          )
          .join("\n")
      : "   [No uploaded case documents available; insert factual references manually.]";

  const customNote = customInstructions?.trim()
    ? `\nADDITIONAL ADVOCATE INSTRUCTIONS:\n${customInstructions.trim()}\n`
    : "";

  const headerNotice =
    "======================================================================\n" +
    "DEMO DRAFT — TEMPLATE-GENERATED PROTOTYPE OUTPUT\n" +
    "Requires Advocate review, statutory verification & factual confirmation\n" +
    "======================================================================\n\n";

  let draftTitle = `${draftType} — ${caseRecord.caseNumber}`;
  let body = "";

  switch (draftType) {
    case "Legal Notice": {
      draftTitle = `Legal Notice — ${clientName} vs. ${opposing}`;
      body = `${chamber}
Advocate: ${advName} | Enrolment: ${barReg}
Contact: ${advPhone} | Email: ${advocate.email}
Date: ${todayStr}

BY REGISTERED POST A.D. / SPEED POST / EMAIL

TO,
${opposing}
[RECIPIENT ADDRESS PLACEHOLDER]

SUBJECT: LEGAL NOTICE REGARDING ${caseRecord.title.toUpperCase()} (REF: ${caseRecord.caseNumber})

Sir / Madam,

Under instructions from and on behalf of my client, ${clientName}, residing/situated at ${clientAddr} (hereinafter referred to as "my Client"), I hereby serve upon you this formal Legal Notice as follows:

1. BACKGROUND & FACTS:
   ${briefFacts}

2. REFERENCE TO RECORDED DOCUMENTS:
${docContextBlock}

3. GRIEVANCE & DEFAULT:
   Despite repeated reminders and opportunities, you have failed to comply with your obligations towards my Client, causing financial loss and legal prejudice. [INSERT SPECIFIC DATE OF DEFAULT / AMOUNT / BREACH DETAILS].

4. DEMAND:
   You are hereby called upon to [INSERT SPECIFIC ACTION REQUIRED, e.g., pay the outstanding sum / cease infringing conduct / execute performance] within [15 / 30] days from the receipt of this Notice, failing which my Client shall be constrained to initiate appropriate civil and/or criminal proceedings before the ${caseRecord.courtName} (${caseRecord.courtLevel}) entirely at your risk, cost, and consequences.
${customNote}
A copy of this Notice is retained in my chamber for record.

Yours faithfully,

_________________________
${advName}
Advocate for ${clientName}
Enrolment No.: ${barReg}`;
      break;
    }

    case "Bail Application": {
      draftTitle = `Bail Application — ${caseRecord.caseNumber}`;
      body = `IN THE ${caseRecord.courtName.toUpperCase()}
(${caseRecord.courtLevel})

CASE NO.: ${caseRecord.caseNumber}
IN THE MATTER OF:
${caseRecord.partyRole === "Respondent" ? `${opposing} ... Complainant / State` : `${clientName} ... Applicant / Accused`}
VERSUS
${caseRecord.partyRole === "Respondent" ? `${clientName} ... Applicant / Accused` : `${opposing} ... Respondent / State`}

APPLICATION FOR GRANT OF [REGULAR / ANTICIPATORY] BAIL

MOST RESPECTFULLY SHOWETH:

1. That the Applicant, ${clientName} (${clientAddr}), is arrayed in the present matter bearing Case No. ${caseRecord.caseNumber}, registered/pending before this Hon'ble Court (${caseRecord.caseType}).

2. BRIEF FACTS OF THE CASE:
   ${briefFacts}

3. RELEVANT RECORD & DOCUMENTARY CONTEXT:
${docContextBlock}

4. GROUNDS FOR GRANT OF BAIL:
   a) That the Applicant is innocent and has been falsely implicated / the dispute is primarily civil or commercial in nature [MODIFY AS APPLICABLE].
   b) That the Applicant is a permanent resident of ${clientAddr}, has deep roots in society, and is neither a flight risk nor likely to tamper with evidence or influence witnesses.
   c) That the Applicant undertakes to cooperate fully with the investigation and appear before this Hon'ble Court on every date of hearing.
   d) [INSERT APPLICABLE STATUTORY PROVISION AFTER VERIFICATION].
${latestHearing ? `\n5. PROCEDURAL STATUS:\n   Last listed on ${formatDateIN(latestHearing.hearingDate)} (${latestHearing.hearingType}). Outcome: ${latestHearing.outcome || "Scheduled"}. ${latestHearing.interimOrderSummary || ""}\n` : ""}${customNote}
PRAYER:
In view of the facts and circumstances stated above, it is most respectfully prayed that this Hon'ble Court may be pleased to:
(a) Grant [Regular / Anticipatory] Bail to the Applicant ${clientName} on such terms and conditions as this Hon'ble Court may deem fit and proper; and
(b) Pass any other order(s) in the interest of justice.

PLACE: [CITY PLACEHOLDER]
DATE: ${todayStr}

THROUGH COUNSEL:
${advName} (${barReg})
${chamber}`;
      break;
    }

    case "Written Statement": {
      draftTitle = `Written Statement — ${caseRecord.caseNumber}`;
      body = `IN THE ${caseRecord.courtName.toUpperCase()}
(${caseRecord.courtLevel})

CASE NO.: ${caseRecord.caseNumber}
IN THE MATTER OF:
${caseRecord.partyRole === "Petitioner" ? `${clientName} ... Petitioner / Plaintiff` : `${opposing} ... Petitioner / Plaintiff`}
VERSUS
${caseRecord.partyRole === "Respondent" ? `${clientName} ... Respondent / Defendant` : `${opposing} ... Respondent / Defendant`}

WRITTEN STATEMENT ON BEHALF OF THE ${caseRecord.partyRole.toUpperCase()} (${clientName})

MOST RESPECTFULLY SUBMITTED:

I. PRELIMINARY OBJECTIONS:
1. That the present proceeding filed by the opposing party is not maintainable in law or on facts and is liable to be dismissed at the threshold. [VERIFY LIMITATION / JURISDICTION / CAUSE OF ACTION].
2. That the opposing party has suppressed material facts and has not approached this Hon'ble Court with clean hands.

II. BRIEF FACTUAL RESPONSE:
   ${briefFacts}

III. DOCUMENTARY REFERENCES ON RECORD:
${docContextBlock}

IV. PARA-WISE REPLY ON MERITS:
- Reply to Para 1–2: Matter of record to the extent corroborated by court filings; anything contrary is denied.
- Reply to Para 3–5: The contents are denied for want of merit. [INSERT SPECIFIC PARA-WISE DENIAL & EXPLANATION].
- Reply to Prayer Clause: The opposing party is not entitled to any relief as prayed for.
${latestHearing ? `\nV. PROCEDURAL NOTE:\n   Latest hearing (${formatDateIN(latestHearing.hearingDate)}): ${latestHearing.interimOrderSummary || latestHearing.outcome || "Recorded"}.\n` : ""}${customNote}
PRAYER:
It is therefore respectfully prayed that this Hon'ble Court may be pleased to dismiss the opposing claim/petition with costs, in the interest of justice.

VERIFICATION:
Verified at [CITY PLACEHOLDER] on ${todayStr} that the contents of the above Written Statement are true and correct to my knowledge and belief based on records.

${clientName} (Through Authorised Signatory / Self)

SETTLED & FILED BY:
${advName}, Advocate (${barReg})
${chamber}`;
      break;
    }

    case "Case Summary": {
      draftTitle = `Case Summary Brief — ${caseRecord.caseNumber}`;
      const hearingsBlock =
        sortedHearings.length > 0
          ? sortedHearings
              .slice(0, 5)
              .map(
                (h) =>
                  `   - ${formatDateIN(h.hearingDate)} | ${h.hearingType} | Outcome: ${h.outcome || "Scheduled"}${
                    h.interimOrderSummary ? ` | Order: ${h.interimOrderSummary}` : ""
                  }${h.nextAction ? ` | Next Action: ${h.nextAction}` : ""}`
              )
              .join("\n")
          : "   - No hearing entries recorded yet.";

      body = `CHAMBER CASE SUMMARY BRIEF
Prepared by: ${advName} (${chamber})
Date: ${todayStr}

1. CASE IDENTIFICATION:
   - Title: ${caseRecord.title}
   - Case Number: ${caseRecord.caseNumber}
   - Court: ${caseRecord.courtName} (${caseRecord.courtLevel})
   - Case Type: ${caseRecord.caseType}
   - Filing Date: ${formatDateIN(caseRecord.filingDate)}
   - Current Status: ${caseRecord.status}

2. PARTIES & CLIENT PROFILE:
   - Client: ${clientName} (${caseRecord.client.clientType})
   - Client Role: ${caseRecord.partyRole}
   - Contact: ${caseRecord.client.phone}${caseRecord.client.email ? ` | ${caseRecord.client.email}` : ""}
   - Opposing Party: ${opposing}

3. FACTUAL SYNOPSIS:
   ${briefFacts}

4. HEARING CHRONOLOGY (RECENT):
${hearingsBlock}

5. UPLOADED DOCUMENT EXCERPTS:
${docContextBlock}
${customNote}
6. RECOMMENDED NEXT STEPS:
   - ${latestHearing?.nextAction || "[Confirm next procedural milestone and document filings prior to next hearing date.]"}`;
      break;
    }

    case "Basic Petition":
    default: {
      draftTitle = `Petition Draft — ${caseRecord.caseNumber}`;
      body = `IN THE ${caseRecord.courtName.toUpperCase()}
(${caseRecord.courtLevel})

CASE NO.: ${caseRecord.caseNumber}
CASE TYPE: ${caseRecord.caseType}

IN THE MATTER OF:
${clientName}
Residing/Situated at: ${clientAddr}
... ${caseRecord.partyRole.toUpperCase()}

VERSUS

${opposing}
[OPPOSING PARTY ADDRESS PLACEHOLDER]
... ${caseRecord.partyRole === "Petitioner" ? "RESPONDENT" : "PETITIONER"}

PETITION ON BEHALF OF ${clientName.toUpperCase()}

MOST RESPECTFULLY SHOWETH:

1. PARTIES:
   That the ${caseRecord.partyRole}, ${clientName} (${caseRecord.client.clientType}), has filed the present ${caseRecord.caseType} proceeding before this Hon'ble Court.

2. FACTS OF THE CASE:
   ${briefFacts}

3. SUPPORTING DOCUMENTS RELIED UPON:
${docContextBlock}

4. GROUNDS:
   A. Because the acts/omissions complained of are arbitrary, contrary to law, and cause irreparable injury to the ${caseRecord.partyRole}.
   B. Because this Hon'ble Court has territorial and pecuniary jurisdiction to entertain the present matter.
   C. [INSERT ADDITIONAL SPECIFIC LEGAL GROUNDS & VERIFIED STATUTES].
${customNote}
5. PRAYER:
   In light of the foregoing facts and grounds, it is most respectfully prayed that this Hon'ble Court may graciously be pleased to:
   (a) Allow the present Petition and grant appropriate relief in favour of ${clientName};
   (b) Award costs of the proceedings; and
   (c) Pass such other and further orders as this Hon'ble Court may deem just and proper.

PLACE: [CITY PLACEHOLDER]
DATE: ${todayStr}

${clientName}
(${caseRecord.partyRole})

THROUGH COUNSEL:
${advName}
Advocate | Enrolment No.: ${barReg}
${chamber}`;
      break;
    }
  }

  return {
    draftTitle,
    content: headerNotice + body,
    references,
  };
}


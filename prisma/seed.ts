import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function saveSampleFile(userId: string, fileName: string, content: string) {
  const relKey = path.posix.join(userId, `seed-${fileName}`);
  const fullPath = path.resolve(process.cwd(), "uploads", relKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, "utf8");
  return {
    storageKey: relKey,
    fileSize: Buffer.byteLength(content, "utf8"),
  };
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

async function main() {
  console.log("Seeding LexMind SQLite database...");

  // Clear existing data cleanly in dependency order
  await prisma.chatMessage.deleteMany();
  await prisma.task.deleteMany();
  await prisma.document.deleteMany();
  await prisma.hearing.deleteMany();
  await prisma.case.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Password@123", 10);

  const advRajeshwari = await prisma.user.create({
    data: {
      name: "Adv. Rajeshwari Deshmukh",
      email: "advocate@lexmind.in",
      passwordHash,
      chamberName: "Deshmukh & Associates, Fort, Mumbai",
      barRegistration: "MAH/4812/2016",
      phone: "+91 98204 51290",
    },
  });

  const advVikram = await prisma.user.create({
    data: {
      name: "Adv. Vikramaditya Nair",
      email: "vikram@lexmind.in",
      passwordHash,
      chamberName: "Nair Legal Chambers, Ernakulam, Kochi",
      barRegistration: "K/1109/2018",
      phone: "+91 94471 20394",
    },
  });

  const now = new Date();

  // Clients for Advocate 1
  const cSahyadri = await prisma.client.create({
    data: {
      userId: advRajeshwari.id,
      fullName: "Sahyadri Precision Components Pvt. Ltd.",
      email: "legal@sahyadriprecision.example.in",
      phone: "+91 98220 44110",
      address: "Plot B-42, MIDC Chakan Industrial Area, Pune - 410501",
      clientType: "Corporate / Pvt Ltd",
      notes: "Represented through Authorised Signatory Mr. Prakash Joshi (Director).",
    },
  });

  const cKaveri = await prisma.client.create({
    data: {
      userId: advRajeshwari.id,
      fullName: "Kaveri Agro Exports LLP",
      email: "accounts@kaveriagro.example.in",
      phone: "+91 97654 31882",
      address: "14, Market Yard Road, Panchavati, Nashik - 422003",
      clientType: "Partnership / LLP",
      notes: "Regular commercial retainer client for recovery and NI Act matters.",
    },
  });

  const cSamarth = await prisma.client.create({
    data: {
      userId: advRajeshwari.id,
      fullName: "Samarth Educational Trust",
      email: "trustees@samarthrust.example.org",
      phone: "+91 98192 77341",
      address: "Samarth Vidya Bhavan, Ghodbunder Road, Thane (W) - 400607",
      clientType: "Trust / Society",
      notes: "Public Charitable Trust registered under Maharashtra Public Trusts Act.",
    },
  });

  const cAarav = await prisma.client.create({
    data: {
      userId: advRajeshwari.id,
      fullName: "Aarav Mehta",
      email: "aarav.mehta@example.in",
      phone: "+91 98231 60945",
      address: "Flat 702, Silver Oak Residency, Kothrud, Pune - 411038",
      clientType: "Individual",
      notes: "Prefers email updates before each hearing date.",
    },
  });

  const cNandini = await prisma.client.create({
    data: {
      userId: advRajeshwari.id,
      fullName: "Nandini Kulkarni",
      email: "nandini.k@example.in",
      phone: "+91 99201 88412",
      address: "304, Sea Breeze Apartments, Dadar West, Mumbai - 400028",
      clientType: "Individual",
      notes: "Confidentiality requested on correspondence.",
    },
  });

  // Cases for Advocate 1
  const caseComm = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cSahyadri.id,
      title: "Sahyadri Precision Components vs. Zenith Auto Ancillaries",
      caseNumber: "CS(COMM) 412/2026",
      courtName: "City Civil & Commercial Court, Mumbai",
      courtLevel: "Commercial Court",
      caseType: "Commercial Dispute",
      partyRole: "Petitioner",
      opposingParty: "Zenith Auto Ancillaries Ltd.",
      filingDate: addDays(now, -75),
      status: "Active",
      description:
        "Commercial recovery suit under the Commercial Courts Act for unpaid invoices amounting to Rs. 18,45,000 towards supply of precision CNC-machined transmission shafts, along with pendente lite interest at 12% per annum.",
      caseNotes:
        "Pre-institution mediation failed (Non-Starter Report dated 18 Sep 2026). Summons served; defendant appeared via counsel.",
    },
  });

  const caseNI = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cKaveri.id,
      title: "Kaveri Agro Exports vs. Maurya Cold Storage Traders",
      caseNumber: "CC/1842/2026",
      courtName: "Court of Judicial Magistrate First Class (JMFC), Nashik",
      courtLevel: "Civil Judge / Magistrate Court",
      caseType: "NI Act (Sec. 138)",
      partyRole: "Petitioner",
      opposingParty: "Maurya Cold Storage Traders & Partners",
      filingDate: addDays(now, -45),
      status: "Active",
      description:
        "Criminal complaint under Section 138 read with Section 141 of the Negotiable Instruments Act, 1881 concerning dishonour of Cheque No. 449120 for Rs. 6,75,000 drawn on Bank of Maharashtra.",
      caseNotes:
        "Original dishonoured cheque, bank return memo, and postal AD card placed on file.",
    },
  });

  const caseWrit = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cSamarth.id,
      title: "Samarth Educational Trust vs. State of Maharashtra & Ors.",
      caseNumber: "WP/6291/2026",
      courtName: "High Court of Judicature at Bombay",
      courtLevel: "High Court",
      caseType: "Writ Petition",
      partyRole: "Petitioner",
      opposingParty: "State of Maharashtra (Higher & Technical Education Dept.)",
      filingDate: addDays(now, -60),
      status: "Active",
      description:
        "Writ Petition under Article 226 of the Constitution challenging an unreasoned order dated 02 Oct 2026 suspending annual institutional aid without affording a personal hearing.",
      caseNotes:
        "Ad-interim protection granted at admission stage; AGP sought time to file affidavit-in-reply.",
    },
  });

  const caseProperty = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cAarav.id,
      title: "Aarav Mehta vs. Suryakant Developers",
      caseNumber: "RCS/219/2025",
      courtName: "Civil Judge Senior Division, Pune",
      courtLevel: "District & Sessions Court",
      caseType: "Property & Real Estate",
      partyRole: "Petitioner",
      opposingParty: "Suryakant Developers (Partnership Firm)",
      filingDate: addDays(now, -210),
      status: "Pending",
      description:
        "Suit for specific performance of registered Agreement for Sale dated 12 Jan 2024 and permanent injunction restraining third-party alienation of Flat No. 901.",
      caseNotes: "Application under Order 39 Rules 1 & 2 CPC argued; awaiting reply on amendment.",
    },
  });

  const caseFamily = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cNandini.id,
      title: "Rohan Kulkarni vs. Nandini Kulkarni",
      caseNumber: "M.J. Petition No. 98/2026",
      courtName: "Family Court, Bandra, Mumbai",
      courtLevel: "Family Court",
      caseType: "Family & Matrimonial",
      partyRole: "Respondent",
      opposingParty: "Rohan Kulkarni",
      filingDate: addDays(now, -30),
      status: "Active",
      description:
        "Representation of Respondent wife contesting allegations and filing counter-claim for interim maintenance and residence protection.",
      caseNotes: "Marriage Counsellor session scheduled prior to filing Written Statement.",
    },
  });

  const caseConsumer = await prisma.case.create({
    data: {
      userId: advRajeshwari.id,
      clientId: cAarav.id,
      title: "Aarav Mehta vs. Apex Home Appliances Pvt. Ltd.",
      caseNumber: "CC/304/2024",
      courtName: "District Consumer Disputes Redressal Commission, Pune",
      courtLevel: "Consumer Disputes Redressal Commission",
      caseType: "Consumer Complaint",
      partyRole: "Petitioner",
      opposingParty: "Apex Home Appliances Pvt. Ltd.",
      filingDate: addDays(now, -420),
      status: "Closed",
      description:
        "Consumer complaint seeking refund and compensation for defective commercial HVAC unit supplied with void warranty.",
      caseNotes: "Final order passed allowing refund of Rs. 1,42,000 plus Rs. 15,000 litigation costs.",
    },
  });

  // Hearings
  await prisma.hearing.createMany({
    data: [
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        hearingDate: addDays(now, -20),
        courtName: "City Civil & Commercial Court, Mumbai (Court Room 14)",
        hearingType: "First Hearing / Admission",
        outcome: "Interim Order Passed",
        interimOrderSummary:
          "Defendant appeared through counsel. Court directed Defendant to file Written Statement within 30 days and maintain status quo on disputed tooling.",
        nextAction: "Track Written Statement service and prepare Affidavit of Admission/Denial.",
        nextHearingDate: addDays(now, 3),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        hearingDate: addDays(now, 3),
        courtName: "City Civil & Commercial Court, Mumbai (Court Room 14)",
        hearingType: "Framing of Issues / Charges",
        outcome: "Scheduled",
        nextAction: "File draft issues and inspection memo of original delivery challans.",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseNI.id,
        hearingDate: addDays(now, -14),
        courtName: "JMFC Court No. 5, Nashik",
        hearingType: "First Hearing / Admission",
        outcome: "Notice Issued",
        interimOrderSummary:
          "Verification statement of complainant recorded. Process issued against Accused Nos. 1 & 2 under Section 138 NI Act.",
        nextAction: "Pay process batta and verify summons service report.",
        nextHearingDate: addDays(now, 5),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseNI.id,
        hearingDate: addDays(now, 5),
        courtName: "JMFC Court No. 5, Nashik",
        hearingType: "Interim Application",
        outcome: "Scheduled",
        nextAction: "Move application under Section 143A NI Act for 20% interim compensation.",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseWrit.id,
        hearingDate: addDays(now, -10),
        courtName: "High Court of Judicature at Bombay (Division Bench)",
        hearingType: "Arguments",
        outcome: "Adjourned",
        adjournmentReason: "AGP sought final two-week extension to place Government Affidavit-in-Reply on record.",
        interimOrderSummary: "Earlier ad-interim protection against coercive recovery continued until next date.",
        nextAction: "Review State's reply affidavit and draft Rejoinder if required.",
        nextHearingDate: addDays(now, 8),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseWrit.id,
        hearingDate: addDays(now, 8),
        courtName: "High Court of Judicature at Bombay (Division Bench)",
        hearingType: "Final Disposal",
        outcome: "Scheduled",
        nextAction: "Prepare convenience compilation of statutory circulars and case judgments.",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseFamily.id,
        hearingDate: addDays(now, 11),
        courtName: "Family Court, Bandra (Court Room 4)",
        hearingType: "Mediation / Settlement",
        outcome: "Scheduled",
        nextAction: "Accompany client for court-mandated counselling session and finalize income affidavit.",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseProperty.id,
        hearingDate: addDays(now, -28),
        courtName: "Civil Judge Senior Division, Pune",
        hearingType: "Evidence & Examination",
        outcome: "Adjourned",
        adjournmentReason: "Presiding Officer on official training leave; matter stood over.",
        nextAction: "Confirm next date in e-Courts causelist and keep original agreement ready.",
        nextHearingDate: addDays(now, 16),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseConsumer.id,
        hearingDate: addDays(now, -65),
        courtName: "District Consumer Commission, Pune",
        hearingType: "Final Disposal",
        outcome: "Disposed / Reserved",
        interimOrderSummary:
          "Complaint allowed. Opposite Party directed to refund Rs. 1,42,000 with 9% interest and Rs. 15,000 costs within 45 days.",
        nextAction: "Confirm compliance receipt from client.",
      },
    ],
  });

  // Sample Documents (stored both on disk and in DB extractedText)
  const doc1Text = `IN THE CITY CIVIL & COMMERCIAL COURT AT MUMBAI
COMMERCIAL SUIT NO. CS(COMM) 412 OF 2026

Sahyadri Precision Components Pvt. Ltd. ... Plaintiff / Petitioner
Versus
Zenith Auto Ancillaries Ltd. ... Defendant

SUMMARY OF PLAINT & RELIEF SOUGHT:

1. Facts of the Commercial Transaction:
Between April 2026 and July 2026, the Plaintiff manufactured and delivered 2,400 precision CNC-machined transmission shafts to the Defendant's Chakan plant against Purchase Order No. ZAA/PO/2026/118. Delivery challans were duly acknowledged by the Defendant's stores manager without any quality demur.

2. Outstanding Invoices & Default:
Total invoiced value across Invoices INV-901, INV-908, and INV-915 stands at Rs. 18,45,000 (Rupees Eighteen Lakhs Forty-Five Thousand Only). Despite statutory demand notice dated 04 August 2026 and pre-institution mediation notice, the Defendant failed to remit payment.

3. Main Arguments:
The Defendant's belated oral plea of minor dimensional tolerance variation is an afterthought barred by Section 42 of the Sale of Goods Act, 1930, as goods were retained and utilised in assembly lines beyond the 14-day inspection window.

4. Prayer / Relief Requested:
(a) Pass a money decree in favour of the Plaintiff for Rs. 18,45,000 along with pendente lite and future interest at 12% per annum from date of invoice maturity until realisation;
(b) Grant attachment before judgment of disputed machinery tooling if default continues;
(c) Award commercial suit costs in favour of the Plaintiff.`;

  const doc1File = await saveSampleFile(
    advRajeshwari.id,
    "Plaint_CS_COMM_412_2026.txt",
    doc1Text
  );

  const doc2Text = `ORDER BELOW EXHIBIT-5 (INTERIM APPLICATION)
City Civil & Commercial Court, Mumbai
Case: CS(COMM) 412/2026 | Date: 20 Nov 2026

CORAM: Hon'ble Judge Shri S. V. Patwardhan

1. Heard Learned Counsel for Plaintiff and Defendant at the admission stage.
2. Plaintiff has placed on record signed delivery challans, GST e-way bills, and ledger confirmation showing prima facie balance of Rs. 18,45,000.
3. Defendant seeks four weeks to file Written Statement and Reply to Exhibit-5.
4. INTERIM DIRECTION: Defendant is directed to file its Written Statement within 30 days strictly in accordance with Commercial Courts timelines. Pending reply, Defendant shall maintain status quo in respect of custom die-cast tooling belonging to Plaintiff lying at Defendant's Chakan unit. Matter adjourned for framing of issues.`;

  const doc2File = await saveSampleFile(
    advRajeshwari.id,
    "Interim_Order_CS_COMM_412_2026.txt",
    doc2Text
  );

  const doc3Text = `STATUTORY DEMAND NOTICE UNDER SECTION 138 OF THE NEGOTIABLE INSTRUMENTS ACT, 1881
Ref: KAE/138/2026/09 | Date: 22 Aug 2026

To,
M/s Maurya Cold Storage Traders, Nashik

Subject: Dishonour of Cheque No. 449120 dated 14 August 2026 for Rs. 6,75,000/-

Facts & Demand:
1. Towards part-discharge of legally enforceable liability for cold-chain agricultural crate supplies, you issued Cheque No. 449120 dated 14.08.2026 drawn on Bank of Maharashtra, Panchavati Branch for Rs. 6,75,000/-.
2. Upon presentation by our client Kaveri Agro Exports LLP, the said cheque was returned unpaid vide Bank Return Memo dated 18.08.2026 with endorsement "Funds Insufficient".
3. You are hereby called upon to pay the cheque amount of Rs. 6,75,000/- within 15 days from receipt of this statutory notice, failing which criminal prosecution under Section 138 read with Section 141 NI Act shall be initiated before the Hon'ble JMFC, Nashik.`;

  const doc3File = await saveSampleFile(
    advRajeshwari.id,
    "Legal_Notice_Sec138_CC_1842_2026.txt",
    doc3Text
  );

  const doc4Text = `IN THE HIGH COURT OF JUDICATURE AT BOMBAY
ORDINARY ORIGINAL / APPELLATE CIVIL JURISDICTION
WRIT PETITION NO. 6291 OF 2026

Samarth Educational Trust ... Petitioner
Versus
State of Maharashtra & Ors. ... Respondents

KEY GROUNDS & RELIEF IN WRIT PETITION:
1. Impugned Action: Respondent No. 2 issued a cryptic communication dated 02 October 2026 suspending the Petitioner Trust's annual maintenance grant without issuing a show-cause notice or granting an opportunity of personal hearing.
2. Main Legal Arguments:
(a) Violation of Principles of Natural Justice (Audi Alteram Partem): An administrative order entailing severe civil and financial consequences for 1,200 students cannot be passed unilaterally without disclosing inspection material.
(b) Non-Speaking Order: The impugned order cites no statutory rule or factual discrepancy and suffers from non-application of mind.
3. Relief Sought:
(a) Issue a Writ of Certiorari quashing and setting aside the impugned suspension order dated 02 October 2026;
(b) Pending final hearing, stay the operation of the impugned order and direct release of undisputed faculty salary grant.`;

  const doc4File = await saveSampleFile(
    advRajeshwari.id,
    "Writ_Petition_6291_2026.txt",
    doc4Text
  );

  const doc5Text = `JUDGMENT REFERENCE EXTRACT — ADMINISTRATIVE LAW & NATURAL JUSTICE
Relied upon in WP/6291/2026 (Samarth Educational Trust vs. State of Maharashtra)

Key Holding of the Hon'ble Court:
"Where a statutory authority exercises power affecting vested institutional grants or civil rights, adherence to natural justice is mandatory unless expressly excluded by statute. An order passed without issuing a prior show-cause notice, without furnishing adverse inspection reports, and devoid of recorded reasons is arbitrary under Article 14 of the Constitution of India and cannot be cured by post-decisional affidavits."
Direction: Impugned administrative orders failing reasoned decision-making standards are liable to be quashed with liberty to proceed afresh after hearing.`;

  const doc5File = await saveSampleFile(
    advRajeshwari.id,
    "Precedent_Judgment_Natural_Justice.txt",
    doc5Text
  );

  await prisma.document.createMany({
    data: [
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        name: "Commercial Plaint & Prayer Clause",
        category: "Petition",
        fileName: "Plaint_CS_COMM_412_2026.txt",
        storageKey: doc1File.storageKey,
        mimeType: "text/plain",
        fileType: "TXT",
        fileSize: doc1File.fileSize,
        extractedText: doc1Text,
        uploadedAt: addDays(now, -25),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        name: "Interim Order on Status Quo (Exhibit-5)",
        category: "Court Order",
        fileName: "Interim_Order_CS_COMM_412_2026.txt",
        storageKey: doc2File.storageKey,
        mimeType: "text/plain",
        fileType: "TXT",
        fileSize: doc2File.fileSize,
        extractedText: doc2Text,
        uploadedAt: addDays(now, -19),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseNI.id,
        name: "Sec. 138 NI Act Statutory Demand Notice",
        category: "Legal Notice",
        fileName: "Legal_Notice_Sec138_CC_1842_2026.txt",
        storageKey: doc3File.storageKey,
        mimeType: "text/plain",
        fileType: "TXT",
        fileSize: doc3File.fileSize,
        extractedText: doc3Text,
        uploadedAt: addDays(now, -40),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseWrit.id,
        name: "Writ Petition 6291/2026 — Grounds & Relief",
        category: "Petition",
        fileName: "Writ_Petition_6291_2026.txt",
        storageKey: doc4File.storageKey,
        mimeType: "text/plain",
        fileType: "TXT",
        fileSize: doc4File.fileSize,
        extractedText: doc4Text,
        uploadedAt: addDays(now, -32),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseWrit.id,
        name: "Relied Judgment Extract on Natural Justice",
        category: "Judgment",
        fileName: "Precedent_Judgment_Natural_Justice.txt",
        storageKey: doc5File.storageKey,
        mimeType: "text/plain",
        fileType: "TXT",
        fileSize: doc5File.fileSize,
        extractedText: doc5Text,
        uploadedAt: addDays(now, -12),
      },
    ],
  });

  // Tasks
  await prisma.task.createMany({
    data: [
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        title: "Prepare draft issues & inspection list of delivery challans",
        description: "Compile signed challans and GST e-way bills for upcoming framing of issues.",
        dueDate: addDays(now, 2),
        priority: "High",
        status: "Pending",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseNI.id,
        title: "Draft Section 143A interim compensation application",
        description: "Seek 20% interim compensation on Rs. 6,75,000 cheque amount.",
        dueDate: addDays(now, 4),
        priority: "High",
        status: "Pending",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseWrit.id,
        title: "Prepare convenience compilation of grant circulars",
        description: "Paginate and index Government Resolutions from 2022–2026 for Division Bench.",
        dueDate: addDays(now, 6),
        priority: "Medium",
        status: "Pending",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseFamily.id,
        title: "Finalize Affidavit of Assets & Liabilities",
        description: "Verify bank statements and salary slips with Ms. Nandini Kulkarni.",
        dueDate: addDays(now, 9),
        priority: "Medium",
        status: "Pending",
      },
      {
        userId: advRajeshwari.id,
        caseId: caseComm.id,
        title: "Obtain certified copy of Exhibit-5 Interim Order",
        description: "Applied at copying section and received certified copy.",
        dueDate: addDays(now, -5),
        priority: "Low",
        status: "Completed",
        completedAt: addDays(now, -6),
      },
      {
        userId: advRajeshwari.id,
        caseId: caseConsumer.id,
        title: "Close matter & archive compliance receipt",
        description: "Client confirmed full refund receipt from Apex Home Appliances.",
        dueDate: addDays(now, -15),
        priority: "Low",
        status: "Completed",
        completedAt: addDays(now, -16),
      },
    ],
  });

  // Secondary Advocate Data (verifies user-level isolation)
  const vikramClient = await prisma.client.create({
    data: {
      userId: advVikram.id,
      fullName: "Malabar Spice Trading Co.",
      email: "admin@malabarspice.example.in",
      phone: "+91 94460 11223",
      address: "Willingdon Island, Kochi - 682003",
      clientType: "Partnership / LLP",
    },
  });

  await prisma.case.create({
    data: {
      userId: advVikram.id,
      clientId: vikramClient.id,
      title: "Malabar Spice Trading Co. vs. Coastal Freight Lines",
      caseNumber: "OS/114/2026",
      courtName: "Sub Court, Ernakulam",
      courtLevel: "District & Sessions Court",
      caseType: "Civil Suit",
      partyRole: "Petitioner",
      opposingParty: "Coastal Freight Lines Pvt. Ltd.",
      filingDate: addDays(now, -40),
      status: "Active",
      description: "Cargo damage recovery claim arising out of transit moisture loss.",
    },
  });

  console.log("LexMind seed completed successfully!");
  console.log("Demo login -> Email: advocate@lexmind.in | Password: Password@123");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


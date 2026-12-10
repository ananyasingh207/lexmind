import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { buildDemoCaseSummary } from "@/lib/case-summary";
import { deleteStoredFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const caseRecord = await prisma.case.findFirst({
    where: { id, userId: auth.user.id },
    include: {
      client: true,
      hearings: { orderBy: { hearingDate: "desc" } },
      documents: {
        orderBy: { uploadedAt: "desc" },
        select: {
          id: true,
          name: true,
          category: true,
          fileName: true,
          fileType: true,
          fileSize: true,
          extractedText: true,
          uploadedAt: true,
        },
      },
      tasks: {
        orderBy: [{ status: "desc" }, { dueDate: "asc" }],
      },
    },
  });

  if (!caseRecord) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  const demoSummary = buildDemoCaseSummary({
    title: caseRecord.title,
    caseNumber: caseRecord.caseNumber,
    courtName: caseRecord.courtName,
    courtLevel: caseRecord.courtLevel,
    caseType: caseRecord.caseType,
    partyRole: caseRecord.partyRole,
    opposingParty: caseRecord.opposingParty,
    status: caseRecord.status,
    filingDate: caseRecord.filingDate,
    description: caseRecord.description,
    clientName: caseRecord.client.fullName,
    hearings: caseRecord.hearings,
    documents: caseRecord.documents,
    tasks: caseRecord.tasks,
  });

  return NextResponse.json({ case: caseRecord, demoSummary });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const existing = await prisma.case.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  try {
    const body = await req.json();

    let nextClientId = existing.clientId;
    if (body.clientId && body.clientId !== existing.clientId) {
      const client = await prisma.client.findFirst({
        where: { id: String(body.clientId), userId: auth.user.id },
      });
      if (!client) {
        return NextResponse.json(
          { error: "Selected client not found." },
          { status: 404 }
        );
      }
      nextClientId = client.id;
    }

    let nextFilingDate = existing.filingDate;
    if (body.filingDate) {
      const parsed = new Date(String(body.filingDate));
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { error: "Invalid filing date." },
          { status: 400 }
        );
      }
      nextFilingDate = parsed;
    }

    const updated = await prisma.case.update({
      where: { id: existing.id },
      data: {
        clientId: nextClientId,
        title:
          body.title !== undefined
            ? String(body.title).trim() || existing.title
            : existing.title,
        caseNumber:
          body.caseNumber !== undefined
            ? String(body.caseNumber).trim() || existing.caseNumber
            : existing.caseNumber,
        courtName:
          body.courtName !== undefined
            ? String(body.courtName).trim() || existing.courtName
            : existing.courtName,
        courtLevel:
          body.courtLevel !== undefined
            ? String(body.courtLevel).trim() || existing.courtLevel
            : existing.courtLevel,
        caseType:
          body.caseType !== undefined
            ? String(body.caseType).trim() || existing.caseType
            : existing.caseType,
        partyRole:
          body.partyRole !== undefined
            ? String(body.partyRole).trim() || existing.partyRole
            : existing.partyRole,
        opposingParty:
          body.opposingParty !== undefined
            ? String(body.opposingParty).trim() || null
            : existing.opposingParty,
        filingDate: nextFilingDate,
        status:
          body.status !== undefined
            ? String(body.status).trim() || existing.status
            : existing.status,
        description:
          body.description !== undefined
            ? String(body.description).trim() || null
            : existing.description,
        caseNotes:
          body.caseNotes !== undefined
            ? String(body.caseNotes)
            : existing.caseNotes,
      },
      include: {
        client: { select: { id: true, fullName: true, clientType: true } },
        _count: { select: { hearings: true, documents: true, tasks: true } },
      },
    });

    return NextResponse.json({ case: updated });
  } catch (err) {
    console.error("Update case error:", err);
    return NextResponse.json(
      { error: "Failed to update case." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const existing = await prisma.case.findFirst({
    where: { id, userId: auth.user.id },
    include: { documents: { select: { storageKey: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Case not found." }, { status: 404 });
  }

  for (const doc of existing.documents) {
    await deleteStoredFile(doc.storageKey);
  }

  await prisma.case.delete({ where: { id: existing.id } });
  return NextResponse.json({ success: true });
}


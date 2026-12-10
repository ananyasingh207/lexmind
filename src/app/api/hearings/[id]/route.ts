import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const existing = await prisma.hearing.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Hearing not found." }, { status: 404 });
  }

  try {
    const body = await req.json();

    let nextCaseId = existing.caseId;
    if (body.caseId && body.caseId !== existing.caseId) {
      const targetCase = await prisma.case.findFirst({
        where: { id: String(body.caseId), userId: auth.user.id },
      });
      if (!targetCase) {
        return NextResponse.json(
          { error: "Associated case not found." },
          { status: 404 }
        );
      }
      nextCaseId = targetCase.id;
    }

    let hearingDate = existing.hearingDate;
    if (body.hearingDate) {
      const parsed = new Date(String(body.hearingDate));
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { error: "Invalid hearing date." },
          { status: 400 }
        );
      }
      hearingDate = parsed;
    }

    let nextHearingDate = existing.nextHearingDate;
    if (body.nextHearingDate !== undefined) {
      if (!body.nextHearingDate) {
        nextHearingDate = null;
      } else {
        const parsed = new Date(String(body.nextHearingDate));
        if (Number.isNaN(parsed.getTime())) {
          return NextResponse.json(
            { error: "Invalid next hearing date." },
            { status: 400 }
          );
        }
        nextHearingDate = parsed;
      }
    }

    const updated = await prisma.hearing.update({
      where: { id: existing.id },
      data: {
        caseId: nextCaseId,
        hearingDate,
        courtName:
          body.courtName !== undefined
            ? String(body.courtName).trim() || existing.courtName
            : existing.courtName,
        hearingType:
          body.hearingType !== undefined
            ? String(body.hearingType).trim() || existing.hearingType
            : existing.hearingType,
        outcome:
          body.outcome !== undefined
            ? String(body.outcome).trim() || null
            : existing.outcome,
        adjournmentReason:
          body.adjournmentReason !== undefined
            ? String(body.adjournmentReason).trim() || null
            : existing.adjournmentReason,
        interimOrderSummary:
          body.interimOrderSummary !== undefined
            ? String(body.interimOrderSummary).trim() || null
            : existing.interimOrderSummary,
        nextAction:
          body.nextAction !== undefined
            ? String(body.nextAction).trim() || null
            : existing.nextAction,
        nextHearingDate,
      },
      include: {
        case: {
          select: {
            id: true,
            title: true,
            caseNumber: true,
            client: { select: { id: true, fullName: true } },
          },
        },
      },
    });

    return NextResponse.json({ hearing: updated });
  } catch (err) {
    console.error("Update hearing error:", err);
    return NextResponse.json(
      { error: "Failed to update hearing." },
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

  const existing = await prisma.hearing.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Hearing not found." }, { status: 404 });
  }

  await prisma.hearing.delete({ where: { id: existing.id } });
  return NextResponse.json({ success: true });
}


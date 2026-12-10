import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const filter = (url.searchParams.get("filter") || "all").toLowerCase();
  const caseId = (url.searchParams.get("caseId") || "").trim();
  const q = (url.searchParams.get("q") || "").trim();

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const hearings = await prisma.hearing.findMany({
    where: {
      userId: auth.user.id,
      ...(caseId ? { caseId } : {}),
      ...(filter === "upcoming" ? { hearingDate: { gte: startOfToday } } : {}),
      ...(filter === "past" ? { hearingDate: { lt: startOfToday } } : {}),
      ...(q
        ? {
            OR: [
              { courtName: { contains: q } },
              { hearingType: { contains: q } },
              { interimOrderSummary: { contains: q } },
              { case: { title: { contains: q } } },
              { case: { caseNumber: { contains: q } } },
            ],
          }
        : {}),
    },
    orderBy: { hearingDate: filter === "upcoming" ? "asc" : "desc" },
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

  return NextResponse.json({ hearings });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const caseId = String(body.caseId ?? "").trim();
    const hearingDateRaw = String(body.hearingDate ?? "").trim();
    const courtNameInput = String(body.courtName ?? "").trim();
    const hearingType = String(body.hearingType ?? "").trim();
    const outcome = body.outcome ? String(body.outcome).trim() : "Scheduled";
    const adjournmentReason = body.adjournmentReason
      ? String(body.adjournmentReason).trim()
      : null;
    const interimOrderSummary = body.interimOrderSummary
      ? String(body.interimOrderSummary).trim()
      : null;
    const nextAction = body.nextAction ? String(body.nextAction).trim() : null;
    const nextHearingDateRaw = body.nextHearingDate
      ? String(body.nextHearingDate).trim()
      : "";

    if (!caseId || !hearingDateRaw || !hearingType) {
      return NextResponse.json(
        { error: "Case, hearing date, and hearing type are required." },
        { status: 400 }
      );
    }

    const caseRecord = await prisma.case.findFirst({
      where: { id: caseId, userId: auth.user.id },
    });
    if (!caseRecord) {
      return NextResponse.json(
        { error: "Associated case not found." },
        { status: 404 }
      );
    }

    const hearingDate = new Date(hearingDateRaw);
    if (Number.isNaN(hearingDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid hearing date." },
        { status: 400 }
      );
    }

    let nextHearingDate: Date | null = null;
    if (nextHearingDateRaw) {
      const parsedNext = new Date(nextHearingDateRaw);
      if (Number.isNaN(parsedNext.getTime())) {
        return NextResponse.json(
          { error: "Invalid next hearing date." },
          { status: 400 }
        );
      }
      nextHearingDate = parsedNext;
    }

    const hearing = await prisma.hearing.create({
      data: {
        userId: auth.user.id,
        caseId: caseRecord.id,
        hearingDate,
        courtName: courtNameInput || caseRecord.courtName,
        hearingType,
        outcome,
        adjournmentReason,
        interimOrderSummary,
        nextAction,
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

    return NextResponse.json({ hearing }, { status: 201 });
  } catch (err) {
    console.error("Create hearing error:", err);
    return NextResponse.json(
      { error: "Failed to schedule hearing." },
      { status: 500 }
    );
  }
}


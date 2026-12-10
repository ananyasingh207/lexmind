import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const caseType = (url.searchParams.get("caseType") || "").trim();
  const court = (url.searchParams.get("court") || "").trim();
  const status = (url.searchParams.get("status") || "").trim();

  const cases = await prisma.case.findMany({
    where: {
      userId: auth.user.id,
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { caseNumber: { contains: q } },
              { courtName: { contains: q } },
            ],
          }
        : {}),
      ...(caseType ? { caseType } : {}),
      ...(court ? { courtName: { contains: court } } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      client: { select: { id: true, fullName: true, clientType: true } },
      _count: { select: { hearings: true, documents: true, tasks: true } },
    },
  });

  return NextResponse.json({ cases });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const caseNumber = String(body.caseNumber ?? "").trim();
    const clientId = String(body.clientId ?? "").trim();
    const courtName = String(body.courtName ?? "").trim();
    const courtLevel = String(body.courtLevel ?? "").trim();
    const caseType = String(body.caseType ?? "").trim();
    const partyRole = String(body.partyRole ?? "Petitioner").trim();
    const opposingParty = body.opposingParty
      ? String(body.opposingParty).trim()
      : null;
    const filingDateRaw = body.filingDate ? String(body.filingDate) : "";
    const status = String(body.status ?? "Active").trim();
    const description = body.description ? String(body.description).trim() : null;
    const caseNotes = body.caseNotes ? String(body.caseNotes).trim() : null;

    if (!title || !caseNumber || !clientId || !courtName || !courtLevel || !caseType) {
      return NextResponse.json(
        { error: "Please complete all required case fields." },
        { status: 400 }
      );
    }

    const client = await prisma.client.findFirst({
      where: { id: clientId, userId: auth.user.id },
    });
    if (!client) {
      return NextResponse.json(
        { error: "Selected client does not exist in your account." },
        { status: 404 }
      );
    }

    const filingDate = filingDateRaw ? new Date(filingDateRaw) : new Date();
    if (Number.isNaN(filingDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid filing date." },
        { status: 400 }
      );
    }

    const created = await prisma.case.create({
      data: {
        userId: auth.user.id,
        clientId: client.id,
        title,
        caseNumber,
        courtName,
        courtLevel,
        caseType,
        partyRole,
        opposingParty,
        filingDate,
        status,
        description,
        caseNotes,
      },
      include: {
        client: { select: { id: true, fullName: true, clientType: true } },
        _count: { select: { hearings: true, documents: true, tasks: true } },
      },
    });

    return NextResponse.json({ case: created }, { status: 201 });
  } catch (err) {
    console.error("Create case error:", err);
    return NextResponse.json(
      { error: "Failed to create case." },
      { status: 500 }
    );
  }
}


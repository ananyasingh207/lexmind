import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const userId = auth.user.id;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ cases: [], clients: [], documents: [], hearings: [] });
  }

  const [cases, clients, documents, hearings] = await Promise.all([
    prisma.case.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: q } },
          { caseNumber: { contains: q } },
          { courtName: { contains: q } },
        ],
      },
      take: 5,
      select: { id: true, title: true, caseNumber: true, status: true },
    }),
    prisma.client.findMany({
      where: {
        userId,
        OR: [
          { fullName: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      },
      take: 5,
      select: { id: true, fullName: true, clientType: true },
    }),
    prisma.document.findMany({
      where: {
        userId,
        OR: [{ name: { contains: q } }, { category: { contains: q } }],
      },
      take: 5,
      select: { id: true, name: true, category: true, caseId: true },
    }),
    prisma.hearing.findMany({
      where: {
        userId,
        OR: [
          { courtName: { contains: q } },
          { hearingType: { contains: q } },
          { interimOrderSummary: { contains: q } },
        ],
      },
      take: 5,
      select: {
        id: true,
        hearingType: true,
        hearingDate: true,
        caseId: true,
        case: { select: { caseNumber: true } },
      },
    }),
  ]);

  return NextResponse.json({ cases, clients, documents, hearings });
}


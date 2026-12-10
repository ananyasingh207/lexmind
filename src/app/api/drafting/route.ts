import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { generateTemplateDraft } from "@/lib/drafting";

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const caseId = String(body.caseId ?? "").trim();
    const draftType = String(body.draftType ?? "Legal Notice").trim();
    const customInstructions = body.customInstructions
      ? String(body.customInstructions).trim()
      : undefined;

    if (!caseId) {
      return NextResponse.json(
        { error: "Please select a case to generate a draft." },
        { status: 400 }
      );
    }

    const caseRecord = await prisma.case.findFirst({
      where: { id: caseId, userId: auth.user.id },
      include: {
        client: true,
        hearings: { orderBy: { hearingDate: "desc" } },
        documents: { orderBy: { uploadedAt: "desc" } },
      },
    });

    if (!caseRecord) {
      return NextResponse.json(
        { error: "Selected case not found." },
        { status: 404 }
      );
    }

    const draft = generateTemplateDraft({
      draftType,
      caseRecord,
      advocate: {
        name: auth.user.name,
        email: auth.user.email,
        chamberName: auth.user.chamberName,
        barRegistration: auth.user.barRegistration,
        phone: auth.user.phone,
      },
      customInstructions,
    });

    return NextResponse.json({ draft });
  } catch (err) {
    console.error("Drafting error:", err);
    return NextResponse.json(
      { error: "Failed to generate draft." },
      { status: 500 }
    );
  }
}


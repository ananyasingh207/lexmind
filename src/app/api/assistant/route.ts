import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { generateLocalAssistantReply, RetrievedSource } from "@/lib/assistant";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const caseId = url.searchParams.get("caseId");

  const messages = await prisma.chatMessage.findMany({
    where: {
      userId: auth.user.id,
      ...(caseId ? { caseId } : {}),
    },
    orderBy: { createdAt: "asc" },
    take: 80,
  });

  const formatted = messages.map((m) => {
    let sources: RetrievedSource[] = [];
    if (m.sourcesJson) {
      try {
        sources = JSON.parse(m.sourcesJson) as RetrievedSource[];
      } catch {
        sources = [];
      }
    }
    return {
      id: m.id,
      caseId: m.caseId,
      role: m.role,
      content: m.content,
      sources,
      createdAt: m.createdAt,
    };
  });

  return NextResponse.json({ messages: formatted });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const userId = auth.user.id;

  try {
    const body = await req.json();
    const question = String(body.question ?? "").trim();
    const caseId = body.caseId ? String(body.caseId).trim() : null;

    if (!question) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    if (caseId) {
      const ownsCase = await prisma.case.findFirst({
        where: { id: caseId, userId },
      });
      if (!ownsCase) {
        return NextResponse.json(
          { error: "Selected case not found." },
          { status: 404 }
        );
      }
    }

    const [docs, cases] = await Promise.all([
      prisma.document.findMany({
        where: { userId },
        include: {
          case: { select: { id: true, title: true, caseNumber: true } },
        },
      }),
      prisma.case.findMany({
        where: { userId },
        include: {
          client: { select: { fullName: true } },
          hearings: { orderBy: { hearingDate: "desc" } },
          tasks: true,
        },
      }),
    ]);

    const reply = generateLocalAssistantReply({
      question,
      scopedCaseId: caseId,
      documents: docs.map((d) => ({
        id: d.id,
        name: d.name,
        category: d.category,
        fileType: d.fileType,
        uploadedAt: d.uploadedAt,
        extractedText: d.extractedText,
        caseId: d.case.id,
        caseTitle: d.case.title,
        caseNumber: d.case.caseNumber,
      })),
      cases: cases.map((c) => ({
        id: c.id,
        title: c.title,
        caseNumber: c.caseNumber,
        courtName: c.courtName,
        courtLevel: c.courtLevel,
        caseType: c.caseType,
        partyRole: c.partyRole,
        opposingParty: c.opposingParty,
        status: c.status,
        filingDate: c.filingDate,
        description: c.description,
        clientName: c.client.fullName,
        hearings: c.hearings,
        tasks: c.tasks,
      })),
    });

    const userMsg = await prisma.chatMessage.create({
      data: {
        userId,
        caseId,
        role: "user",
        content: question,
      },
    });

    const assistantMsg = await prisma.chatMessage.create({
      data: {
        userId,
        caseId,
        role: "assistant",
        content: reply.answer,
        sourcesJson: JSON.stringify(reply.sources),
      },
    });

    return NextResponse.json({
      userMessage: {
        id: userMsg.id,
        caseId: userMsg.caseId,
        role: userMsg.role,
        content: userMsg.content,
        sources: [],
        createdAt: userMsg.createdAt,
      },
      assistantMessage: {
        id: assistantMsg.id,
        caseId: assistantMsg.caseId,
        role: assistantMsg.role,
        content: assistantMsg.content,
        sources: reply.sources,
        createdAt: assistantMsg.createdAt,
      },
    });
  } catch (err) {
    console.error("Assistant error:", err);
    return NextResponse.json(
      { error: "Failed to process assistant query." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  await prisma.chatMessage.deleteMany({
    where: { userId: auth.user.id },
  });

  return NextResponse.json({ success: true });
}


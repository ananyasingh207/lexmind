import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const status = (url.searchParams.get("status") || "").trim();
  const caseId = (url.searchParams.get("caseId") || "").trim();

  const tasks = await prisma.task.findMany({
    where: {
      userId: auth.user.id,
      ...(status ? { status } : {}),
      ...(caseId ? { caseId } : {}),
    },
    orderBy: [{ status: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    include: {
      case: {
        select: { id: true, title: true, caseNumber: true },
      },
    },
  });

  return NextResponse.json({ tasks });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const description = body.description ? String(body.description).trim() : null;
    const caseId = body.caseId ? String(body.caseId).trim() : null;
    const priority = String(body.priority ?? "Medium").trim() || "Medium";
    const status = String(body.status ?? "Pending").trim() || "Pending";
    const dueDateRaw = body.dueDate ? String(body.dueDate).trim() : "";

    if (title.length < 2) {
      return NextResponse.json(
        { error: "Task title is required." },
        { status: 400 }
      );
    }

    if (caseId) {
      const caseRecord = await prisma.case.findFirst({
        where: { id: caseId, userId: auth.user.id },
      });
      if (!caseRecord) {
        return NextResponse.json(
          { error: "Associated case not found." },
          { status: 404 }
        );
      }
    }

    let dueDate: Date | null = null;
    if (dueDateRaw) {
      const parsed = new Date(dueDateRaw);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { error: "Invalid task due date." },
          { status: 400 }
        );
      }
      dueDate = parsed;
    }

    const task = await prisma.task.create({
      data: {
        userId: auth.user.id,
        caseId,
        title,
        description,
        priority,
        status,
        dueDate,
        completedAt: status === "Completed" ? new Date() : null,
      },
      include: {
        case: {
          select: { id: true, title: true, caseNumber: true },
        },
      },
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (err) {
    console.error("Create task error:", err);
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }
}


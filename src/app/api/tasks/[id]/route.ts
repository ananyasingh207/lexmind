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

  const existing = await prisma.task.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  try {
    const body = await req.json();

    let nextCaseId = existing.caseId;
    if (body.caseId !== undefined) {
      if (!body.caseId) {
        nextCaseId = null;
      } else {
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
    }

    let nextDueDate = existing.dueDate;
    if (body.dueDate !== undefined) {
      if (!body.dueDate) {
        nextDueDate = null;
      } else {
        const parsed = new Date(String(body.dueDate));
        if (Number.isNaN(parsed.getTime())) {
          return NextResponse.json(
            { error: "Invalid due date." },
            { status: 400 }
          );
        }
        nextDueDate = parsed;
      }
    }

    const nextStatus =
      body.status !== undefined
        ? String(body.status).trim() || existing.status
        : existing.status;

    const completedAt =
      nextStatus === "Completed"
        ? existing.completedAt ?? new Date()
        : null;

    const updated = await prisma.task.update({
      where: { id: existing.id },
      data: {
        caseId: nextCaseId,
        title:
          body.title !== undefined
            ? String(body.title).trim() || existing.title
            : existing.title,
        description:
          body.description !== undefined
            ? String(body.description).trim() || null
            : existing.description,
        priority:
          body.priority !== undefined
            ? String(body.priority).trim() || existing.priority
            : existing.priority,
        status: nextStatus,
        dueDate: nextDueDate,
        completedAt,
      },
      include: {
        case: {
          select: { id: true, title: true, caseNumber: true },
        },
      },
    });

    return NextResponse.json({ task: updated });
  } catch (err) {
    console.error("Update task error:", err);
    return NextResponse.json(
      { error: "Failed to update task." },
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

  const existing = await prisma.task.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  await prisma.task.delete({ where: { id: existing.id } });
  return NextResponse.json({ success: true });
}


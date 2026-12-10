import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const userId = auth.user.id;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  try {
    const [
      totalCases,
      activeCases,
      pendingCases,
      closedCases,
      totalClients,
      upcomingHearingsCount,
      pendingTasksCount,
      upcomingHearings,
      recentCases,
      recentDocuments,
      recentHearings,
      recentCompletedTasks,
      pendingTasks,
      casesByTypeRaw,
    ] = await Promise.all([
      prisma.case.count({ where: { userId } }),
      prisma.case.count({ where: { userId, status: "Active" } }),
      prisma.case.count({ where: { userId, status: "Pending" } }),
      prisma.case.count({ where: { userId, status: "Closed" } }),
      prisma.client.count({ where: { userId } }),
      prisma.hearing.count({
        where: { userId, hearingDate: { gte: startOfToday } },
      }),
      prisma.task.count({ where: { userId, status: "Pending" } }),
      prisma.hearing.findMany({
        where: { userId, hearingDate: { gte: startOfToday } },
        orderBy: { hearingDate: "asc" },
        take: 6,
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
      }),
      prisma.case.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 4,
        select: { id: true, title: true, caseNumber: true, createdAt: true },
      }),
      prisma.document.findMany({
        where: { userId },
        orderBy: { uploadedAt: "desc" },
        take: 4,
        select: {
          id: true,
          name: true,
          category: true,
          uploadedAt: true,
          caseId: true,
          case: { select: { caseNumber: true } },
        },
      }),
      prisma.hearing.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: 4,
        select: {
          id: true,
          hearingType: true,
          outcome: true,
          updatedAt: true,
          caseId: true,
          case: { select: { caseNumber: true } },
        },
      }),
      prisma.task.findMany({
        where: { userId, status: "Completed" },
        orderBy: { updatedAt: "desc" },
        take: 4,
        select: {
          id: true,
          title: true,
          completedAt: true,
          updatedAt: true,
          caseId: true,
        },
      }),
      prisma.task.findMany({
        where: { userId },
        orderBy: [{ status: "desc" }, { dueDate: "asc" }, { createdAt: "desc" }],
        take: 8,
        include: {
          case: { select: { id: true, caseNumber: true, title: true } },
        },
      }),
      prisma.case.groupBy({
        by: ["caseType"],
        where: { userId },
        _count: { _all: true },
      }),
    ]);

    type ActivityItem = {
      id: string;
      kind: "case" | "document" | "hearing" | "task";
      title: string;
      subtitle: string;
      timestamp: string;
      href: string;
    };

    const activities: ActivityItem[] = [
      ...recentCases.map((c) => ({
        id: `case-${c.id}`,
        kind: "case" as const,
        title: `Case created: ${c.caseNumber}`,
        subtitle: c.title,
        timestamp: c.createdAt.toISOString(),
        href: `/cases/${c.id}`,
      })),
      ...recentDocuments.map((d) => ({
        id: `doc-${d.id}`,
        kind: "document" as const,
        title: `Document uploaded: ${d.name}`,
        subtitle: `${d.category} • ${d.case.caseNumber}`,
        timestamp: d.uploadedAt.toISOString(),
        href: `/cases/${d.caseId}`,
      })),
      ...recentHearings.map((h) => ({
        id: `hearing-${h.id}`,
        kind: "hearing" as const,
        title: `Hearing updated: ${h.case.caseNumber}`,
        subtitle: `${h.hearingType}${h.outcome ? ` (${h.outcome})` : ""}`,
        timestamp: h.updatedAt.toISOString(),
        href: `/cases/${h.caseId}`,
      })),
      ...recentCompletedTasks.map((t) => ({
        id: `task-${t.id}`,
        kind: "task" as const,
        title: `Task completed: ${t.title}`,
        subtitle: "Marked as completed",
        timestamp: (t.completedAt ?? t.updatedAt).toISOString(),
        href: t.caseId ? `/cases/${t.caseId}` : "/dashboard",
      })),
    ]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 8);

    return NextResponse.json({
      stats: {
        totalCases,
        activeCases,
        pendingCases,
        closedCases,
        totalClients,
        upcomingHearings: upcomingHearingsCount,
        pendingTasks: pendingTasksCount,
      },
      upcomingHearings,
      recentActivity: activities,
      tasks: pendingTasks,
      casesByType: casesByTypeRaw.map((item) => ({
        caseType: item.caseType,
        count: item._count._all,
      })),
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data." },
      { status: 500 }
    );
  }
}


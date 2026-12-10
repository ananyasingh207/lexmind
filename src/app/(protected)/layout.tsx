import React from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell, ShellNotification } from "@/components/AppShell";
import { formatDateIN } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextWeek = new Date(startOfToday);
  nextWeek.setDate(nextWeek.getDate() + 14);

  const [upcomingHearings, pendingTasks] = await Promise.all([
    prisma.hearing.findMany({
      where: {
        userId: user.id,
        hearingDate: { gte: startOfToday, lte: nextWeek },
      },
      orderBy: { hearingDate: "asc" },
      take: 5,
      include: {
        case: { select: { id: true, caseNumber: true, title: true } },
      },
    }),
    prisma.task.findMany({
      where: {
        userId: user.id,
        status: "Pending",
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 5,
      include: {
        case: { select: { id: true, caseNumber: true } },
      },
    }),
  ]);

  const notifications: ShellNotification[] = [
    ...upcomingHearings.map((h) => ({
      id: `h-${h.id}`,
      type: "hearing" as const,
      title: `${h.case.caseNumber} • ${h.hearingType}`,
      subtitle: h.courtName,
      dateLabel: `Hearing: ${formatDateIN(h.hearingDate)}`,
      href: `/cases/${h.caseId}`,
    })),
    ...pendingTasks.map((t) => ({
      id: `t-${t.id}`,
      type: "task" as const,
      title: t.title,
      subtitle: t.case ? `${t.case.caseNumber} • ${t.priority} Priority` : `${t.priority} Priority Task`,
      dateLabel: t.dueDate ? `Due: ${formatDateIN(t.dueDate)}` : "Pending Task",
      href: t.caseId ? `/cases/${t.caseId}` : "/dashboard",
    })),
  ];

  return (
    <AppShell
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        chamberName: user.chamberName,
      }}
      notifications={notifications}
    >
      {children}
    </AppShell>
  );
}


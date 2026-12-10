import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireApiUser, verifyPassword } from "@/lib/auth";

export async function GET() {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  return NextResponse.json({ user: auth.user });
}

export async function PATCH(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const name = body.name !== undefined ? String(body.name).trim() : undefined;
    const chamberName =
      body.chamberName !== undefined
        ? String(body.chamberName).trim() || null
        : undefined;
    const barRegistration =
      body.barRegistration !== undefined
        ? String(body.barRegistration).trim() || null
        : undefined;
    const phone =
      body.phone !== undefined ? String(body.phone).trim() || null : undefined;

    if (name !== undefined && name.length < 2) {
      return NextResponse.json(
        { error: "Advocate name must be at least 2 characters." },
        { status: 400 }
      );
    }

    let passwordHash: string | undefined;
    if (body.newPassword) {
      const currentPassword = String(body.currentPassword ?? "");
      const newPassword = String(body.newPassword ?? "");
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      const dbUser = await prisma.user.findUnique({
        where: { id: auth.user.id },
      });
      if (!dbUser || !(await verifyPassword(currentPassword, dbUser.passwordHash))) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      passwordHash = await hashPassword(newPassword);
    }

    const updated = await prisma.user.update({
      where: { id: auth.user.id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(chamberName !== undefined ? { chamberName } : {}),
        ...(barRegistration !== undefined ? { barRegistration } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(passwordHash ? { passwordHash } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        chamberName: true,
        barRegistration: true,
        phone: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}


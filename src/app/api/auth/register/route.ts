import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, hashPassword } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const chamberName = body.chamberName ? String(body.chamberName).trim() : null;
    const barRegistration = body.barRegistration
      ? String(body.barRegistration).trim()
      : null;

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Advocate name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An advocate account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        chamberName: chamberName || null,
        barRegistration: barRegistration || null,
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

    const res = NextResponse.json({ user }, { status: 201 });
    attachSessionCookie(res, user.id);
    return res;
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Failed to register account. Please try again." },
      { status: 500 }
    );
  }
}


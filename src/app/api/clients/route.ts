import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();

  const clients = await prisma.client.findMany({
    where: {
      userId: auth.user.id,
      ...(q
        ? {
            OR: [
              { fullName: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
              { clientType: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { cases: true } },
    },
  });

  return NextResponse.json({ clients });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = body.email ? String(body.email).trim() : null;
    const address = body.address ? String(body.address).trim() : null;
    const clientType = String(body.clientType ?? "Individual").trim() || "Individual";
    const notes = body.notes ? String(body.notes).trim() : null;

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Client full name is required (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (phone.length < 6) {
      return NextResponse.json(
        { error: "A valid phone number is required." },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        userId: auth.user.id,
        fullName,
        phone,
        email,
        address,
        clientType,
        notes,
      },
      include: {
        _count: { select: { cases: true } },
      },
    });

    return NextResponse.json({ client }, { status: 201 });
  } catch (err) {
    console.error("Create client error:", err);
    return NextResponse.json(
      { error: "Failed to create client." },
      { status: 500 }
    );
  }
}


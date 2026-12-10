import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const client = await prisma.client.findFirst({
    where: { id, userId: auth.user.id },
    include: {
      cases: {
        orderBy: { filingDate: "desc" },
        include: {
          _count: { select: { hearings: true, documents: true, tasks: true } },
        },
      },
    },
  });

  if (!client) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  return NextResponse.json({ client });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const existing = await prisma.client.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  try {
    const body = await req.json();
    const fullName =
      body.fullName !== undefined ? String(body.fullName).trim() : existing.fullName;
    const phone =
      body.phone !== undefined ? String(body.phone).trim() : existing.phone;

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Client full name is required." },
        { status: 400 }
      );
    }
    if (phone.length < 6) {
      return NextResponse.json(
        { error: "Valid phone number is required." },
        { status: 400 }
      );
    }

    const updated = await prisma.client.update({
      where: { id: existing.id },
      data: {
        fullName,
        phone,
        email:
          body.email !== undefined
            ? String(body.email).trim() || null
            : existing.email,
        address:
          body.address !== undefined
            ? String(body.address).trim() || null
            : existing.address,
        clientType:
          body.clientType !== undefined
            ? String(body.clientType).trim() || "Individual"
            : existing.clientType,
        notes:
          body.notes !== undefined
            ? String(body.notes).trim() || null
            : existing.notes,
      },
      include: { _count: { select: { cases: true } } },
    });

    return NextResponse.json({ client: updated });
  } catch (err) {
    console.error("Update client error:", err);
    return NextResponse.json(
      { error: "Failed to update client." },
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

  const existing = await prisma.client.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  await prisma.client.delete({ where: { id: existing.id } });
  return NextResponse.json({ success: true });
}


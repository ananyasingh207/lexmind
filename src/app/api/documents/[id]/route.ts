import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { deleteStoredFile } from "@/lib/storage";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const document = await prisma.document.findFirst({
    where: { id, userId: auth.user.id },
    select: {
      id: true,
      caseId: true,
      name: true,
      category: true,
      fileName: true,
      mimeType: true,
      fileType: true,
      fileSize: true,
      extractedText: true,
      uploadedAt: true,
      case: {
        select: { id: true, title: true, caseNumber: true },
      },
    },
  });

  if (!document) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  return NextResponse.json({ document });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const existing = await prisma.document.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  await deleteStoredFile(existing.storageKey);
  await prisma.document.delete({ where: { id: existing.id } });

  return NextResponse.json({ success: true });
}


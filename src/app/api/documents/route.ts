import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { extractTextFromBuffer } from "@/lib/pdf";
import { saveUploadedFile, validateUploadedFile } from "@/lib/storage";

export async function GET(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const category = (url.searchParams.get("category") || "").trim();
  const caseId = (url.searchParams.get("caseId") || "").trim();

  const documents = await prisma.document.findMany({
    where: {
      userId: auth.user.id,
      ...(category ? { category } : {}),
      ...(caseId ? { caseId } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q } },
              { fileName: { contains: q } },
              { category: { contains: q } },
              { extractedText: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: { uploadedAt: "desc" },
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
        select: {
          id: true,
          title: true,
          caseNumber: true,
          client: { select: { fullName: true } },
        },
      },
    },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: Request) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const caseId = String(formData.get("caseId") ?? "").trim();
    const category = String(formData.get("category") ?? "Other").trim() || "Other";
    const nameInput = String(formData.get("name") ?? "").trim();

    if (!caseId) {
      return NextResponse.json(
        { error: "Please select an associated case." },
        { status: 400 }
      );
    }

    const caseRecord = await prisma.case.findFirst({
      where: { id: caseId, userId: auth.user.id },
    });
    if (!caseRecord) {
      return NextResponse.json(
        { error: "Associated case not found." },
        { status: 404 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a file to upload." },
        { status: 400 }
      );
    }

    const validation = validateUploadedFile(file.name, file.type, file.size);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const extractedText = await extractTextFromBuffer(buffer, validation.fileType);
    const storageKey = await saveUploadedFile(auth.user.id, file.name, buffer);

    const docName =
      nameInput || file.name.replace(/\.[^/.]+$/, "") || "Uploaded Document";

    const document = await prisma.document.create({
      data: {
        userId: auth.user.id,
        caseId: caseRecord.id,
        name: docName,
        category,
        fileName: file.name,
        storageKey,
        mimeType: file.type || "application/octet-stream",
        fileType: validation.fileType,
        fileSize: file.size,
        extractedText,
      },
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
          select: {
            id: true,
            title: true,
            caseNumber: true,
            client: { select: { fullName: true } },
          },
        },
      },
    });

    return NextResponse.json({ document }, { status: 201 });
  } catch (err) {
    console.error("Upload document error:", err);
    return NextResponse.json(
      { error: "Failed to upload and extract document." },
      { status: 500 }
    );
  }
}


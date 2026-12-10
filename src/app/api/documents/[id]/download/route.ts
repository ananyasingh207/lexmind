import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiUser } from "@/lib/auth";
import { readStoredFile, sanitizeFilename } from "@/lib/storage";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiUser();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const doc = await prisma.document.findFirst({
    where: { id, userId: auth.user.id },
  });
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const url = new URL(req.url);
  const inline = url.searchParams.get("inline") === "1";
  const safeName = sanitizeFilename(doc.fileName);

  try {
    const fileBuffer = await readStoredFile(doc.storageKey);
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType || "application/octet-stream",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    // Fallback if seeded file was moved: serve extracted text safely as txt
    const fallbackName = safeName.replace(/\.[^/.]+$/, "") + ".txt";
    return new NextResponse(doc.extractedText || "No text available.", {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${fallbackName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
}


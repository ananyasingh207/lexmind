import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_FILE_EXTENSIONS = new Map<
  string,
  { fileType: "PDF" | "TXT" | "DOCX"; mimes: string[] }
>([
  [".pdf", { fileType: "PDF", mimes: ["application/pdf"] }],
  [".txt", { fileType: "TXT", mimes: ["text/plain", "application/octet-stream"] }],
  [
    ".docx",
    {
      fileType: "DOCX",
      mimes: [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/zip",
        "application/octet-stream",
      ],
    },
  ],
]);

export function getUploadsRoot(): string {
  return path.resolve(process.cwd(), "uploads");
}

export function sanitizeFilename(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_");
  return base.slice(0, 100) || "document";
}

export function validateUploadedFile(
  fileName: string,
  mimeType: string,
  size: number
): { ok: true; fileType: "PDF" | "TXT" | "DOCX"; ext: string } | { ok: false; error: string } {
  if (!fileName || size <= 0) {
    return { ok: false, error: "Please select a non-empty file to upload." };
  }
  if (size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      ok: false,
      error: "File exceeds the 10 MB maximum upload size limit.",
    };
  }

  const ext = path.extname(fileName).toLowerCase();
  const entry = ALLOWED_FILE_EXTENSIONS.get(ext);
  if (!entry) {
    return {
      ok: false,
      error: "Unsupported file format. Please upload a PDF, TXT, or DOCX file.",
    };
  }

  if (mimeType && !entry.mimes.includes(mimeType) && !mimeType.startsWith("text/")) {
    // Allow browsers that report empty or generic octet-stream, reject obvious mismatches like image/png
    if (mimeType !== "application/octet-stream") {
      return {
        ok: false,
        error: `Invalid MIME type (${mimeType}) for ${entry.fileType} file.`,
      };
    }
  }

  return { ok: true, fileType: entry.fileType, ext };
}

export function resolveSafeStoragePath(storageKey: string): string {
  const root = getUploadsRoot();
  const resolved = path.resolve(root, storageKey);
  if (!resolved.startsWith(root + path.sep) && resolved !== root) {
    throw new Error("Invalid file storage key");
  }
  return resolved;
}

export async function saveUploadedFile(
  userId: string,
  originalFileName: string,
  buffer: Buffer
): Promise<string> {
  const safeUser = userId.replace(/[^a-zA-Z0-9_-]/g, "");
  const uniquePrefix = crypto.randomUUID();
  const safeName = sanitizeFilename(originalFileName);
  const storageKey = path.posix.join(safeUser, `${uniquePrefix}-${safeName}`);
  const absolutePath = resolveSafeStoragePath(storageKey);

  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, buffer);
  return storageKey;
}

export async function readStoredFile(storageKey: string): Promise<Buffer> {
  const absolutePath = resolveSafeStoragePath(storageKey);
  return fs.readFile(absolutePath);
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  try {
    const absolutePath = resolveSafeStoragePath(storageKey);
    await fs.unlink(absolutePath);
  } catch {
    // Ignore if file already missing on disk
  }
}


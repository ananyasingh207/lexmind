import zlib from "zlib";

/**
 * Lightweight local text extraction for TXT, PDF (via unpdf), and DOCX (pure Node ZIP/XML).
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: "PDF" | "TXT" | "DOCX"
): Promise<string> {
  if (fileType === "TXT") {
    return normalizeExtractedText(buffer.toString("utf8"));
  }

  if (fileType === "PDF") {
    try {
      const { extractText } = await import("unpdf");
      const { text } = await extractText(new Uint8Array(buffer), {
        mergePages: true,
      });
      const cleaned = normalizeExtractedText(
        Array.isArray(text) ? text.join("\n\n") : String(text || "")
      );
      if (cleaned.length > 0) return cleaned;
    } catch (err) {
      console.error("PDF extraction warning:", err);
    }
    return "No machine-readable text could be extracted from this PDF (it may be scanned or image-based).";
  }

  if (fileType === "DOCX") {
    try {
      const xml = extractFileFromZip(buffer, "word/document.xml");
      if (xml) {
        const plain = xml
          .replace(/<\/w:p>/g, "\n")
          .replace(/<\/w:tr>/g, "\n")
          .replace(/<w:tab\/>/g, " ")
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'");
        const cleaned = normalizeExtractedText(plain);
        if (cleaned.length > 0) return cleaned;
      }
    } catch (err) {
      console.error("DOCX extraction warning:", err);
    }
    return "Unable to extract readable text from this DOCX file.";
  }

  return "";
}

function normalizeExtractedText(input: string): string {
  return input
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Minimal pure-Node ZIP local header reader to extract a specific entry (e.g., word/document.xml).
 */
function extractFileFromZip(zipBuffer: Buffer, targetPath: string): string | null {
  let offset = 0;
  while (offset + 30 <= zipBuffer.length) {
    // Local file header signature: 0x04034b50
    if (zipBuffer.readUInt32LE(offset) !== 0x04034b50) {
      break;
    }
    const flags = zipBuffer.readUInt16LE(offset + 6);
    const compression = zipBuffer.readUInt16LE(offset + 8);
    let compressedSize = zipBuffer.readUInt32LE(offset + 18);
    const fileNameLen = zipBuffer.readUInt16LE(offset + 26);
    const extraLen = zipBuffer.readUInt16LE(offset + 28);

    const nameStart = offset + 30;
    const dataStart = nameStart + fileNameLen + extraLen;
    if (dataStart > zipBuffer.length) break;

    const entryName = zipBuffer.toString("utf8", nameStart, nameStart + fileNameLen);

    // If bit 3 (data descriptor) is set and compressedSize is 0, find next signature
    if ((flags & 0x08) !== 0 && compressedSize === 0) {
      const nextSig = zipBuffer.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04]), dataStart);
      const centralSig = zipBuffer.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]), dataStart);
      const endPos =
        nextSig !== -1 && (centralSig === -1 || nextSig < centralSig)
          ? nextSig
          : centralSig;
      if (endPos === -1) break;
      // Strip optional 12/16 byte data descriptor if matched
      compressedSize = Math.max(0, endPos - dataStart);
    }

    const dataEnd = dataStart + compressedSize;
    if (dataEnd > zipBuffer.length) break;

    if (entryName === targetPath) {
      const slice = zipBuffer.subarray(dataStart, dataEnd);
      if (compression === 0) {
        return slice.toString("utf8");
      }
      if (compression === 8) {
        try {
          return zlib.inflateRawSync(slice).toString("utf8");
        } catch {
          return null;
        }
      }
      return null;
    }

    offset = dataEnd;
    // Skip optional data descriptor if present
    if ((flags & 0x08) !== 0 && offset + 4 <= zipBuffer.length) {
      if (zipBuffer.readUInt32LE(offset) === 0x08074b50) {
        offset += 16;
      }
    }
  }
  return null;
}


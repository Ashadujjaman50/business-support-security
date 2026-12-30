import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { queryOne } from "@/lib/db";

const MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!Array.isArray(segments) || segments.length === 0) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const safeSegments = segments.map((s) => path.basename(s || ""));
  if (
    safeSegments.some(
      (s, idx) => !s || s === "." || s === ".." || s !== segments[idx]
    )
  ) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
  const filePath = path.resolve(uploadsRoot, ...safeSegments);
  if (!filePath.startsWith(uploadsRoot + path.sep)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const storageKey = safeSegments.join("/");
  const ext = path.extname(filePath).toLowerCase();
  const fallbackContentType = MIME_MAP[ext] || "application/octet-stream";

  try {
    const fileBuffer = await fs.readFile(filePath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": fallbackContentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    try {
      const blob = await queryOne<{
        mime_type: string;
        data: Buffer | Uint8Array;
      }>(
        "SELECT mime_type, data FROM media_blobs WHERE storage_key = $1 LIMIT 1",
        [storageKey]
      );
      if (blob?.data) {
        const buf = Buffer.from(blob.data);
        return new NextResponse(buf, {
          status: 200,
          headers: {
            "Content-Type": blob.mime_type || fallbackContentType,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch {
      // Fall through to 404
    }
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}

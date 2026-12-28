import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { uploadMediaFile } from "@/lib/storage";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const rows = await query<{ url: string; [key: string]: unknown }>(
    "SELECT * FROM media_assets ORDER BY created_at DESC"
  );
  const media = rows.map((item) => ({
    ...item,
    url:
      typeof item.url === "string" && item.url.startsWith("/uploads/")
        ? item.url.replace("/uploads/", "/api/v1/media/file/")
        : item.url,
  }));
  return NextResponse.json({ media });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "");
    const folder = String(formData.get("folder") || "banners").replace(
      /[^a-z0-9_-]/gi,
      ""
    );

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided" },
        { status: 400 }
      );
    }

    const stored = await uploadMediaFile(file, folder || "general");
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO media_assets (id, filename, url, alt_text, folder, mime_type, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        id,
        stored.filename,
        stored.url,
        altText || stored.filename,
        folder || "general",
        stored.mimeType,
        stored.sizeBytes,
      ]
    );

    return NextResponse.json({ ok: true, asset: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 400 }
    );
  }
}

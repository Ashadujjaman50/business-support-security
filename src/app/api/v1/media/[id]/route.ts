import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const body = (await req.json().catch(() => ({}))) as { filename?: string };
  const nextName = String(body.filename || "").trim();
  if (!nextName || nextName.length > 160) {
    return NextResponse.json(
      { error: "Please enter a valid image name (1–160 chars)." },
      { status: 400 }
    );
  }

  const rows = await query(
    "UPDATE media_assets SET filename = $1 WHERE id = $2 RETURNING *",
    [nextName, id]
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "Media not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, asset: rows[0] });
}

const DEFAULT_MEDIA_IDS = new Set(["media-hero", "media-advisory", "media-logo"]);
const DEFAULT_MEDIA_URLS = new Set([
  "/images/hero-riyadh.jpg",
  "/images/advisory-office.jpg",
  "/images/logo.jpg",
]);

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const rows = await query<{ url: string }>(
    "SELECT url FROM media_assets WHERE id = $1 LIMIT 1",
    [id]
  );
  const rawUrl = rows[0]?.url || "";

  if (DEFAULT_MEDIA_IDS.has(id) || DEFAULT_MEDIA_URLS.has(rawUrl)) {
    return NextResponse.json(
      { error: "Default image cannot be deleted." },
      { status: 400 }
    );
  }

  await query("DELETE FROM media_assets WHERE id = $1", [id]);
  let relPath = "";
  if (rawUrl.startsWith("/api/v1/media/file/")) {
    relPath = rawUrl.slice("/api/v1/media/file/".length);
  } else if (rawUrl.startsWith("/uploads/")) {
    relPath = rawUrl.slice("/uploads/".length);
  }

  if (relPath) {
    const segments = relPath
      .split("/")
      .map((s) => path.basename(s))
      .filter((s) => s && s !== "." && s !== "..");
    if (segments.length > 0) {
      const storageKey = segments.join("/");
      await query("DELETE FROM media_blobs WHERE storage_key = $1", [storageKey]).catch(() => {});
      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
      const targetFile = path.resolve(uploadsRoot, ...segments);
      if (targetFile.startsWith(uploadsRoot + path.sep)) {
        await fs.unlink(targetFile).catch(() => {});
      }
    }
  }

  return NextResponse.json({ ok: true });
}

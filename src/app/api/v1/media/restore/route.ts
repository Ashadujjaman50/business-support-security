import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";

const DEFAULT_MEDIA = [
  {
    id: "media-hero",
    filename: "hero-riyadh.jpg",
    url: "/images/hero-riyadh.jpg",
    alt: "Riyadh Kingdom Centre Skyline at Twilight",
    folder: "banners",
    mime: "image/jpeg",
    size: 668065,
  },
  {
    id: "media-advisory",
    filename: "advisory-office.jpg",
    url: "/images/advisory-office.jpg",
    alt: "Business Support and Security Riyadh Advisory Meeting",
    folder: "office",
    mime: "image/jpeg",
    size: 617118,
  },
  {
    id: "media-logo",
    filename: "logo.jpg",
    url: "/images/logo.jpg",
    alt: "Business Support and Security BS Logo",
    folder: "branding",
    mime: "image/jpeg",
    size: 42000,
  },
];

export async function POST() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let restored = 0;
  for (const m of DEFAULT_MEDIA) {
    const rows = await query<{ id: string }>(
      `INSERT INTO media_assets (id, filename, url, alt_text, folder, mime_type, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      [m.id, m.filename, m.url, m.alt, m.folder, m.mime, m.size]
    );
    if (rows.length > 0) {
      restored += 1;
    }
  }

  return NextResponse.json({ ok: true, restored });
}

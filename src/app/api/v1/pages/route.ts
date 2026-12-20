import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllPages, getPublishedPages } from "@/lib/cms";
import { pageInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const pages = await getAllPages();
    return NextResponse.json({ pages });
  }
  const pages = await getPublishedPages();
  return NextResponse.json({ pages });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = pageInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid page data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO pages (
        id, slug, template, is_published, title_i18n, subtitle_i18n, hero_image, cta_label_i18n, cta_href, sections_i18n
      ) VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb, $7, $8::jsonb, $9, $10::jsonb)
      RETURNING *`,
      [
        id,
        d.slug,
        d.template,
        d.isPublished,
        JSON.stringify(d.title),
        JSON.stringify(d.subtitle),
        d.heroImage,
        JSON.stringify(d.ctaLabel),
        d.ctaHref,
        JSON.stringify(d.sections),
      ]
    );
    return NextResponse.json({ ok: true, page: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create page error:", err);
    return NextResponse.json(
      { error: "Failed to create page (slug may already exist)." },
      { status: 500 }
    );
  }
}

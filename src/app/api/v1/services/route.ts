import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllServices, getPublishedServices } from "@/lib/cms";
import { serviceInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const services = await getAllServices();
    return NextResponse.json({ services });
  }
  const services = await getPublishedServices();
  return NextResponse.json({ services });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = serviceInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service data" },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const id = crypto.randomUUID();
    const rows = await query(
      `INSERT INTO services (
        id, slug, number_label, category, sort_order, is_published,
        authorities, timeline_i18n, title_i18n, short_desc_i18n, full_desc_i18n, bullets_i18n
      ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb)
      RETURNING *`,
      [
        id,
        d.slug,
        d.numberLabel,
        d.category,
        d.sortOrder,
        d.isPublished,
        JSON.stringify(d.authorities),
        JSON.stringify(d.timeline),
        JSON.stringify(d.title),
        JSON.stringify(d.shortDesc),
        JSON.stringify(d.fullDesc || d.shortDesc),
        JSON.stringify(d.bullets),
      ]
    );
    return NextResponse.json({ ok: true, service: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create service error:", err);
    return NextResponse.json(
      { error: "Failed to create service (slug may already exist)." },
      { status: 500 }
    );
  }
}

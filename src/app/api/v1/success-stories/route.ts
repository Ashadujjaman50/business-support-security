import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { getAllSuccessStories, getPublishedSuccessStories } from "@/lib/cms";
import { successStoryInputSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "1";
  if (all) {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const stories = await getAllSuccessStories();
    return NextResponse.json({ stories });
  }
  const stories = await getPublishedSuccessStories();
  return NextResponse.json({ stories });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = successStoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid success story data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const id = crypto.randomUUID();
  try {
    const rows = await query(
      `INSERT INTO success_stories
       (id, slug, client_name, company_name, sector, location, cover_image, timeline, sort_order, is_featured, is_published, title_i18n, challenge_i18n, solution_i18n, outcome_i18n, metrics_json)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14::jsonb, $15::jsonb, $16::jsonb)
       RETURNING *`,
      [
        id,
        d.slug,
        d.clientName,
        d.companyName,
        d.sector,
        d.location,
        d.coverImage,
        d.timeline,
        d.sortOrder,
        d.isFeatured,
        d.isPublished,
        JSON.stringify(d.title),
        JSON.stringify(d.challenge),
        JSON.stringify(d.solution),
        JSON.stringify(d.outcome),
        JSON.stringify(d.metrics),
      ]
    );
    return NextResponse.json({ ok: true, story: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create success story error:", err);
    return NextResponse.json(
      { error: "Could not create success story (slug may already exist)" },
      { status: 409 }
    );
  }
}

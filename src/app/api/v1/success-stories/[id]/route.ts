import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { successStoryInputSchema } from "@/lib/validation";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await req.json();
  const parsed = successStoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid success story data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const rows = await query(
      `UPDATE success_stories
       SET slug = $1, client_name = $2, company_name = $3, sector = $4, location = $5,
           cover_image = $6, timeline = $7, sort_order = $8, is_featured = $9, is_published = $10,
           title_i18n = $11::jsonb, challenge_i18n = $12::jsonb, solution_i18n = $13::jsonb,
           outcome_i18n = $14::jsonb, metrics_json = $15::jsonb, updated_at = NOW()
       WHERE id = $16
       RETURNING *`,
      [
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
        id,
      ]
    );
    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Success story not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, story: rows[0] });
  } catch (err) {
    console.error("Update success story error:", err);
    return NextResponse.json(
      { error: "Could not update success story (slug may already exist)" },
      { status: 409 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  await query("DELETE FROM success_stories WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

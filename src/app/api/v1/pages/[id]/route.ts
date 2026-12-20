import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { pageInputSchema } from "@/lib/validation";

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
  const parsed = pageInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid page data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE pages SET
      slug = $1,
      template = $2,
      is_published = $3,
      title_i18n = $4::jsonb,
      subtitle_i18n = $5::jsonb,
      hero_image = $6,
      cta_label_i18n = $7::jsonb,
      cta_href = $8,
      sections_i18n = $9::jsonb,
      updated_at = NOW()
     WHERE id = $10 RETURNING *`,
    [
      d.slug,
      d.template,
      d.isPublished,
      JSON.stringify(d.title),
      JSON.stringify(d.subtitle),
      d.heroImage,
      JSON.stringify(d.ctaLabel),
      d.ctaHref,
      JSON.stringify(d.sections),
      id,
    ]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "Page not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, page: rows[0] });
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
  await query("DELETE FROM pages WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

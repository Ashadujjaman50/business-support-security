import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { serviceInputSchema } from "@/lib/validation";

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
  const parsed = serviceInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid service data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE services SET
      slug = $1,
      number_label = $2,
      category = $3,
      sort_order = $4,
      is_published = $5,
      authorities = $6::jsonb,
      timeline_i18n = $7::jsonb,
      title_i18n = $8::jsonb,
      short_desc_i18n = $9::jsonb,
      full_desc_i18n = $10::jsonb,
      bullets_i18n = $11::jsonb,
      updated_at = NOW()
     WHERE id = $12 RETURNING *`,
    [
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
      id,
    ]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, service: rows[0] });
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
  await query("DELETE FROM services WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

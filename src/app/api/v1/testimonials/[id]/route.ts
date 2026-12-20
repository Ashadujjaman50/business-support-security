import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { testimonialInputSchema } from "@/lib/validation";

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
  const parsed = testimonialInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid testimonial data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE testimonials SET client_name = $1, company_or_country = $2, rating = $3,
     is_featured = $4, is_published = $5, quote_i18n = $6::jsonb, updated_at = NOW()
     WHERE id = $7 RETURNING *`,
    [
      d.clientName,
      d.companyOrCountry,
      d.rating,
      d.isFeatured,
      d.isPublished,
      JSON.stringify(d.quote),
      id,
    ]
  );
  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Testimonial not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, testimonial: rows[0] });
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
  await query("DELETE FROM testimonials WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { faqInputSchema } from "@/lib/validation";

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
  const parsed = faqInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid FAQ data" }, { status: 400 });
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE faqs SET category = $1, sort_order = $2, is_published = $3,
     question_i18n = $4::jsonb, answer_i18n = $5::jsonb, updated_at = NOW()
     WHERE id = $6 RETURNING *`,
    [
      d.category,
      d.sortOrder,
      d.isPublished,
      JSON.stringify(d.question),
      JSON.stringify(d.answer),
      id,
    ]
  );
  if (rows.length === 0) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, faq: rows[0] });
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
  await query("DELETE FROM faqs WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

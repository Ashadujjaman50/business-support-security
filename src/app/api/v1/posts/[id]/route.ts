import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { postInputSchema } from "@/lib/validation";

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
  const parsed = postInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid post data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE posts SET
      slug = $1,
      category = $2,
      cover_image = $3,
      is_published = $4,
      title_i18n = $5::jsonb,
      excerpt_i18n = $6::jsonb,
      content_i18n = $7::jsonb,
      seo_meta = $8::jsonb,
      updated_at = NOW()
     WHERE id = $9 RETURNING *`,
    [
      d.slug,
      d.category,
      d.coverImage,
      d.isPublished,
      JSON.stringify(d.title),
      JSON.stringify(d.excerpt),
      JSON.stringify(d.content),
      JSON.stringify({
        title: `${d.title.en} | Business Support and Security`,
        description: d.excerpt.en,
      }),
      id,
    ]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true, post: rows[0] });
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
  await query("DELETE FROM posts WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

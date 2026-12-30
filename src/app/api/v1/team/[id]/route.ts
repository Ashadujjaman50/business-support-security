import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { teamMemberInputSchema } from "@/lib/validation";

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
  const parsed = teamMemberInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid team member data" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const rows = await query(
    `UPDATE team_members
     SET name = $1, department = $2, photo_url = $3, email = $4, phone = $5,
         linkedin_url = $6, sort_order = $7, is_featured = $8, is_published = $9,
         role_i18n = $10::jsonb, bio_i18n = $11::jsonb, updated_at = NOW()
     WHERE id = $12
     RETURNING *`,
    [
      d.name,
      d.department,
      d.photoUrl,
      d.email,
      d.phone,
      d.linkedinUrl,
      d.sortOrder,
      d.isFeatured,
      d.isPublished,
      JSON.stringify(d.role),
      JSON.stringify(d.bio),
      id,
    ]
  );
  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Team member not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true, member: rows[0] });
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
  await query("DELETE FROM team_members WHERE id = $1", [id]);
  return NextResponse.json({ ok: true });
}

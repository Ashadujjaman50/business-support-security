import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "MODERATOR"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === session.userId) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active Super Admin account." },
      { status: 400 }
    );
  }

  const body = await req.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const rows = await query(
    `UPDATE users SET
      is_active = COALESCE($1, is_active),
      role = COALESCE($2, role),
      updated_at = NOW()
     WHERE id = $3
     RETURNING id, name, email, role, is_active, last_login_at, created_at`,
    [parsed.data.isActive ?? null, parsed.data.role ?? null, id]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await logActivity(
    session,
    "UPDATE_USER",
    "user",
    id,
    `Updated team member (${JSON.stringify(parsed.data)})`
  );

  return NextResponse.json({ ok: true, user: rows[0] });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === session.userId) {
    return NextResponse.json(
      { error: "Cannot delete your own account." },
      { status: 400 }
    );
  }

  await query("DELETE FROM users WHERE id = $1", [id]);
  await logActivity(session, "DELETE_USER", "user", id, "Removed team member");
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { isProtectedEnvAdmin } from "@/lib/env-admin";

const updateUserSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  password: z.string().min(6).optional(),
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
  if (await isProtectedEnvAdmin(id)) {
    return NextResponse.json(
      {
        error:
          "The primary .env Super Admin account is protected and can only be changed via the .env file.",
      },
      { status: 403 }
    );
  }
  if (id === session.userId) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active Super Admin account." },
      { status: 400 }
    );
  }

  const body = await req.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update payload" },
      { status: 400 }
    );
  }

  const nextEmail = parsed.data.email?.toLowerCase();
  if (nextEmail) {
    const dup = await queryOne(
      "SELECT id FROM users WHERE LOWER(email) = $1 AND id <> $2",
      [nextEmail, id]
    );
    if (dup) {
      return NextResponse.json(
        { error: "Another user with this email already exists." },
        { status: 400 }
      );
    }
  }

  const nextHash = parsed.data.password
    ? await bcrypt.hash(parsed.data.password, 10)
    : null;

  const rows = await query(
    `UPDATE users SET
      name = COALESCE($1, name),
      email = COALESCE($2, email),
      password_hash = COALESCE($3, password_hash),
      is_active = COALESCE($4, is_active),
      role = COALESCE($5, role),
      updated_at = NOW()
     WHERE id = $6
     RETURNING id, name, email, role, is_active, last_login_at, created_at`,
    [
      parsed.data.name ?? null,
      nextEmail ?? null,
      nextHash,
      parsed.data.isActive ?? null,
      parsed.data.role ?? null,
      id,
    ]
  );

  if (rows.length === 0) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await logActivity(
    session,
    "UPDATE_USER",
    "user",
    id,
    `Updated team member (${JSON.stringify({
      name: parsed.data.name,
      email: nextEmail,
      role: parsed.data.role,
      isActive: parsed.data.isActive,
      passwordChanged: Boolean(parsed.data.password),
    })})`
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
  if (await isProtectedEnvAdmin(id)) {
    return NextResponse.json(
      {
        error:
          "The primary .env Super Admin account cannot be deleted. Manage it from the .env file.",
      },
      { status: 403 }
    );
  }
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

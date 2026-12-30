import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { query, queryOne } from "@/lib/db";
import { getAdminSession } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { getEnvAdminConfig, getProtectedEnvAdminId } from "@/lib/env-admin";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "MODERATOR"]).default("MODERATOR"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await query<{
    id: string;
    name: string;
    email: string;
    role: string;
    is_active: boolean;
    last_login_at: string | null;
    created_at: string;
  }>(
    "SELECT id, name, email, role, is_active, last_login_at, created_at FROM users ORDER BY created_at ASC"
  );
  const envAdminId = await getProtectedEnvAdminId();
  const { email: envEmail } = getEnvAdminConfig();
  const users = rows.map((u) => ({
    ...u,
    is_env_admin:
      u.id === envAdminId || u.email.toLowerCase() === envEmail,
  }));
  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admin can add team members." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid user details" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await queryOne("SELECT id FROM users WHERE email = $1", [
      email,
    ]);
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 400 }
      );
    }

    const id = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const rows = await query(
      `INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       RETURNING id, name, email, role, is_active, last_login_at, created_at`,
      [id, parsed.data.name, email, passwordHash, parsed.data.role]
    );

    await logActivity(
      session,
      "CREATE_USER",
      "user",
      id,
      `Added ${parsed.data.role}: ${parsed.data.name} (${email})`
    );

    return NextResponse.json({ ok: true, user: rows[0] }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Failed to create team member." },
      { status: 500 }
    );
  }
}

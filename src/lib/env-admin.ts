import crypto from "crypto";
import bcrypt from "bcryptjs";
import { rawQuery } from "./db";

export function getEnvAdminConfig() {
  return {
    name: process.env.ADMIN_NAME?.trim() || "Super Admin",
    email: (
      process.env.ADMIN_EMAIL?.trim() || "admin@businesssupport.sa"
    ).toLowerCase(),
    password: process.env.ADMIN_PASSWORD?.trim() || "ChangeMe123!",
  };
}

export async function getProtectedEnvAdminId(): Promise<string | null> {
  const settingRows = await rawQuery<{ value: unknown }>(
    "SELECT value FROM site_settings WHERE key = 'env_root_admin_id' LIMIT 1"
  );
  const storedId =
    typeof settingRows[0]?.value === "string" ? settingRows[0].value : null;
  if (storedId) {
    const exists = await rawQuery<{ id: string }>(
      "SELECT id FROM users WHERE id = $1 LIMIT 1",
      [storedId]
    );
    if (exists[0]?.id) return exists[0].id;
  }

  const { email } = getEnvAdminConfig();
  const byEmail = await rawQuery<{ id: string }>(
    "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
    [email]
  );
  if (byEmail[0]?.id) return byEmail[0].id;

  return null;
}

export async function isProtectedEnvAdmin(userId: string): Promise<boolean> {
  const protectedId = await getProtectedEnvAdminId();
  if (protectedId && protectedId === userId) return true;

  const { email } = getEnvAdminConfig();
  const rows = await rawQuery<{ email: string }>(
    "SELECT email FROM users WHERE id = $1 LIMIT 1",
    [userId]
  );
  return Boolean(rows[0]?.email && rows[0].email.toLowerCase() === email);
}

export async function syncEnvSuperAdmin(): Promise<void> {
  const { name, email, password } = getEnvAdminConfig();

  // 1. Locate existing primary .env Super Admin (by stored ID, then by email)
  let rootId = await getProtectedEnvAdminId();

  if (!rootId) {
    const newId = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    await rawQuery(
      `INSERT INTO users (id, name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'SUPER_ADMIN', TRUE)
       ON CONFLICT (email) DO NOTHING`,
      [newId, name, email, passwordHash]
    );
    const created = await rawQuery<{ id: string }>(
      "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [email]
    );
    rootId = created[0]?.id || newId;
  } else {
    const rows = await rawQuery<{
      id: string;
      name: string;
      email: string;
      password_hash: string;
      role: string;
      is_active: boolean;
    }>(
      "SELECT id, name, email, password_hash, role, is_active FROM users WHERE id = $1 LIMIT 1",
      [rootId]
    );
    const current = rows[0];
    if (current) {
      const passwordMatches = await bcrypt
        .compare(password, current.password_hash)
        .catch(() => false);
      const needsUpdate =
        current.name !== name ||
        current.email.toLowerCase() !== email ||
        current.role !== "SUPER_ADMIN" ||
        !current.is_active ||
        !passwordMatches;

      if (needsUpdate) {
        const nextHash = passwordMatches
          ? current.password_hash
          : await bcrypt.hash(password, 10);
        await rawQuery(
          `UPDATE users
           SET name = $1,
               email = $2,
               password_hash = $3,
               role = 'SUPER_ADMIN',
               is_active = TRUE,
               updated_at = NOW()
           WHERE id = $4`,
          [name, email, nextHash, rootId]
        );
      }
    }
  }

  await rawQuery(
    `INSERT INTO site_settings (key, value)
     VALUES ('env_root_admin_id', $1::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
    [JSON.stringify(rootId)]
  );
}

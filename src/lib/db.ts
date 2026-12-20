import fs from "fs";
import path from "path";
import { Pool } from "pg";
import type { PGlite } from "@electric-sql/pglite";

type DbEngine =
  | { kind: "pg"; pool: Pool }
  | { kind: "pglite"; client: PGlite };

const globalForDb = globalThis as unknown as {
  __bsDbEngine?: DbEngine;
  __bsDbInitPromise?: Promise<void>;
};

function loadSchemaSql(): string {
  const candidates = [
    path.join(process.cwd(), "db", "schema.sql"),
    path.join(__dirname, "..", "..", "db", "schema.sql"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p, "utf8");
    }
  }
  throw new Error(`schema.sql not found (cwd=${process.cwd()})`);
}

function hasPgConfig(): boolean {
  return Boolean(
    process.env.DATABASE_URL?.trim() ||
      (process.env.PGHOST?.trim() && process.env.PGDATABASE?.trim())
  );
}

async function createEngine(): Promise<DbEngine> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    const pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      connectionTimeoutMillis: 8000,
    });
    return { kind: "pg", pool };
  }

  if (process.env.PGHOST?.trim() && process.env.PGDATABASE?.trim()) {
    const pool = new Pool({
      host: process.env.PGHOST.trim(),
      port: Number(process.env.PGPORT || 5432),
      user: process.env.PGUSER?.trim(),
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE.trim(),
      max: 10,
      connectionTimeoutMillis: 8000,
    });
    return { kind: "pg", pool };
  }

  // Zero-config embedded PostgreSQL for local development when DATABASE_URL is unset
  const dataDir = path.join(process.cwd(), ".data", "pgdata");
  fs.mkdirSync(dataDir, { recursive: true });
  const dynamicImport = new Function("m", "return import(m)") as (
    m: string
  ) => Promise<{ PGlite: new (dir: string) => PGlite }>;
  const { PGlite: PGliteCtor } = await dynamicImport("@electric-sql/pglite");
  const client = new PGliteCtor(dataDir);
  await client.waitReady;
  return { kind: "pglite", client };
}

async function getEngine(): Promise<DbEngine> {
  if (!globalForDb.__bsDbEngine) {
    globalForDb.__bsDbEngine = await createEngine();
  }
  return globalForDb.__bsDbEngine;
}

export async function execDDL(sql: string): Promise<void> {
  const engine = await getEngine();
  if (engine.kind === "pg") {
    await engine.pool.query(sql);
  } else {
    await engine.client.exec(sql);
  }
}

export async function rawQuery<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const engine = await getEngine();
  if (engine.kind === "pg") {
    const res = await engine.pool.query(sql, params);
    return res.rows as T[];
  }
  const res = await engine.client.query<T>(sql, params);
  return res.rows;
}

export async function ensureDbReady(): Promise<void> {
  if (!globalForDb.__bsDbInitPromise) {
    globalForDb.__bsDbInitPromise = (async () => {
      const schemaSql = loadSchemaSql();
      await execDDL(schemaSql);
      const { seedDatabaseIfEmpty } = await import("./seed");
      await seedDatabaseIfEmpty();
    })().catch((err) => {
      globalForDb.__bsDbInitPromise = undefined;
      globalForDb.__bsDbEngine = undefined;
      throw err;
    });
  }
  return globalForDb.__bsDbInitPromise;
}

export async function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  await ensureDbReady();
  return rawQuery<T>(sql, params);
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export function getDatabaseMode(): "postgresql" | "pglite-local" {
  return hasPgConfig() ? "postgresql" : "pglite-local";
}

import { NextResponse } from "next/server";
import { ensureDbReady, getDatabaseMode } from "@/lib/db";

export async function GET() {
  try {
    await ensureDbReady();
    return NextResponse.json({
      ok: true,
      database: getDatabaseMode(),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        database: getDatabaseMode(),
        hasDatabaseUrl: Boolean(process.env.DATABASE_URL?.trim()),
        hasPgHost: Boolean(process.env.PGHOST?.trim()),
        error: message,
      },
      { status: 500 }
    );
  }
}

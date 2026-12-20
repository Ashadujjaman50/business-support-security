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
    return NextResponse.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 }
    );
  }
}

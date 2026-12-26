import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getAdminSession, isAdminOrSuper } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isAdminOrSuper(session.role)) {
    const logs = await query(
      "SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 150"
    );
    return NextResponse.json({ logs });
  }

  const logs = await query(
    "SELECT * FROM activity_logs WHERE actor_id = $1 ORDER BY created_at DESC LIMIT 100",
    [session.userId]
  );
  return NextResponse.json({ logs });
}

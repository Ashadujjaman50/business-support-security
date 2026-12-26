import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { ensureDbReady, getDatabaseMode } from "@/lib/db";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { isFacebookMessengerEnabled } from "@/lib/facebook";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  await ensureDbReady();
  const { tab } = await searchParams;
  return (
    <AdminDashboardClient
      user={session}
      dbMode={getDatabaseMode()}
      initialTab={tab}
      fbMessengerEnabled={isFacebookMessengerEnabled()}
    />
  );
}

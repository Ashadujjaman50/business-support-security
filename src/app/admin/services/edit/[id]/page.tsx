import React from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { ensureDbReady, getDatabaseMode } from "@/lib/db";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { isFacebookMessengerEnabled } from "@/lib/facebook";

export const dynamic = "force-dynamic";

export default async function AdminServicesEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  await ensureDbReady();
  const { id } = await params;
  return (
    <AdminDashboardClient
      user={session}
      dbMode={getDatabaseMode()}
      initialTab="services"
      initialServiceAction="edit"
      initialEditServiceId={id}
      fbMessengerEnabled={isFacebookMessengerEnabled()}
    />
  );
}

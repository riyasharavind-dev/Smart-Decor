import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminSession } from "@/lib/supabase/server";

export default async function AdminProtectedLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { email } = await requireAdminSession();

  return <AdminShell adminEmail={email}>{children}</AdminShell>;
}

import { redirect } from "next/navigation";

import { DashboardClient } from "@/components/dashboard-client";
import { getSession } from "@/lib/auth";
import { getExpenses } from "@/lib/storage";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getSession();
  if (!user) redirect("/login");

  const initialData = await getExpenses(user.id, { page: 1, pageSize: 6 });
  return <DashboardClient user={user} initialData={initialData} />;
}

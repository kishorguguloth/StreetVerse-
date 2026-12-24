import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import Dashboard from "@/components/Dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { claims } } = await supabase.auth.getClaims();
  if (!claims?.sub) redirect("/login?next=/dashboard");
  return <Dashboard />;
}

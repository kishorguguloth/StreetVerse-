import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

import VirtualWorld from "@/components/VirtualWorld";

export default async function WorldPage() {
  const supabase = await createClient();
  const { data: { claims } } = await supabase.auth.getClaims();
  if (!claims?.sub) redirect("/login?next=/world");
  return <VirtualWorld />;
}

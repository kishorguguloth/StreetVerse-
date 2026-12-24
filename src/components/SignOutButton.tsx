"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    const { error } = await createClient().auth.signOut();
    if (error) {
      setBusy(false);
      window.alert(error.message);
      return;
    }
    router.replace("/");
    router.refresh();
  }
  return <button type="button" className="nav-item" disabled={busy} onClick={signOut}>{busy ? "Signing out..." : "↪ Sign out"}</button>;
}

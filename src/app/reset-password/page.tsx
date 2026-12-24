"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== confirm) {
      setMessage("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
      setMessage("Password updated successfully. You can now sign in.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to reset password. Request a new link.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Choose a new password</h1>
        {!done && <form className="auth-form" onSubmit={submit}>
          <div className="form-group"><label htmlFor="password">New password</label><input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          <div className="form-group"><label htmlFor="confirm">Confirm password</label><input id="confirm" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={(event) => setConfirm(event.target.value)} /></div>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Updating..." : "Update password"}</button>
        </form>}
        {message && <p className="auth-message" role="status">{message}</p>}
        <Link href="/login">Back to login</Link>
      </section>
    </main>
  );
}

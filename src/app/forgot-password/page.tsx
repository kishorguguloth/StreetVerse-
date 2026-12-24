"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setMessage("If an account exists for this email, a password reset link has been sent.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to request password reset.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Reset your password</h1>
        <p>Enter your account email to receive a reset link.</p>
        <form className="auth-form" onSubmit={submit}>
          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? "Sending..." : "Send reset link"}</button>
          {message && <p className="auth-message" role="status">{message}</p>}
        </form>
        <Link href="/login">Back to login</Link>
      </section>
    </main>
  );
}

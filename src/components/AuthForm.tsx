
"use client";

import { useState } from "react";
import Link from "next/link";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);

    if (isSignup) {
      const password = data.get("password");
      const confirmPassword = data.get("confirmPassword");

      if (password !== confirmPassword) {
        setMessage("Your passwords do not match.");
        return;
      }
    }

    setMessage(
      isSignup
        ? "Registration UI is working! Account creation will be enabled when we connect the backend."
        : "Login UI is working! Authentication will be enabled when we connect the backend."
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-background-glow"></div>

      <div className="auth-top-bar">
  <Link href="/" className="auth-brand">
    <span className="brand-icon">S</span>
    <span>
      streetverse<span className="brand-dot">.</span>
    </span>
  </Link>

  <Link href="/" className="auth-close" aria-label="Close login page">
    ×
  </Link>
</div>
      <section className="auth-card">
        <div className="auth-card-heading">
          <div className="auth-symbol">
            {isSignup ? "✦" : "↗"}
          </div>

          <span className="section-label">
            {isSignup ? "JOIN THE COMMUNITY" : "WELCOME BACK"}
          </span>

          <h1>
            {isSignup ? "Create your account." : "Welcome back."}
          </h1>

          <p>
            {isSignup
              ? "Your virtual world starts with one account."
              : "Your street is waiting for you. Sign in to continue."}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <>
              <div className="form-group">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="Choose a username"
                  autoComplete="username"
                  minLength={3}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          {isSignup && (
            <>
              <div className="form-group">
                <label htmlFor="profession">Profession</label>
                <input
                  id="profession"
                  name="profession"
                  type="text"
                  placeholder="e.g. DevOps Engineer"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  type="text"
                  placeholder="e.g. Your company"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <div className="label-row">
              <label htmlFor="password">Password</label>

              {!isSignup && (
                <Link href="/forgot-password" className="forgot-link">
                  Forgot password?
                </Link>
              )}
            </div>

            <div className="password-wrapper">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete={
                  isSignup ? "new-password" : "current-password"
                }
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {isSignup && (
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm password</label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password again"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
          )}

          {isSignup && (
            <label className="terms-row">
              <input type="checkbox" name="terms" required />
              <span>
                I agree to the StreetVerse terms and privacy policy.
              </span>
            </label>
          )}

          <button type="submit" className="auth-submit">
            {isSignup ? "Create account" : "Sign in"}
            <span>↗</span>
          </button>

          {message && (
            <p className="auth-message" role="status">
              {message}
            </p>
          )}
        </form>

        <div className="auth-switch">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link href="/login">Log in</Link>
            </>
          ) : (
            <>
              New to StreetVerse?{" "}
              <Link href="/signup">Create an account</Link>
            </>
          )}
        </div>
      </section>

      <p className="auth-footer">
        MEET BEYOND THE SCREEN · © 2026 STREETVERSE
      </p>
    </main>
  );
}

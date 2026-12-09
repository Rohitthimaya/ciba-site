"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function signInDestination(next) {
  if (!next?.startsWith("/")) return "/";
  const origin = window.location.origin;
  try {
    const url = new URL(next, origin);
    return url.origin === origin && !url.pathname.startsWith("//") ? url.pathname + url.search + url.hash : "/";
  } catch {
    return "/";
  }
}

export default function LoginClient() {
  const router = useRouter();
  const params = useSearchParams();
  const setup = params.get("setup") === "1";
  const errorParam = params.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("password");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(
    errorParam === "unauthorized"
      ? "Your account is not authorized for admin access."
      : "",
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !(
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      )
    ) {
      setError(
        "Supabase is not configured. Copy admin/.env.example to admin/.env.local and add your keys.",
      );
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      if (mode === "magic") {
        const { error: err } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            shouldCreateUser: false,
          },
        });
        if (err) throw err;
        setMessage("Check your email for the magic link.");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (err) throw err;
        router.replace(signInDestination(params.get("next")));
        router.refresh();
      }
    } catch (err) {
      setError(err.code === "invalid_credentials"
        ? "That email and password did not match. Try again or use an email sign-in link."
        : "We couldn't sign you in right now. Try again or contact your CIBA admin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-brand">
        <div className="login-brand__identity">
          <svg className="workspace-mark" aria-hidden="true" viewBox="0 0 69 70">
            <path d="M1 69 44 1h18L18 69z" />
            <path d="m41 56 13-22 14 22z" />
          </svg>
          <strong>CIBA Admin</strong>
        </div>
        <div className="login-brand__copy">
          <p>TRU Generator</p>
          <p>Manage the calendar, programs and registrations in one place.</p>
        </div>
      </div>
      <main className="login-panel">
        <div className="login-card">
          <h1>Sign in to CIBA Admin</h1>
          <p>{mode === "magic" ? "Enter your email to receive a sign-in link." : "Use your staff account to access the workspace."}</p>

          {setup && (
            <div className="alert alert--info">
              Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>admin/.env.local</code>.
            </div>
          )}
          {error && <div className="alert alert--error" role="alert">{error}</div>}
          {message && <div className="alert alert--ok" role="status">{message}</div>}

          <form className="form" onSubmit={onSubmit}>
            <label>
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </label>
            {mode === "password" && (
              <div className="login-password">
                <label>
                  Password
                  <input
                    id="staff-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                </label>
                <button type="button" className="btn btn--ghost btn--sm" aria-controls="staff-password" onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? "Hide password" : "Show password"}
                </button>
              </div>
            )}
            <div className="form__actions">
              <button className="btn btn--primary" type="submit" disabled={loading}>
                {loading ? "Please wait…" : mode === "magic" ? "Email me a link" : "Sign in"}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={loading}
                onClick={() => {
                  setMode(mode === "password" ? "magic" : "password");
                  setShowPassword(false);
                  setError("");
                  setMessage("");
                }}
              >
                {mode === "password" ? "Use an email link instead" : "Use password instead"}
              </button>
            </div>
          </form>
          <p className="login-help">Need access or a password reset? Contact your CIBA admin.</p>
        </div>
      </main>
    </div>
  );
}

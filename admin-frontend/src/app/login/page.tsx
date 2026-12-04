"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function EyeIcon({ off }: { off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6">
      {off ? (
        <>
          <path d="M3 3l18 18" />
          <path d="M10.6 10.6A3 3 0 0012 15a3 3 0 002.4-4.4" />
          <path d="M9.9 5.1A10.6 10.6 0 0112 5c5 0 9.3 3.1 11 7.5a11.3 11.3 0 01-4.1 4.9" />
          <path d="M6.1 6.6A11.4 11.4 0 001 12.5C2.7 16.9 7 20 12 20c1.5 0 2.9-.3 4.2-.8" />
        </>
      ) : (
        <>
          <path d="M1 12.5C2.7 8.1 7 5 12 5s9.3 3.1 11 7.5C21.3 16.9 17 20 12 20S2.7 16.9 1 12.5z" />
          <circle cx="12" cy="12.5" r="3" />
        </>
      )}
    </svg>
  );
}

export default function AdminLoginPage() {
  const { setAuth, user, ready } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const readyToSubmit = email.trim().length > 0 && password.length > 0;

  useEffect(() => {
    if (ready && user?.role === "ROLE_ADMIN") router.replace("/");
  }, [ready, user, router]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = await api.login(email, password);
      if (auth.role !== "ROLE_ADMIN") {
        throw new Error("Admin access required");
      }
      setAuth(auth);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="va-login">
      <form onSubmit={onSubmit}>
        <label className="va-field">
          <span>
            Email <em>*</em>
          </span>
          <input
            className="va-input"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label className="va-field">
          <span>
            Password <em>*</em>
          </span>
          <span className="va-pass">
            <input
              className="va-input"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)}>
              <EyeIcon off={showPassword} />
            </button>
          </span>
        </label>
        {error ? <p className="va-error">{error}</p> : null}
        <button type="submit" className="va-btn" style={{ width: "100%", marginTop: 8 }} disabled={!readyToSubmit || loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}

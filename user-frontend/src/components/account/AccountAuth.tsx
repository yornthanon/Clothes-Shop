"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { saveProfile } from "@/lib/account-store";
import { useAuth } from "@/lib/auth";
import "./account-auth.css";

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

export function AccountAuth({ tab }: { tab: "login" | "join" }) {
  const { setAuth, user, ready } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [remember, setRemember] = useState(false);
  const [mailList, setMailList] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const loginReady = email.trim().length > 0 && password.length > 0;
  const joinReady =
    firstName.trim().length > 0 && lastName.trim().length > 0 && email.trim().length > 0 && password.length >= 6;

  useEffect(() => {
    if (ready && user) router.replace("/account");
  }, [ready, user, router]);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = await api.login(email, password);
      setAuth(auth);
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function onJoin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = await api.register(email, password, `${firstName.trim()} ${lastName.trim()}`.trim());
      setAuth(auth);
      saveProfile(auth.userId, { firstName: firstName.trim(), lastName: lastName.trim(), notify: mailList });
      router.push("/account");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="aa">
      <h1>My account</h1>
      <div className="aa-card">
        <div className="aa-tabs" role="tablist">
          <Link href="/login" className={tab === "login" ? "is-on" : ""} role="tab" aria-selected={tab === "login"}>
            Login
          </Link>
          <Link href="/register" className={tab === "join" ? "is-on" : ""} role="tab" aria-selected={tab === "join"}>
            Join Us
          </Link>
        </div>

        {tab === "login" ? (
          <form onSubmit={onLogin}>
            <label className="aa-field">
              <span>
                Email <em>*</em>
              </span>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="aa-field">
              <span>
                Password <em>*</em>
              </span>
              <span className="aa-pass">
                <input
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
            <label className="aa-check">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Remember me on this computer</span>
            </label>
            {error ? <p className="aa-error">{error}</p> : null}
            <button type="submit" className="aa-submit" disabled={!loginReady || loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
            <p className="aa-legal">
              By continuing, I confirm that I have read and accept the <Link href="/shop">Terms and Conditions</Link> and the{" "}
              <Link href="/shop">Privacy Policy</Link>.
            </p>
            <button
              type="button"
              className="aa-forgot"
              onClick={() => setNotice("Password reset is not enabled yet. Try logging in, or create an account.")}
            >
              Forgotten your password?
            </button>
            {notice ? <p className="aa-note">{notice}</p> : null}
          </form>
        ) : (
          <form onSubmit={onJoin}>
            <label className="aa-field">
              <span>
                First name <em>*</em>
              </span>
              <input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </label>
            <label className="aa-field">
              <span>
                Last name <em>*</em>
              </span>
              <input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </label>
            <label className="aa-field">
              <span>
                Email <em>*</em>
              </span>
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <label className="aa-field">
              <span>
                Password <em>*</em>
              </span>
              <span className="aa-pass">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  required
                />
                <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((v) => !v)}>
                  <EyeIcon off={showPassword} />
                </button>
              </span>
            </label>
            <label className="aa-check">
              <input type="checkbox" checked={mailList} onChange={(e) => setMailList(e.target.checked)} />
              <span>Add me to the VANNA mailing list</span>
            </label>
            <p className="aa-legal">
              By continuing, I confirm that I have read and accept the <Link href="/shop">Terms and Conditions</Link> and the{" "}
              <Link href="/shop">Privacy Policy</Link>.
            </p>
            {error ? <p className="aa-error">{error}</p> : null}
            <button type="submit" className="aa-submit" disabled={!joinReady || loading}>
              {loading ? "Creating..." : "Create account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

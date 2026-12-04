"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { saveProfile } from "@/lib/account-store";
import { useAuth } from "@/lib/auth";
import { CambodiaFlag } from "./CambodiaFlag";
import "./account-menu.css";

type View = "menu" | "login" | "join" | "forgot";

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

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="acct-field">
      <span>
        {label} <em>*</em>
      </span>
      {children}
    </label>
  );
}

export function AccountMenu({ onOpen }: { onOpen?: () => void }) {
  const { user, logout, setAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>("menu");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [mailList, setMailList] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  function close() {
    setOpen(false);
    setView("menu");
    setError("");
    setNotice("");
    setShowPassword(false);
  }

  function showMenu() {
    onOpen?.();
    setOpen(true);
    if (view !== "menu" && open) return;
    if (!open) setView("menu");
  }

  useEffect(() => {
    if (!open) return;
    function onDoc(event: MouseEvent) {
      if (!ref.current?.contains(event.target as Node)) close();
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const auth = await api.login(email, password);
      setAuth(auth);
      close();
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
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      const auth = await api.register(email, password, fullName);
      setAuth(auth);
      saveProfile(auth.userId, { firstName: firstName.trim(), lastName: lastName.trim(), notify: mailList });
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create account");
    } finally {
      setLoading(false);
    }
  }

  const loginReady = email.trim().length > 0 && password.length > 0;
  const joinReady =
    firstName.trim().length > 0 &&
    lastName.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 6;

  return (
    <div
      className="acct"
      ref={ref}
      onMouseEnter={() => {
        onOpen?.();
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (view === "menu") close();
      }}
    >
      <button
        type="button"
        className="acct-hit"
        aria-label="My account"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => (open ? close() : showMenu())}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="12" cy="8" r="3.4" />
          <path d="M5.2 19.5c1.2-3.2 3.8-4.8 6.8-4.8s5.6 1.6 6.8 4.8" />
        </svg>
      </button>
      {open ? (
        <div className={`acct-panel ${view !== "menu" ? "is-form" : ""}`} role="dialog" aria-label="Account">
          {view === "menu" ? (
            <>
              <Link href={user ? "/account" : "/login"} className="acct-link" onClick={close}>
                My Account
              </Link>
              <Link href="/shop" className="acct-link" onClick={close}>
                Returns
              </Link>
              <Link href="/login" className="acct-link" onClick={close}>
                Contact Us
              </Link>
              <Link href="/account/wishlist" className="acct-link" onClick={close}>
                Wishlist
              </Link>
              <div className="acct-lang">
                <span>Language</span>
                <span className="acct-lang-val">
                  KH
                  <CambodiaFlag className="acct-flag" />
                </span>
              </div>
              <div className="acct-cta">
                {user ? (
                  <button type="button" className="acct-btn solid" onClick={() => { logout(); close(); }}>
                    Logout
                  </button>
                ) : (
                  <>
                    <button type="button" className="acct-btn solid" onClick={() => { setView("login"); setError(""); }}>
                      Login
                    </button>
                    <button type="button" className="acct-btn ghost" onClick={() => { setView("join"); setError(""); }}>
                      Join us
                    </button>
                  </>
                )}
              </div>
            </>
          ) : null}

          {view === "login" ? (
            <form className="acct-form" onSubmit={onLogin}>
              <div className="acct-form-head">
                <button type="button" className="acct-back" aria-label="Back" onClick={() => setView("menu")}>
                  ‹
                </button>
                <h2>Login</h2>
              </div>
              <Field label="Email">
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              <Field label="Password">
                <span className="acct-pass">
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
              </Field>
              {error ? <p className="acct-error">{error}</p> : null}
              <button type="submit" className="acct-btn solid wide" disabled={!loginReady || loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
              <button type="button" className="acct-forgot" onClick={() => { setView("forgot"); setNotice(""); }}>
                Forgotten your password?
              </button>
            </form>
          ) : null}

          {view === "join" ? (
            <form className="acct-form" onSubmit={onJoin}>
              <div className="acct-form-head">
                <button type="button" className="acct-back" aria-label="Back" onClick={() => setView("menu")}>
                  ‹
                </button>
                <h2>Join Us</h2>
              </div>
              <Field label="First name">
                <input placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </Field>
              <Field label="Last name">
                <input placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              </Field>
              <Field label="Email">
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              <Field label="Password">
                <span className="acct-pass">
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
              </Field>
              <label className="acct-check">
                <input type="checkbox" checked={mailList} onChange={(e) => setMailList(e.target.checked)} />
                <span>Add me to the VANNA mailing list</span>
              </label>
              <p className="acct-legal">
                By continuing, I confirm that I have read and accept the{" "}
                <Link href="/shop">Terms and Conditions</Link> and the <Link href="/shop">Privacy Policy</Link>.
              </p>
              {error ? <p className="acct-error">{error}</p> : null}
              <button type="submit" className="acct-btn solid wide" disabled={!joinReady || loading}>
                {loading ? "Creating..." : "Create account"}
              </button>
            </form>
          ) : null}

          {view === "forgot" ? (
            <form
              className="acct-form"
              onSubmit={(event) => {
                event.preventDefault();
                setNotice("Password reset is not enabled yet. Try logging in, or create an account.");
              }}
            >
              <div className="acct-form-head">
                <button type="button" className="acct-back" aria-label="Back" onClick={() => setView("login")}>
                  ‹
                </button>
                <h2>Reset password</h2>
              </div>
              <Field label="Email">
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              {notice ? <p className="acct-note">{notice}</p> : null}
              <button type="submit" className="acct-btn solid wide" disabled={!email.trim()}>
                Continue
              </button>
            </form>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

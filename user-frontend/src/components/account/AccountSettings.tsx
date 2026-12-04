"use client";

import { FormEvent, useEffect, useState } from "react";
import { AccountShell } from "./AccountShell";
import { loadProfile, saveProfile, type AccountProfile } from "@/lib/account-store";
import { useAuth } from "@/lib/auth";

const NOTIFY_COPY = "Yes, I'm all in. Let me know about the latest drops and exclusive offers just for me.";

function Pencil() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M4 20l4.2-.8L20 7.4 16.6 4 4.8 15.8 4 20z" />
    </svg>
  );
}

export function AccountSettings() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<AccountProfile>({ firstName: "", lastName: "", notify: true });
  const [edit, setEdit] = useState<"personal" | "notify" | null>(null);
  const [draft, setDraft] = useState(profile);

  useEffect(() => {
    if (!user) return;
    const next = loadProfile(user.userId, user.fullName);
    setProfile(next);
    setDraft(next);
  }, [user]);

  function open(kind: "personal" | "notify") {
    setDraft(profile);
    setEdit(kind);
  }

  function onSave(event: FormEvent) {
    event.preventDefault();
    if (!user) return;
    const next = { ...profile, ...draft };
    setProfile(next);
    saveProfile(user.userId, next);
    setEdit(null);
  }

  return (
    <AccountShell>
      <h1 className="ad-title" style={{ fontSize: 42, marginBottom: 22 }}>
        Account Settings
      </h1>
      <div className="ad-settings">
        <section className="ad-block">
          <div className="ad-block-head">
            <h2>Personal Details</h2>
            <button type="button" className="ad-edit" aria-label="Edit personal details" onClick={() => open("personal")}>
              <Pencil />
            </button>
          </div>
          <p>
            <strong>First Name</strong> {profile.firstName}
          </p>
          <p>
            <strong>Last Name</strong> {profile.lastName}
          </p>
        </section>
        <section className="ad-block">
          <div className="ad-block-head">
            <h2>Email & Password</h2>
          </div>
          <p>
            <strong>Email</strong> {user?.email}
          </p>
          <p>
            <strong>Password</strong> ••••••••••••
          </p>
        </section>
        <section className="ad-block">
          <div className="ad-block-head">
            <h2>Email Notifications</h2>
            <button type="button" className="ad-edit" aria-label="Edit email notifications" onClick={() => open("notify")}>
              <Pencil />
            </button>
          </div>
          <p>
            {profile.notify ? NOTIFY_COPY : "No marketing emails for now."}
          </p>
        </section>
      </div>

      {edit ? (
        <div className="ad-modal" role="dialog" aria-label="Edit settings">
          <form className="ad-modal-card" onSubmit={onSave}>
            <div className="ad-modal-head">
              <h2>{edit === "personal" ? "Personal Details" : "Email Notifications"}</h2>
              <button type="button" aria-label="Close" onClick={() => setEdit(null)}>
                ×
              </button>
            </div>
            {edit === "personal" ? (
              <>
                <label>
                  <span>First name</span>
                  <input className="ad-input" value={draft.firstName} onChange={(e) => setDraft({ ...draft, firstName: e.target.value })} />
                </label>
                <label>
                  <span>Last name</span>
                  <input className="ad-input" value={draft.lastName} onChange={(e) => setDraft({ ...draft, lastName: e.target.value })} />
                </label>
              </>
            ) : (
              <label className="aa-check" style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <input type="checkbox" checked={draft.notify} onChange={(e) => setDraft({ ...draft, notify: e.target.checked })} />
                <span>{NOTIFY_COPY}</span>
              </label>
            )}
            <button type="submit" className="ad-save">
              Save changes
            </button>
          </form>
        </div>
      ) : null}
    </AccountShell>
  );
}

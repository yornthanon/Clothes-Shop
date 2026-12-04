"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const FIELDS = [
  ["storeName", "Store name"],
  ["currency", "Currency"],
  ["country", "Country"],
  ["supportEmail", "Support email"],
  ["promoBar", "Promo bar"],
  ["shippingNote", "Shipping note"],
  ["taxNote", "Tax note"],
] as const;

export default function SettingsPage() {
  const { token } = useAuth();
  const [form, setForm] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .settings(token)
      .then(setForm)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load settings"));
  }, [token]);

  async function onSave(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      setForm(await api.saveSettings(token, form));
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save settings");
    }
  }

  return (
    <div>
      <h1 className="va-title">Settings</h1>
      <p className="va-sub">Store identity, shipping, and support</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onSave} style={{ maxWidth: 640 }}>
        {FIELDS.map(([key, label]) => (
          <label key={key} className="va-field">
            <span>{label}</span>
            {key.endsWith("Note") || key === "promoBar" ? (
              <textarea className="va-area" value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            ) : (
              <input className="va-input" value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            )}
          </label>
        ))}
        {saved ? <p className="va-muted">Saved.</p> : null}
        <button type="submit" className="va-btn">
          Save settings
        </button>
      </form>
    </div>
  );
}

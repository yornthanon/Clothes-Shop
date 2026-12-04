"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Promotion } from "@/lib/types";

const empty = {
  code: "",
  name: "",
  percentOff: 20,
  minOrder: 0,
  startsOn: "",
  endsOn: "",
  active: true,
};

export default function PromotionsPage() {
  const { token } = useAuth();
  const [list, setList] = useState<Promotion[]>([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  async function load() {
    if (!token) return;
    setList(await api.promotions(token));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load promotions"));
  }, [token]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      await api.createPromotion(token, {
        ...form,
        percentOff: Number(form.percentOff),
        minOrder: Number(form.minOrder || 0),
        startsOn: form.startsOn || null,
        endsOn: form.endsOn || null,
      });
      setForm(empty);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save promotion");
    }
  }

  async function toggle(promo: Promotion) {
    if (!token) return;
    await api.updatePromotion(token, promo.id, { ...promo, active: !promo.active });
    await load();
  }

  async function remove(id: number) {
    if (!token || !confirm("Delete this promotion?")) return;
    await api.deletePromotion(token, id);
    await load();
  }

  return (
    <div>
      <h1 className="va-title">Promotions</h1>
      <p className="va-sub">Sale codes, member offers, and shipping thresholds</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onCreate} className="va-item" style={{ display: "grid", gap: 12, marginBottom: 24 }}>
        <div className="va-form-row" style={{ marginBottom: 0 }}>
          <label className="va-field">
            <span>Code</span>
            <input className="va-input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          </label>
          <label className="va-field">
            <span>Name</span>
            <input className="va-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
          <label className="va-field">
            <span>% off</span>
            <input className="va-input" type="number" min={0} max={90} value={form.percentOff} onChange={(e) => setForm({ ...form, percentOff: Number(e.target.value) })} />
          </label>
        </div>
        <div className="va-form-row" style={{ marginBottom: 0 }}>
          <label className="va-field">
            <span>Min order</span>
            <input className="va-input" type="number" min={0} value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} />
          </label>
          <label className="va-field">
            <span>Starts</span>
            <input className="va-input" type="date" value={form.startsOn} onChange={(e) => setForm({ ...form, startsOn: e.target.value })} />
          </label>
          <label className="va-field">
            <span>Ends</span>
            <input className="va-input" type="date" value={form.endsOn} onChange={(e) => setForm({ ...form, endsOn: e.target.value })} />
          </label>
        </div>
        <label className="va-check">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          Active
        </label>
        <button type="submit" className="va-btn" style={{ width: "fit-content" }}>
          Add promotion
        </button>
      </form>
      <div className="va-list">
        {list.map((promo) => (
          <article key={promo.id} className="va-item">
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>
                {promo.code} · {promo.name}
              </p>
              <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                {promo.percentOff}% off · min ${Number(promo.minOrder || 0).toFixed(0)} · {promo.startsOn || "now"} – {promo.endsOn || "open"}
              </p>
            </div>
            <div>
              <span className="va-pill">{promo.active ? "Active" : "Off"}</span>
              <button type="button" className="va-btn va-btn-ghost" style={{ marginLeft: 12 }} onClick={() => toggle(promo)}>
                {promo.active ? "Turn off" : "Turn on"}
              </button>
              <button type="button" className="va-btn va-btn-danger" style={{ marginLeft: 12 }} onClick={() => remove(promo.id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

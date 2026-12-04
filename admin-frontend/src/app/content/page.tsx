"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ContentBlock } from "@/lib/types";

const SLOTS = ["PROMO_BAR", "HERO", "TILE_1", "TILE_2", "TILE_3", "FOOTER"];

export default function ContentPage() {
  const { token } = useAuth();
  const [list, setList] = useState<ContentBlock[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    slot: "HERO",
    title: "",
    body: "",
    imageUrl: "",
    ctaLabel: "Shop now",
    ctaHref: "/shop",
    active: true,
  });

  async function load() {
    if (!token) return;
    setList(await api.content(token));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load content"));
  }, [token]);

  async function onSave(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      const existing = list.find((item) => item.slot === form.slot);
      if (existing) await api.updateContent(token, existing.id, form);
      else await api.createContent(token, form);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save content");
    }
  }

  function edit(block: ContentBlock) {
    setForm({
      slot: block.slot,
      title: block.title || "",
      body: block.body || "",
      imageUrl: block.imageUrl || "",
      ctaLabel: block.ctaLabel || "",
      ctaHref: block.ctaHref || "",
      active: block.active,
    });
  }

  return (
    <div>
      <h1 className="va-title">Content</h1>
      <p className="va-sub">Homepage promo bar, hero, and campaign tiles</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onSave} className="va-item" style={{ display: "grid", gap: 12, marginBottom: 24 }}>
        <div className="va-form-row" style={{ marginBottom: 0 }}>
          <label className="va-field">
            <span>Slot</span>
            <select className="va-select" value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })}>
              {SLOTS.map((slot) => (
                <option key={slot}>{slot}</option>
              ))}
            </select>
          </label>
          <label className="va-field">
            <span>Title</span>
            <input className="va-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </label>
          <label className="va-field">
            <span>CTA label</span>
            <input className="va-input" value={form.ctaLabel} onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })} />
          </label>
        </div>
        <label className="va-field">
          <span>Body</span>
          <textarea className="va-area" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
        </label>
        <div className="va-form-row" style={{ marginBottom: 0 }}>
          <label className="va-field">
            <span>Image URL</span>
            <input className="va-input" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
          </label>
          <label className="va-field">
            <span>CTA link</span>
            <input className="va-input" value={form.ctaHref} onChange={(e) => setForm({ ...form, ctaHref: e.target.value })} />
          </label>
        </div>
        <label className="va-check">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
          Active
        </label>
        <button type="submit" className="va-btn" style={{ width: "fit-content" }}>
          Save block
        </button>
      </form>
      <div className="va-list">
        {list.map((block) => (
          <article key={block.id} className="va-item">
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>
                {block.slot} · {block.title}
              </p>
              <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                {block.body}
              </p>
            </div>
            <div>
              <span className="va-pill">{block.active ? "Live" : "Off"}</span>
              <button type="button" className="va-btn va-btn-ghost" style={{ marginLeft: 12 }} onClick={() => edit(block)}>
                Edit
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

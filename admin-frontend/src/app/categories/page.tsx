"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Category } from "@/lib/types";
import { forgetCategories, loadCategories, peekCategories } from "@/lib/admin-cache";

export default function CategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<Category[]>(() => peekCategories() ?? []);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function load(force = false) {
    if (!token) return;
    setCategories(await loadCategories(() => api.categories(token), force));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load"));
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      await api.createCategory(token, { name, description });
      setName("");
      setDescription("");
      forgetCategories();
      await load(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Create failed");
    }
  }

  async function remove(id: number) {
    if (!token || !confirm("Delete category?")) return;
    await api.deleteCategory(token, id);
    forgetCategories();
    await load(true);
  }

  return (
    <div>
      <h1 className="va-title">Categories</h1>
      <p className="va-sub">Group products in the shop</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onSubmit} className="va-form-row">
        <label className="va-field">
          <span>
            Name <em>*</em>
          </span>
          <input className="va-input" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="va-field">
          <span>Description</span>
          <input className="va-input" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <button type="submit" className="va-btn">
          Add
        </button>
      </form>
      <div className="va-list">
        {categories.map((category) => (
          <article key={category.id} className="va-item">
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>{category.name}</p>
              <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                /{category.slug}
              </p>
            </div>
            <button type="button" className="va-btn va-btn-danger" onClick={() => remove(category.id)}>
              Delete
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

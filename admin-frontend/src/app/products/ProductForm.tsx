"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { forgetProducts, loadCategories, peekCategories } from "@/lib/admin-cache";
import type { Category, Product } from "@/lib/types";

export function ProductForm({ product }: { product?: Product }) {
  const { token } = useAuth();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(() => peekCategories() ?? []);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: product?.name || "",
    slug: product?.slug || "",
    description: product?.description || "",
    price: product ? String(product.price) : "",
    imageUrl: product?.imageUrl || "",
    gender: product?.gender || "UNISEX",
    categoryId: product ? String(product.categoryId) : "",
    featured: product?.featured || false,
    active: product?.active ?? true,
    variantsText: product?.variants?.length
      ? product.variants.map((v) => `${v.size},${v.color},${v.stock}`).join("\n")
      : "M,Black,10",
  });

  useEffect(() => {
    if (!token) return;
    loadCategories(() => api.categories(token)).then((cats) => {
      setCategories(cats);
      if (!form.categoryId && cats[0]) {
        setForm((prev) => ({ ...prev, categoryId: String(cats[0].id) }));
      }
    });
  }, [token]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const variants = form.variantsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [size, color, stock] = line.split(",").map((part) => part.trim());
          return { size, color, stock: Number(stock || 0) };
        });

      const body = {
        name: form.name,
        slug: form.slug || undefined,
        description: form.description,
        price: Number(form.price),
        imageUrl: form.imageUrl,
        gender: form.gender,
        categoryId: Number(form.categoryId),
        featured: form.featured,
        active: form.active,
        variants,
      };

      if (product) {
        await api.updateProduct(token, product.id, body);
      } else {
        await api.createProduct(token, body);
      }
      forgetProducts();
      router.push("/products");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} style={{ maxWidth: 640 }}>
      <label className="va-field">
        <span>
          Name <em>*</em>
        </span>
        <input className="va-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
      </label>
      <label className="va-field">
        <span>Slug</span>
        <input className="va-input" value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} />
      </label>
      <label className="va-field">
        <span>
          Description <em>*</em>
        </span>
        <textarea className="va-area" value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} required />
      </label>
      <label className="va-field">
        <span>
          Price <em>*</em>
        </span>
        <input className="va-input" value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} required />
      </label>
      <label className="va-field">
        <span>
          Image URL <em>*</em>
        </span>
        <input className="va-input" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} required />
      </label>
      <label className="va-field">
        <span>Gender</span>
        <select className="va-select" value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}>
          {["MEN", "WOMEN", "KIDS", "UNISEX"].map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>
      <label className="va-field">
        <span>
          Category <em>*</em>
        </span>
        <select className="va-select" value={form.categoryId} onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))} required>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="va-field">
        <span>Variants</span>
        <textarea
          className="va-area"
          placeholder="size,color,stock (one per line)"
          value={form.variantsText}
          onChange={(e) => setForm((p) => ({ ...p, variantsText: e.target.value }))}
        />
      </label>
      <label className="va-check">
        <input type="checkbox" checked={form.featured} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} />
        Featured
      </label>
      <label className="va-check">
        <input type="checkbox" checked={form.active} onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))} />
        Active
      </label>
      {error ? <p className="va-error">{error}</p> : null}
      <button type="submit" className="va-btn" disabled={loading} style={{ marginTop: 12 }}>
        {loading ? "Saving..." : "Save product"}
      </button>
    </form>
  );
}

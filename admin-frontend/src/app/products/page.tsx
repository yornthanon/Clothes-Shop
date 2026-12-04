"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Product } from "@/lib/types";
import { Pager, usePager } from "@/components/Pager";
import { forgetProducts, loadProduct, loadProducts, peekProducts } from "@/lib/admin-cache";

export default function ProductsPage() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>(() => peekProducts() ?? []);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load(force = false) {
    if (!token) return;
    try {
      setProducts(await loadProducts(() => api.products(token), force));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => `${p.name} ${p.categoryName}`.toLowerCase().includes(q));
  }, [products, query]);

  const pager = usePager(filtered);

  useEffect(() => {
    pager.setPage(1);
  }, [query]);

  async function remove(id: number) {
    if (!token || !confirm("Delete this product?")) return;
    await api.deleteProduct(token, id);
    forgetProducts();
    await load(true);
  }

  return (
    <div className="va-page">
      <div className="va-row">
        <div>
          <h1 className="va-title">Products</h1>
          <p className="va-sub">{filtered.length} in catalog</p>
        </div>
        <Link href="/products/new" className="va-btn">
          New product
        </Link>
      </div>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-filters">
        <input className="va-input" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="va-table-wrap va-page-body">
        <table className="va-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Price</th>
              <th>Category</th>
              <th>Active</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {pager.slice.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>${Number(product.price).toFixed(2)}</td>
                <td>{product.categoryName}</td>
                <td>{product.active ? "Yes" : "No"}</td>
                <td className="right">
                  <Link
                    href={`/products/${product.id}`}
                    onMouseEnter={() => {
                      if (token) void loadProduct(product.id, () => api.product(token, product.id));
                    }}
                  >
                    Edit
                  </Link>
                  <button type="button" className="va-btn va-btn-danger" onClick={() => remove(product.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={pager.page} pages={pager.pages} onPrev={pager.prev} onNext={pager.next} />
    </div>
  );
}

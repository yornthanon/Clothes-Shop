"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { InventoryItem } from "@/lib/types";
import { Pager, usePager } from "@/components/Pager";
import { loadInventory, peekInventory, rememberInventory } from "@/lib/admin-cache";

export default function InventoryPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>(() => peekInventory() ?? []);
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    loadInventory(() => api.inventory(token))
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load inventory"));
  }, [token]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (lowOnly && !item.lowStock) return false;
      if (!q) return true;
      return `${item.productName} ${item.size} ${item.color} ${item.category}`.toLowerCase().includes(q);
    });
  }, [items, query, lowOnly]);

  const pager = usePager(visible);

  useEffect(() => {
    pager.setPage(1);
  }, [query, lowOnly]);

  async function saveStock(variantId: number, stock: number) {
    if (!token) return;
    const updated = await api.updateStock(token, variantId, Math.max(0, stock));
    setItems((list) => {
      const next = list.map((item) => (item.variantId === variantId ? updated : item));
      rememberInventory(next);
      return next;
    });
  }

  return (
    <div className="va-page">
      <h1 className="va-title">Inventory</h1>
      <p className="va-sub">
        {visible.length} of {items.length} sizes · {items.filter((i) => i.lowStock).length} low stock
      </p>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-filters">
        <input className="va-input" placeholder="Search product, size, color" value={query} onChange={(e) => setQuery(e.target.value)} />
        <label className="va-check">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low stock only
        </label>
      </div>
      <div className="va-table-wrap va-page-body">
        <table className="va-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Size</th>
              <th>Color</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {pager.slice.map((item) => (
              <tr key={item.variantId}>
                <td>{item.productName}</td>
                <td>{item.category}</td>
                <td>{item.size}</td>
                <td>{item.color}</td>
                <td>
                  <input
                    className="va-stock"
                    type="number"
                    min={0}
                    defaultValue={item.stock}
                    onBlur={(e) => {
                      const next = Number(e.target.value);
                      if (!Number.isNaN(next) && next !== item.stock) saveStock(item.variantId, next);
                    }}
                  />
                  {item.lowStock ? <span className="va-pill warn">Low</span> : null}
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

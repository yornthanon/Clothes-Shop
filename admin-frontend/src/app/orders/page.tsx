"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Order } from "@/lib/types";
import { Pager, usePager } from "@/components/Pager";

const STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

export default function OrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("ALL");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load() {
    if (!token) return;
    setOrders(await api.orders(token));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load orders"));
  }, [token]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (status !== "ALL" && order.status !== status) return false;
      if (!q) return true;
      return `${order.id} ${order.customerEmail} ${order.shippingName}`.toLowerCase().includes(q);
    });
  }, [orders, status, query]);

  const pager = usePager(visible);

  useEffect(() => {
    pager.setPage(1);
  }, [query, status]);

  async function updateStatus(id: number, next: string) {
    if (!token) return;
    await api.updateOrderStatus(token, id, next);
    await load();
  }

  async function startReturn(order: Order) {
    if (!token || !confirm(`Start a return for order #${order.id}?`)) return;
    await api.createReturn(token, { orderId: order.id, reason: "Customer return request" });
    window.location.href = "/returns";
  }

  return (
    <div className="va-page">
      <h1 className="va-title">Orders</h1>
      <p className="va-sub">{visible.length} of {orders.length} orders</p>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-filters">
        <input className="va-input" placeholder="Search email, name, order ID" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="va-select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ALL">All statuses</option>
          {STATUSES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="va-list va-page-body">
        {pager.slice.map((order) => (
          <article key={order.id} className="va-item" style={{ alignItems: "flex-start", display: "block" }}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12 }}>
              <div>
                <p style={{ margin: 0, fontWeight: 700 }}>
                  #{order.id} · {order.customerEmail}
                </p>
                <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                  {new Date(order.createdAt).toLocaleString()} · ${Number(order.totalAmount).toFixed(2)}
                </p>
                <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                  {order.shippingName}, {order.shippingAddress}, {order.shippingCity} {order.shippingPostalCode}, {order.shippingCountry}
                </p>
              </div>
              <div>
                <select className="va-select" style={{ width: 180 }} value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}>
                  {STATUSES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <button type="button" className="va-btn va-btn-ghost" style={{ display: "block", marginTop: 10 }} onClick={() => startReturn(order)}>
                  Start return
                </button>
              </div>
            </div>
            <ul className="va-muted" style={{ margin: "12px 0 0", paddingLeft: 18, fontSize: 14 }}>
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity}× {item.productName} ({item.size}/{item.color})
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <Pager page={pager.page} pages={pager.pages} onPrev={pager.prev} onNext={pager.next} />
    </div>
  );
}

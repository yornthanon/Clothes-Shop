"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AccountCrumb, AccountShell } from "./AccountShell";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Order } from "@/lib/types";

const YEARS = Array.from({ length: 12 }, (_, i) => String(2026 - i));

function inRange(order: Order, value: string) {
  const created = new Date(order.createdAt);
  if (Number.isNaN(created.getTime())) return false;
  const now = new Date();
  if (value === "6") {
    const from = new Date(now);
    from.setMonth(from.getMonth() - 6);
    return created >= from;
  }
  if (value === "12") {
    const from = new Date(now);
    from.setMonth(from.getMonth() - 12);
    return created >= from;
  }
  return created.getFullYear() === Number(value);
}

export function AccountOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [range, setRange] = useState("6");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    api
      .myOrders(token)
      .then(setOrders)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load orders"));
  }, [token]);

  const visible = useMemo(() => orders.filter((order) => inRange(order, range)), [orders, range]);

  return (
    <AccountShell nav={false}>
      <AccountCrumb
        items={[
          { label: "Home", href: "/" },
          { label: "My Account", href: "/account" },
          { label: "Order History" },
        ]}
      />
      <p className="ad-kicker">Order history</p>
      <h1 className="ad-title">My account</h1>
      <label>
        <span className="ad-field-label">Select date</span>
        <select className="ad-select" value={range} onChange={(e) => setRange(e.target.value)} aria-label="Select time period">
          <option value="6">Last six months</option>
          <option value="12">Last twelve months</option>
          {YEARS.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="ad-error">{error}</p> : null}
      {visible.length === 0 ? (
        <div className="ad-empty-row">
          <p className="ad-empty">No orders found for that time period</p>
          <Link href="/account" className="ad-back">
            Return to my account
          </Link>
        </div>
      ) : (
        <>
          <div className="ad-orders">
            {visible.map((order) => (
              <article key={order.id} className="ad-order">
                <p>
                  <strong>Order #{order.id}</strong> · {order.status}
                </p>
                <p className="ad-sub">
                  {new Date(order.createdAt).toLocaleDateString()} · ${Number(order.totalAmount).toFixed(2)}
                </p>
                <ul>
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity}× {item.productName} ({item.size}/{item.color})
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <Link href="/account" className="ad-back">
            Return to my account
          </Link>
        </>
      )}
    </AccountShell>
  );
}

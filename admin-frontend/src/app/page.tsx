"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { loadAnalytics, peekAnalytics } from "@/lib/admin-cache";
import { useAuth } from "@/lib/auth";
import type { Analytics } from "@/lib/types";

export default function DashboardPage() {
  const { token } = useAuth();
  const [data, setData] = useState<Analytics | null>(() => peekAnalytics());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    loadAnalytics(() => api.analytics(token))
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard"));
  }, [token]);

  const cards = data
    ? [
        { label: "Products", value: data.products, href: "/products" },
        { label: "Orders", value: data.orders, href: "/orders" },
        { label: "Revenue", value: `$${Number(data.revenue || 0).toFixed(0)}`, href: "/analytics" },
        { label: "Customers", value: data.customers, href: "/customers" },
        { label: "Low stock", value: data.lowStock, href: "/inventory" },
        { label: "Returns", value: data.pendingReturns, href: "/returns" },
        { label: "Promotions", value: data.activePromos, href: "/promotions" },
        { label: "Staff", value: data.staff, href: "/staff" },
      ]
    : [];

  return (
    <div>
      <h1 className="va-title">Dashboard</h1>
      <p className="va-sub">Live store operations</p>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-stats">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="va-stat">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </Link>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { loadAnalytics, peekAnalytics } from "@/lib/admin-cache";
import { useAuth } from "@/lib/auth";
import type { Analytics } from "@/lib/types";

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [data, setData] = useState<Analytics | null>(() => peekAnalytics());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    loadAnalytics(() => api.analytics(token))
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load analytics"));
  }, [token]);

  const statusEntries = Object.entries(data?.ordersByStatus || {});

  return (
    <div>
      <h1 className="va-title">Analytics</h1>
      <p className="va-sub">Sales, stock risk, and order pipeline</p>
      {error ? <p className="va-error">{error}</p> : null}
      {data ? (
        <>
          <div className="va-stats">
            <div className="va-stat">
              <span>Revenue</span>
              <strong>${Number(data.revenue || 0).toFixed(0)}</strong>
            </div>
            <div className="va-stat">
              <span>Orders</span>
              <strong>{data.orders}</strong>
            </div>
            <div className="va-stat">
              <span>Customers</span>
              <strong>{data.customers}</strong>
            </div>
            <div className="va-stat">
              <span>Low stock</span>
              <strong>{data.lowStock}</strong>
            </div>
          </div>
          <h2 className="va-sub" style={{ marginTop: 32, marginBottom: 12, color: "#191919", fontWeight: 800 }}>
            Orders by status
          </h2>
          <div className="va-list">
            {statusEntries.map(([status, count]) => (
              <article key={status} className="va-item">
                <strong>{status}</strong>
                <span>{count}</span>
              </article>
            ))}
          </div>
        </>
      ) : (
        <p className="va-muted">Loading...</p>
      )}
    </div>
  );
}

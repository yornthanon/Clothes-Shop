"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { ReturnRequest } from "@/lib/types";

const STATUSES = ["REQUESTED", "APPROVED", "RECEIVED", "REFUNDED", "REJECTED"];

export default function ReturnsPage() {
  const { token } = useAuth();
  const [list, setList] = useState<ReturnRequest[]>([]);
  const [orderId, setOrderId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  async function load() {
    if (!token) return;
    setList(await api.returns(token));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load returns"));
  }, [token]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      await api.createReturn(token, { orderId: Number(orderId), reason });
      setOrderId("");
      setReason("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create return");
    }
  }

  async function update(id: number, status: string) {
    if (!token) return;
    const updated = await api.updateReturn(token, id, status);
    setList((items) => items.map((item) => (item.id === updated.id ? updated : item)));
  }

  return (
    <div>
      <h1 className="va-title">Returns</h1>
      <p className="va-sub">Approve, receive, refund, or reject return requests</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onCreate} className="va-form-row">
        <label className="va-field">
          <span>Order ID</span>
          <input className="va-input" value={orderId} onChange={(e) => setOrderId(e.target.value)} required />
        </label>
        <label className="va-field">
          <span>Reason</span>
          <input className="va-input" value={reason} onChange={(e) => setReason(e.target.value)} required />
        </label>
        <button type="submit" className="va-btn">
          Start return
        </button>
      </form>
      <div className="va-list">
        {list.map((item) => (
          <article key={item.id} className="va-item">
            <div>
              <p style={{ margin: 0, fontWeight: 700 }}>
                Return #{item.id} · Order #{item.orderId}
              </p>
              <p className="va-muted" style={{ margin: "4px 0 0", fontSize: 13 }}>
                {item.customerEmail} · {item.reason}
              </p>
            </div>
            <select className="va-select" style={{ width: 180 }} value={item.status} onChange={(e) => update(item.id, e.target.value)}>
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </article>
        ))}
      </div>
    </div>
  );
}

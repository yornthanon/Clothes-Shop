"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Customer } from "@/lib/types";
import { Pager, usePager } from "@/components/Pager";

export default function CustomersPage() {
  const { token } = useAuth();
  const [list, setList] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    api
      .customers(token)
      .then(setList)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load customers"));
  }, [token]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter((c) => !q || `${c.fullName} ${c.email}`.toLowerCase().includes(q));
  }, [list, query]);

  const pager = usePager(visible);

  useEffect(() => {
    pager.setPage(1);
  }, [query]);

  async function toggle(customer: Customer) {
    if (!token) return;
    const updated = await api.updateCustomer(token, customer.id, { enabled: !customer.enabled });
    setList((items) => items.map((item) => (item.id === updated.id ? updated : item)));
  }

  return (
    <div className="va-page">
      <h1 className="va-title">Customers</h1>
      <p className="va-sub">{list.length} member accounts</p>
      {error ? <p className="va-error">{error}</p> : null}
      <div className="va-filters">
        <input className="va-input" placeholder="Search name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="va-table-wrap va-page-body">
        <table className="va-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Joined</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {pager.slice.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.fullName}</td>
                <td>{customer.email}</td>
                <td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : ""}</td>
                <td>{customer.enabled ? "Active" : "Blocked"}</td>
                <td className="right">
                  <button type="button" className={customer.enabled ? "va-btn va-btn-danger" : "va-btn va-btn-ghost"} onClick={() => toggle(customer)}>
                    {customer.enabled ? "Block" : "Unblock"}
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

"use client";

import { FormEvent, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Staff } from "@/lib/types";

const TITLES = ["Admin", "Merchandiser", "Support"];

export default function StaffPage() {
  const { token } = useAuth();
  const [list, setList] = useState<Staff[]>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "", fullName: "", title: "Support" });

  async function load() {
    if (!token) return;
    setList(await api.staff(token));
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : "Failed to load staff"));
  }, [token]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    try {
      await api.createStaff(token, form);
      setForm({ email: "", password: "", fullName: "", title: "Support" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create staff");
    }
  }

  async function update(staff: Staff, patch: { title?: string; enabled?: boolean }) {
    if (!token) return;
    const updated = await api.updateStaff(token, staff.id, patch);
    setList((items) => items.map((item) => (item.id === updated.id ? updated : item)));
  }

  return (
    <div>
      <h1 className="va-title">Staff</h1>
      <p className="va-sub">Admin, merchandiser, and support access</p>
      {error ? <p className="va-error">{error}</p> : null}
      <form onSubmit={onCreate} className="va-form-row" style={{ gridTemplateColumns: "1fr 1fr 1fr 160px auto" }}>
        <label className="va-field">
          <span>Full name</span>
          <input className="va-input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        </label>
        <label className="va-field">
          <span>Email</span>
          <input className="va-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label className="va-field">
          <span>Password</span>
          <input className="va-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={6} required />
        </label>
        <label className="va-field">
          <span>Role</span>
          <select className="va-select" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}>
            {TITLES.map((title) => (
              <option key={title}>{title}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="va-btn">
          Add staff
        </button>
      </form>
      <div className="va-table-wrap">
        <table className="va-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((staff) => (
              <tr key={staff.id}>
                <td>{staff.fullName}</td>
                <td>{staff.email}</td>
                <td>
                  <select className="va-select" style={{ height: 40 }} value={staff.title} onChange={(e) => update(staff, { title: e.target.value })}>
                    {TITLES.map((title) => (
                      <option key={title}>{title}</option>
                    ))}
                  </select>
                </td>
                <td>{staff.enabled ? "Active" : "Disabled"}</td>
                <td className="right">
                  <button type="button" className="va-btn va-btn-ghost" onClick={() => update(staff, { enabled: !staff.enabled })}>
                    {staff.enabled ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

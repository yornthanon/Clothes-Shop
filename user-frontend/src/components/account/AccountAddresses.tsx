"use client";

import { FormEvent, useEffect, useState } from "react";
import { AccountShell } from "./AccountShell";
import {
  COUNTRIES,
  KH_PROVINCES,
  loadAddresses,
  saveAddresses,
  splitName,
  type SavedAddress,
} from "@/lib/account-store";
import { useAuth } from "@/lib/auth";

const empty = (name: string): SavedAddress => {
  const { firstName, lastName } = splitName(name);
  return {
    id: "",
    title: "",
    firstName,
    lastName,
    street: "",
    unit: "",
    city: "",
    postalCode: "",
    state: "Phnom Penh",
    country: "Cambodia",
    phone: "",
    isDefault: false,
  };
};

export function AccountAddresses() {
  const { user } = useAuth();
  const userId = user?.userId ?? 0;
  const [list, setList] = useState<SavedAddress[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<SavedAddress>(() => empty(user?.fullName || ""));

  useEffect(() => {
    if (!userId) return;
    setList(loadAddresses(userId));
  }, [userId]);

  function persist(next: SavedAddress[]) {
    setList(next);
    saveAddresses(userId, next);
  }

  function startAdd() {
    setForm({ ...empty(user?.fullName || ""), isDefault: list.length === 0 });
    setOpen(true);
  }

  function onSave(event: FormEvent) {
    event.preventDefault();
    const id = form.id || `addr_${Date.now()}`;
    const nextItem = { ...form, id };
    let next = form.id ? list.map((item) => (item.id === id ? nextItem : item)) : [...list, nextItem];
    if (nextItem.isDefault) {
      next = next.map((item) => ({ ...item, isDefault: item.id === id }));
    }
    persist(next);
    setOpen(false);
  }

  return (
    <AccountShell>
      <h1 className="ad-title" style={{ fontSize: 42, marginBottom: 18 }}>
        Addresses
      </h1>
      <p className="ad-empty" style={{ marginTop: 0 }}>
        {list.length ? `${list.length} saved ${list.length === 1 ? "address" : "addresses"}` : "You have no addresses yet"}
      </p>
      {list.length ? (
        <div className="ad-cards">
          {list.map((item) => (
            <article key={item.id} className="ad-card">
              <strong>{item.title || `${item.firstName} ${item.lastName}`}</strong>
              <p>
                {item.street}
                {item.unit ? `, ${item.unit}` : ""}
              </p>
              <p>
                {item.city}, {item.state} {item.postalCode}
              </p>
              <p>{item.country}</p>
              <p>{item.phone}</p>
              {item.isDefault ? <p>Default address</p> : null}
              <button
                type="button"
                className="ad-back"
                onClick={() => {
                  setForm(item);
                  setOpen(true);
                }}
              >
                Edit
              </button>
            </article>
          ))}
        </div>
      ) : null}
      <button type="button" className="ad-add" onClick={startAdd}>
        + Add new address
      </button>

      {open ? (
        <div className="ad-modal" role="dialog" aria-label="Add Address">
          <form className="ad-modal-card" onSubmit={onSave}>
            <div className="ad-modal-head">
              <h2>{form.id ? "Edit Address" : "Add Address"}</h2>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <label>
              <span>Address title</span>
              <input className="ad-input" placeholder="Address title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <p className="ad-section">Shipping address</p>
            <label>
              <span>
                Country <em>*</em>
              </span>
              <select className="ad-select" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required>
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="ad-grid-2">
              <label>
                <span>
                  First name <em>*</em>
                </span>
                <input className="ad-input" placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
              </label>
              <label>
                <span>
                  Last name <em>*</em>
                </span>
                <input className="ad-input" placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
              </label>
            </div>
            <label>
              <span>
                Street number and name or P.O. box <em>*</em>
              </span>
              <span style={{ position: "relative", display: "block" }}>
                <input
                  className="ad-input"
                  placeholder="Street Number and Name or P.O. BOX"
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  required
                  style={{ paddingRight: 40 }}
                />
                <svg viewBox="0 0 24 24" width="18" height="18" style={{ position: "absolute", right: 12, top: 15 }} fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </span>
            </label>
            <label>
              <span>Specify company, apt, suite, unit</span>
              <input className="ad-input" placeholder="Specify Company, Apt, Suite, Unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
            </label>
            <div className="ad-grid-2">
              <label>
                <span>
                  City <em>*</em>
                </span>
                <input className="ad-input" placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
              </label>
              <label>
                <span>
                  Postal code <em>*</em>
                </span>
                <input className="ad-input" placeholder="Postal code" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} required />
              </label>
            </div>
            <label>
              <span>
                State <em>*</em>
              </span>
              {form.country === "Cambodia" ? (
                <select className="ad-select" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required>
                  {KH_PROVINCES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              ) : (
                <input className="ad-input" placeholder="State / province" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
              )}
            </label>
            <p className="ad-section">Contact information</p>
            <label>
              <span>
                Phone number <em>*</em>
              </span>
              <input className="ad-input" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            </label>
            <label className="aa-check" style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
              <span>Set as default</span>
            </label>
            <button type="submit" className="ad-save">
              Save changes
            </button>
          </form>
        </div>
      ) : null}
    </AccountShell>
  );
}

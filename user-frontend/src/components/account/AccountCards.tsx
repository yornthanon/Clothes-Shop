"use client";

import { FormEvent, useEffect, useState } from "react";
import { AccountShell } from "./AccountShell";
import { loadCards, saveCards, type SavedCard } from "@/lib/account-store";
import { useAuth } from "@/lib/auth";

function brandFromNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("4")) return "Visa";
  if (digits.startsWith("5") || digits.startsWith("2")) return "Mastercard";
  return "Card";
}

export function AccountCards() {
  const { user } = useAuth();
  const userId = user?.userId ?? 0;
  const [list, setList] = useState<SavedCard[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");

  useEffect(() => {
    if (!userId) return;
    setList(loadCards(userId));
  }, [userId]);

  function persist(next: SavedCard[]) {
    setList(next);
    saveCards(userId, next);
  }

  function onSave(event: FormEvent) {
    event.preventDefault();
    const digits = number.replace(/\D/g, "");
    if (digits.length < 13) return;
    persist([
      ...list,
      {
        id: `card_${Date.now()}`,
        brand: brandFromNumber(digits),
        last4: digits.slice(-4),
        expiry,
        name,
      },
    ]);
    setOpen(false);
    setName("");
    setNumber("");
    setExpiry("");
  }

  return (
    <AccountShell>
      <h1 className="ad-title" style={{ fontSize: 42, marginBottom: 18 }}>
        Cards
      </h1>
      <p className="ad-empty" style={{ marginTop: 0 }}>
        {list.length ? "Saved payment methods" : "Payment method is not saved"}
      </p>
      {list.length ? (
        <div className="ad-cards">
          {list.map((card) => (
            <article key={card.id} className="ad-card">
              <strong>
                {card.brand} ending in {card.last4}
              </strong>
              <p>{card.name}</p>
              <p>Expires {card.expiry}</p>
              <button type="button" className="ad-back" onClick={() => persist(list.filter((item) => item.id !== card.id))}>
                Remove
              </button>
            </article>
          ))}
        </div>
      ) : null}
      <button type="button" className="ad-add" onClick={() => setOpen(true)}>
        +
      </button>
      <p className="ad-accept">
        We Accept:
        <span className="ad-pay">VISA</span>
        <span className="ad-pay">MC</span>
      </p>

      {open ? (
        <div className="ad-modal" role="dialog" aria-label="Add card">
          <form className="ad-modal-card" onSubmit={onSave}>
            <div className="ad-modal-head">
              <h2>Add card</h2>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
            </div>
            <label>
              <span>
                Name on card <em>*</em>
              </span>
              <input className="ad-input" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              <span>
                Card number <em>*</em>
              </span>
              <input className="ad-input" inputMode="numeric" autoComplete="cc-number" value={number} onChange={(e) => setNumber(e.target.value)} required />
            </label>
            <label>
              <span>
                Expiry <em>*</em>
              </span>
              <input className="ad-input" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(e.target.value)} required />
            </label>
            <p className="ad-sub">Only the last four digits are stored on this device. Card numbers are not sent to VANNA.</p>
            <button type="submit" className="ad-save">
              Save card
            </button>
          </form>
        </div>
      ) : null}
    </AccountShell>
  );
}

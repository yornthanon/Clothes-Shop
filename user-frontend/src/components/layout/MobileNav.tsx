"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV, type NavColumn, type NavItem } from "@/lib/nav";
import { useAuth } from "@/lib/auth";
import { CambodiaFlag } from "./CambodiaFlag";
import "./mobile-nav.css";

function Chevron({ dir = "right" }: { dir?: "right" | "left" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`mn-chevron ${dir === "left" ? "is-left" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

type Panel =
  | { type: "root" }
  | { type: "item"; item: NavItem }
  | { type: "column"; item: NavItem; column: NavColumn };

export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const [panel, setPanel] = useState<Panel>({ type: "root" });

  useEffect(() => {
    if (!open) {
      setPanel({ type: "root" });
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="mn" role="dialog" aria-modal="true" aria-label="Menu">
      <Link href="/shop" className="mn-promo" onClick={onClose}>
        Get free shipping on orders $60+
      </Link>

      <div className="mn-bar">
        <button type="button" className="mn-x" aria-label="Close menu" onClick={onClose}>
          <CloseIcon />
        </button>
        <Link href="/" className="mn-brand" aria-label="VANNA home" onClick={onClose}>
          VANNA
        </Link>
      </div>

      <div className="mn-body">
        {panel.type === "root" ? (
          <>
            <nav className="mn-dept">
              {NAV.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="mn-dept-btn"
                  onClick={() => setPanel({ type: "item", item })}
                >
                  {item.label}
                  <Chevron />
                </button>
              ))}
            </nav>

            <nav className="mn-util">
              <Link href={user ? "/account" : "/login"} onClick={onClose}>
                My Account
              </Link>
              <Link href="/shop" onClick={onClose}>
                Returns
              </Link>
              <Link href="/login" onClick={onClose}>
                Contact Us
              </Link>
              <Link href="/account/wishlist" onClick={onClose}>
                Wishlist
              </Link>
            </nav>

            <div className="mn-lang">
              <span>Language</span>
              <span className="mn-lang-val">
                KH
                <CambodiaFlag className="mn-flag" />
              </span>
            </div>

            <div className="mn-cta">
              {user ? (
                <button
                  type="button"
                  className="mn-btn solid"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                >
                  Logout
                </button>
              ) : (
                <>
                  <Link href="/login" className="mn-btn solid" onClick={onClose}>
                    Login
                  </Link>
                  <Link href="/register" className="mn-btn ghost" onClick={onClose}>
                    Join us
                  </Link>
                </>
              )}
            </div>
          </>
        ) : null}

        {panel.type === "item" ? (
          <>
            <button type="button" className="mn-back" onClick={() => setPanel({ type: "root" })}>
              <Chevron dir="left" />
              {panel.item.label}
            </button>
            <nav className="mn-sub">
              <Link href={panel.item.href} className="mn-sub-link is-bold" onClick={onClose}>
                Shop All {panel.item.label}
              </Link>
              {panel.item.columns.map((col, index) =>
                col.title ? (
                  <button
                    key={col.title}
                    type="button"
                    className="mn-sub-btn"
                    onClick={() => setPanel({ type: "column", item: panel.item, column: col })}
                  >
                    {col.title}
                    <Chevron />
                  </button>
                ) : (
                  <div key={`featured-${index}`} className="mn-featured">
                    {col.links.map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        className={`mn-sub-link ${link.bold ? "is-bold" : ""} ${link.accent ? "is-sale" : ""}`}
                        onClick={onClose}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                ),
              )}
            </nav>
          </>
        ) : null}

        {panel.type === "column" ? (
          <>
            <button
              type="button"
              className="mn-back"
              onClick={() => setPanel({ type: "item", item: panel.item })}
            >
              <Chevron dir="left" />
              {panel.column.title}
            </button>
            <nav className="mn-sub">
              {panel.column.links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`mn-sub-link ${link.bold ? "is-bold" : ""} ${link.accent ? "is-sale" : ""}`}
                  onClick={onClose}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </>
        ) : null}
      </div>
    </div>
  );
}

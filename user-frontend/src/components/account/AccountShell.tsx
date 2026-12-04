"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import "./account-dash.css";

const NAV = [
  { href: "/account", label: "Account Overview", icon: "user" },
  { href: "/account/orders", label: "My Orders", icon: "box" },
  { href: "/account/wishlist", label: "Wishlist", icon: "heart" },
  { href: "/account/addresses", label: "Addresses", icon: "book" },
  { href: "/account/cards", label: "Cards", icon: "card" },
  { href: "/account/settings", label: "Account Settings", icon: "sliders" },
];

function Icon({ name }: { name: string }) {
  const common = { width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 1.6 } as const;
  if (name === "user") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.2 19.2c1.2-3 3.6-4.5 6.8-4.5s5.6 1.5 6.8 4.5" />
      </svg>
    );
  }
  if (name === "box") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M3 8l9-5 9 5v11l-9 5-9-5V8z" />
        <path d="M12 12v9M3 8l9 4 9-4" />
      </svg>
    );
  }
  if (name === "heart") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M12 20S4.8 15 3.2 11.2C2 8.4 3.6 5.4 6.8 5.4c1.6 0 2.9.9 3.6 2 0.7-1.1 2-2 3.6-2 3.2 0 4.8 3 3.6 5.8C19.2 15 12 20 12 20z" />
      </svg>
    );
  }
  if (name === "book") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M6 4h11a3 3 0 013 3v13H8a2 2 0 01-2-2V4z" />
        <path d="M6 17a2 2 0 012-2h12" />
      </svg>
    );
  }
  if (name === "card") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <rect x="3" y="6" width="18" height="12" rx="1.5" />
        <path d="M3 10h18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M4 7h10M4 12h16M4 17h10" />
      <circle cx="17" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}

export function AccountShell({
  children,
  nav = true,
}: {
  children: ReactNode;
  nav?: boolean;
}) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
  }, [ready, user, router]);

  if (!ready || !user) {
    return <div className="ad-loading">Loading...</div>;
  }

  if (!nav) {
    return <div className="ad-page">{children}</div>;
  }

  return (
    <div className="ad">
      <aside className="ad-side">
        <nav>
          {NAV.map((item) => {
            const on = path === item.href;
            return (
              <Link key={item.href} href={item.href} className={`ad-nav ${on ? "is-on" : ""}`}>
                <Icon name={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="ad-help">
          <p>Need Help?</p>
          <Link href="/shop">Shipping & Delivery</Link>
          <Link href="/shop">Returns & Exchanges</Link>
          <Link href="/login">Contact Us</Link>
          <button type="button" onClick={() => { logout(); router.push("/"); }}>
            Logout
          </button>
        </div>
      </aside>
      <div className="ad-main">{children}</div>
    </div>
  );
}

export function AccountCrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="ad-crumb">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 ? <span className="ad-dot">•</span> : null}
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span>{item.label}</span>}
        </span>
      ))}
    </nav>
  );
}

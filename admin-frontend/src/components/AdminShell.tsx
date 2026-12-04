"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { api } from "@/lib/api";
import { prefetchAdminLists, prefetchAdminRoute } from "@/lib/admin-cache";
import { useAuth } from "@/lib/auth";

const NAV = [
  {
    label: "Commerce",
    items: [
      { href: "/", label: "Dashboard", icon: "grid" },
      { href: "/products", label: "Products", icon: "box" },
      { href: "/categories", label: "Categories", icon: "tag" },
      { href: "/inventory", label: "Inventory", icon: "stack" },
      { href: "/orders", label: "Orders", icon: "list" },
      { href: "/returns", label: "Returns", icon: "undo" },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/customers", label: "Customers", icon: "users" },
      { href: "/staff", label: "Staff", icon: "badge" },
    ],
  },
  {
    label: "Merchandising",
    items: [
      { href: "/promotions", label: "Promotions", icon: "sale" },
      { href: "/content", label: "Content", icon: "page" },
      { href: "/media", label: "Media", icon: "image" },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/analytics", label: "Analytics", icon: "chart" },
      { href: "/settings", label: "Settings", icon: "gear" },
    ],
  },
];

function Icon({ name }: { name: string }) {
  const common = { width: 20, height: 20, fill: "none", stroke: "currentColor", strokeWidth: 1.6 } as const;
  if (name === "grid") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <rect x="4" y="4" width="7" height="7" />
        <rect x="13" y="4" width="7" height="7" />
        <rect x="4" y="13" width="7" height="7" />
        <rect x="13" y="13" width="7" height="7" />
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
  if (name === "tag") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M3 12l9-9h7v7l-9 9-7-7z" />
        <circle cx="16.5" cy="7.5" r="1.2" />
      </svg>
    );
  }
  if (name === "stack") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M4 7l8-4 8 4-8 4-8-4z" />
        <path d="M4 12l8 4 8-4M4 17l8 4 8-4" />
      </svg>
    );
  }
  if (name === "undo") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M9 7H5v4" />
        <path d="M5 11a7 7 0 107-7" />
      </svg>
    );
  }
  if (name === "users") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19c.8-3 2.8-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
        <circle cx="17" cy="9" r="2.4" />
        <path d="M16 14.6c2 .4 3.6 1.6 4.4 4.4" />
      </svg>
    );
  }
  if (name === "badge") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M6 19c1.1-3 3.4-4.6 6-4.6s4.9 1.6 6 4.6" />
      </svg>
    );
  }
  if (name === "sale") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M5 12l7-8 7 8-7 8-7-8z" />
        <circle cx="12" cy="12" r="1.4" />
      </svg>
    );
  }
  if (name === "page") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M7 4h7l5 5v11H7V4z" />
        <path d="M14 4v5h5" />
      </svg>
    );
  }
  if (name === "image") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <rect x="4" y="5" width="16" height="14" />
        <circle cx="9" cy="10" r="1.4" />
        <path d="M8 17l4-4 3 3 2-2 3 3" />
      </svg>
    );
  }
  if (name === "chart") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M5 19V9M12 19V5M19 19v-7" />
      </svg>
    );
  }
  if (name === "gear") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 4v2M12 18v2M4 12h2M18 12h2M6.5 6.5l1.5 1.5M16 16l1.5 1.5M17.5 6.5L16 8M8 16l-1.5 1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M8 7h13M8 12h13M8 17h13M4 7h.01M4 12h.01M4 17h.01" />
    </svg>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children, hasSession = false }: { children: ReactNode; hasSession?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const { token, user, ready, logout } = useAuth();
  const isLogin = pathname === "/login";
  const authed = Boolean(token && user?.role === "ROLE_ADMIN");
  const showShell = !isLogin && (authed || (hasSession && !ready));

  function lists() {
    if (!token) return null;
    return {
      analytics: () => api.analytics(token),
      products: () => api.products(token),
      categories: () => api.categories(token),
      inventory: () => api.inventory(token),
      media: () => api.media(token),
    };
  }

  useEffect(() => {
    if (!ready || isLogin) return;
    if (!authed) router.replace("/login");
  }, [ready, authed, isLogin, router]);

  useEffect(() => {
    const fetchers = lists();
    if (!fetchers) return;
    prefetchAdminLists(token!, fetchers);
  }, [token]);

  function onLogout() {
    logout();
    router.push("/login");
  }

  function warm(href: string) {
    const fetchers = lists();
    if (!fetchers || !token) return;
    prefetchAdminRoute(href, token, fetchers);
  }

  return (
    <div className="va-app">
      <header className="va-top">
        <Link href={isLogin ? "/login" : "/"} className="va-logo">
          VANNA
        </Link>
        {!isLogin && token ? (
          <div className="va-top-tools">
            <span>{user?.email}</span>
            <button type="button" onClick={onLogout}>
              Logout
            </button>
          </div>
        ) : null}
      </header>

      {isLogin ? (
        <main className="flex flex-1">{children}</main>
      ) : showShell ? (
        <div className="va-layout flex-1">
          <aside className="va-side">
            {NAV.map((group) => (
              <div key={group.label}>
                <p className="va-nav-label">{group.label}</p>
                <nav>
                  {group.items.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch
                      className={isActive(pathname, link.href) ? "is-on" : ""}
                      onMouseEnter={() => warm(link.href)}
                      onFocus={() => warm(link.href)}
                    >
                      <Icon name={link.icon} />
                      {link.label}
                    </Link>
                  ))}
                </nav>
              </div>
            ))}
            <div className="va-side-foot">
              <p>Signed in</p>
              <span>{user?.email}</span>
              <button type="button" className="va-btn va-btn-ghost" style={{ marginTop: 16 }} onClick={onLogout}>
                Logout
              </button>
            </div>
          </aside>
          <main className="va-main">{children}</main>
        </div>
      ) : (
        <p className="va-loading">Loading...</p>
      )}

      <footer className="va-foot">
        <div className="va-foot-inner" />
      </footer>
    </div>
  );
}

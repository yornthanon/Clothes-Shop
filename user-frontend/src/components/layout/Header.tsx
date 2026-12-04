"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NAV, type NavItem } from "@/lib/nav";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { getWishlist } from "@/lib/wishlist";
import { SearchOverlay } from "./SearchOverlay";
import { MobileNav } from "./MobileNav";
import { AccountMenu } from "./AccountMenu";

function IconSearch({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="M15.5 15.5L20 20" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="M12 20.5S4.5 15.2 2.8 11.2C1.5 8.2 3.2 5 6.6 5c1.7 0 3 1 3.8 2.1C11.2 6 12.5 5 14.2 5c3.4 0 5.1 3.2 3.8 6.2C16.3 15.2 12 20.5 12 20.5z" />
    </svg>
  );
}

function IconCart() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 4h1.8l1.5 2.8" />
      <path d="M5.8 6.8h13.8l-1.5 8.4H7.4L5.8 6.8z" />
      <circle cx="9.2" cy="19.2" r="1.25" />
      <circle cx="16.4" cy="19.2" r="1.25" />
    </svg>
  );
}

function MegaMenu({ item }: { item: NavItem }) {
  return (
    <div className="border-t border-neutral-200 bg-white text-black">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-x-10 gap-y-8 px-8 py-8 lg:grid-cols-5">
        {item.columns.map((col, i) => (
          <div key={col.title || `featured-${i}`}>
            {col.title && (
              <p className="mb-4 border-b border-black pb-2 text-[15px] font-semibold">{col.title}</p>
            )}
            <ul className={col.title ? "space-y-1.5" : "space-y-2"}>
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className={`block text-[14px] leading-6 hover:underline ${
                      link.accent ? "font-bold text-[#e10600]" : link.bold ? "font-bold text-black" : "font-normal text-neutral-800"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Header() {
  const { token } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);

  const activeItem = NAV.find((n) => n.label === active) || null;

  useEffect(() => {
    const syncWish = () => setWishCount(getWishlist().length);
    syncWish();
    window.addEventListener("vanna-wishlist", syncWish);
    return () => window.removeEventListener("vanna-wishlist", syncWish);
  }, []);

  useEffect(() => {
    if (!token) {
      setCartCount(0);
      return;
    }
    api
      .cart(token)
      .then((cart) => setCartCount(cart.items.reduce((n, i) => n + i.quantity, 0)))
      .catch(() => setCartCount(0));
  }, [token]);

  return (
    <header className="sticky top-0 z-50" onMouseLeave={() => setActive(null)}>
      <div className="relative flex h-14 items-center bg-[#191919] px-1 text-white lg:h-20 lg:px-5">
          <button
            type="button"
            aria-label="Open menu"
            className="relative z-10 p-2 lg:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <span className="mb-1 block h-0.5 w-5 bg-white" />
            <span className="mb-1 block h-0.5 w-5 bg-white" />
            <span className="block h-0.5 w-5 bg-white" />
          </button>

          <Link
            href="/"
            className="absolute left-1/2 z-0 -translate-x-1/2 text-[18px] font-extrabold uppercase tracking-[0.18em] text-white lg:static lg:left-auto lg:mr-6 lg:translate-x-0 lg:text-[26px] lg:tracking-[0.14em]"
            aria-label="VANNA home"
          >
            VANNA
          </Link>

          <nav className="hidden h-20 items-stretch lg:flex">
            {NAV.map((item) => {
              const isOn = active === item.label;
              const isSale = item.label === "Sale";
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onMouseEnter={() => setActive(item.label)}
                  className={`relative flex items-center px-2.5 text-[13px] font-bold uppercase tracking-[0.08em] ${
                    isOn ? "text-white" : "text-white/90 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isSale ? <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-[#e10600]" /> : null}
                  <span
                    className={`absolute bottom-4 left-2.5 right-2.5 h-[2px] bg-white transition ${
                      isOn ? "opacity-100" : "opacity-0"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

        <div className="relative z-10 ml-auto flex items-center gap-0.5 text-white">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="mr-1 hidden h-9 items-center gap-2 rounded-[2px] border border-white/90 px-3 text-[12px] font-bold uppercase tracking-[0.08em] lg:inline-flex"
          >
            <IconSearch />
            Search
          </button>
          <button type="button" aria-label="Search" className="p-2 lg:hidden" onClick={() => setSearchOpen(true)}>
            <IconSearch className="h-6 w-6" />
          </button>
          <Link href="/account/wishlist" aria-label="Wishlist" className="relative hidden h-10 w-10 items-center justify-center lg:flex">
            <IconHeart />
            {wishCount > 0 ? (
              <span className="absolute right-1 top-1 text-[10px] font-bold leading-none">{wishCount}</span>
            ) : null}
          </Link>
          <Link href="/cart" aria-label="Cart" className="relative flex h-10 w-10 items-center justify-center">
            <IconCart />
            <span className="absolute right-1 top-1 text-[10px] font-bold leading-none">{cartCount}</span>
          </Link>
          <AccountMenu onOpen={() => setActive(null)} />
        </div>
      </div>

      {activeItem && (
        <div className="absolute left-0 right-0 top-full hidden shadow-md lg:block" onMouseEnter={() => setActive(activeItem.label)}>
          <MegaMenu item={activeItem} />
        </div>
      )}

      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

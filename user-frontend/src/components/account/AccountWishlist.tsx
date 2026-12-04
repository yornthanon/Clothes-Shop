"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountCrumb, AccountShell } from "./AccountShell";
import { ProductCard } from "@/components/catalog/ProductCard";
import { api } from "@/lib/api";
import { getWishlist } from "@/lib/wishlist";
import type { Product } from "@/lib/types";

export function AccountWishlist() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const slugs = getWishlist();
    api
      .products()
      .then((all) => setProducts(all.filter((p) => slugs.includes(p.slug))))
      .catch(() => setProducts([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <AccountShell nav={false}>
      <AccountCrumb
        items={[
          { label: "Home", href: "/" },
          { label: "My Account", href: "/account" },
          { label: "Wishlist" },
        ]}
      />
      <h1 className="ad-title">My account</h1>
      <div className="ad-wish">
        <div className="ad-wish-head">
          <span>My Wishlist</span>
          <span>{products.length} items</span>
        </div>
        {!loaded ? (
          <p className="ad-sub">Loading...</p>
        ) : products.length === 0 ? (
          <div className="ad-wish-empty">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
              <path d="M12 20S4.8 15 3.2 11.2C2 8.4 3.6 5.4 6.8 5.4c1.6 0 2.9.9 3.6 2 0.7-1.1 2-2 3.6-2 3.2 0 4.8 3 3.6 5.8C19.2 15 12 20 12 20z" />
            </svg>
            <p>Your Wishlist is Empty</p>
          </div>
        ) : (
          <div className="ad-wish-grid">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </div>
      <p style={{ textAlign: "center", marginTop: 28 }}>
        <Link href="/account" className="ad-back">
          Return to my account
        </Link>
      </p>
    </AccountShell>
  );
}

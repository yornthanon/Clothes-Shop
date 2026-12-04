"use client";

import { useEffect, useState } from "react";
import { AccountShell } from "./AccountShell";
import { ProductCard } from "@/components/catalog/ProductCard";
import { api } from "@/lib/api";
import { loadProfile, splitName } from "@/lib/account-store";
import { useAuth } from "@/lib/auth";
import type { Product } from "@/lib/types";

export function AccountOverview() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const first = user
    ? loadProfile(user.userId, user.fullName).firstName || splitName(user.fullName).firstName
    : "";

  useEffect(() => {
    api
      .featured()
      .then((list) => {
        if (list.length) return list.slice(0, 8);
        return api.products().then((all) => all.slice(0, 8));
      })
      .then(setProducts)
      .catch(() => setProducts([]));
  }, []);

  return (
    <AccountShell>
      <h1 className="ad-hello">Hello, {first || "there"}</h1>
      <p className="ad-sub">Account Overview</p>
      <h2 className="ad-h2">Recommended for you</h2>
      {products.length ? (
        <div className="ad-rec">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      ) : (
        <p className="ad-sub">Shop the latest drops to see picks here.</p>
      )}
    </AccountShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import { HomeRail } from "@/components/home/HomeRail";
import type { Product } from "@/lib/types";

const KEY = "vanna_recent";

export function RecentlyViewed({ currentSlug, products }: { currentSlug: string; products: Product[] }) {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    const prev = JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
    const next = [currentSlug, ...prev.filter((slug) => slug !== currentSlug)].slice(0, 16);
    localStorage.setItem(KEY, JSON.stringify(next));
    setItems(
      next
        .filter((slug) => slug !== currentSlug)
        .map((slug) => products.find((p) => p.slug === slug))
        .filter((p): p is Product => Boolean(p)),
    );
  }, [currentSlug, products]);

  if (items.length < 2) return null;

  return (
    <section className="pdp-block">
      <h2>Recently viewed</h2>
      <HomeRail products={items} />
    </section>
  );
}

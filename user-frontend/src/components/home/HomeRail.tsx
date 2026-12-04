"use client";

import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/catalog/ProductCard";

export function HomeRail({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState({ width: 25, left: 0 });

  function updateBar() {
    const el = ref.current;
    if (!el || el.scrollWidth <= el.clientWidth) {
      setBar({ width: 100, left: 0 });
      return;
    }
    const width = (el.clientWidth / el.scrollWidth) * 100;
    const left = (el.scrollLeft / el.scrollWidth) * 100;
    setBar({ width, left });
  }

  function scroll(dir: number) {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: "smooth" });
  }

  function jump(event: React.MouseEvent<HTMLButtonElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: ratio * max, behavior: "smooth" });
  }

  useEffect(() => {
    updateBar();
    const el = ref.current;
    if (!el) return;
    el.addEventListener("scroll", updateBar, { passive: true });
    window.addEventListener("resize", updateBar);
    return () => {
      el.removeEventListener("scroll", updateBar);
      window.removeEventListener("resize", updateBar);
    };
  }, [products.length]);

  if (!products.length) return null;

  return (
    <div className="home-rail-wrap">
      <button type="button" className="home-rail-btn prev" aria-label="Previous" onClick={() => scroll(-1)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
      <div className="home-rail" ref={ref}>
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} index={index} />
        ))}
      </div>
      <button type="button" className="home-rail-btn next" aria-label="Next" onClick={() => scroll(1)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
      <button type="button" className="home-rail-scroll" aria-label="Scroll products" onClick={jump}>
        <span className="home-rail-scroll-track">
          <span className="home-rail-scroll-thumb" style={{ width: `${bar.width}%`, left: `${bar.left}%` }} />
        </span>
      </button>
    </div>
  );
}

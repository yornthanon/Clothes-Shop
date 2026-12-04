"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { isWishlisted, toggleWishlist } from "@/lib/wishlist";
import { displayProductName, productSubtitle } from "@/lib/plp";
import { PRODUCT_FALLBACK, productImageSrc } from "@/lib/images";
import "./plp.css";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const [saved, setSaved] = useState(false);
  const colors = Array.from(new Set(product.variants.map((v) => v.color)));
  const colorCount = Math.max(colors.length, 1);
  const name = displayProductName(product.name);
  const subtitle = productSubtitle(product);
  const isBest = product.featured || index % 11 === 3;
  const isNew = !isBest && (index % 7 === 0 || index % 5 === 1);

  useEffect(() => {
    setSaved(isWishlisted(product.slug));
  }, [product.slug]);

  return (
    <article className="vanna-card">
      <button
        type="button"
        className="vanna-card-heart"
        aria-label="Wishlist"
        onClick={() => setSaved(toggleWishlist(product.slug).includes(product.slug))}
      >
        <svg viewBox="0 0 24 24" width="22" height="22" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M12 20.5S4.5 15.2 2.8 11.2C1.5 8.2 3.2 5 6.6 5c1.7 0 3 1 3.8 2.1C11.2 6 12.5 5 14.2 5c3.4 0 5.1 3.2 3.8 6.2C16.3 15.2 12 20.5 12 20.5z" />
        </svg>
      </button>
      <Link href={`/products/${product.slug}`} prefetch>
        <div className="vanna-card-media">
          <img
            src={productImageSrc(product.imageUrl, 560) || PRODUCT_FALLBACK}
            alt={name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = PRODUCT_FALLBACK;
            }}
          />
        </div>
        <div className="vanna-card-body">
          <p className="vanna-card-colors">
            {colorCount} {colorCount === 1 ? "COLOR" : "COLORS"}
          </p>
          <div className="vanna-card-row">
            <h3 className="vanna-card-name">{name}</h3>
            <p className="vanna-card-price">${Number(product.price).toFixed(2)}</p>
          </div>
          <p className="vanna-card-sub">{subtitle}</p>
          {isBest ? <span className="vanna-card-badge best">Best Seller</span> : null}
          {isNew ? <span className="vanna-card-badge new">New</span> : null}
        </div>
      </Link>
    </article>
  );
}

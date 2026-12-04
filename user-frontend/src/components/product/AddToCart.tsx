"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Product } from "@/lib/types";

export function AddToCart({ product }: { product: Product }) {
  const { token } = useAuth();
  const router = useRouter();
  const [size, setSize] = useState(product.variants[0]?.size || "");
  const [color, setColor] = useState(product.variants[0]?.color || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const sizes = useMemo(
    () => Array.from(new Set(product.variants.map((v) => v.size))),
    [product.variants]
  );
  const colors = useMemo(
    () =>
      Array.from(
        new Set(
          product.variants.filter((v) => !size || v.size === size).map((v) => v.color)
        )
      ),
    [product.variants, size]
  );

  const selected = product.variants.find((v) => v.size === size && v.color === color);

  async function handleAdd() {
    if (!token) {
      router.push("/login");
      return;
    }
    if (!selected) {
      setMessage("Select size and color");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await api.addToCart(token, selected.id, 1);
      setMessage("Added to cart");
      router.push("/cart");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add to cart");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-black/50">Size</p>
        <div className="flex flex-wrap gap-2">
          {sizes.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSize(value)}
              className={`h-11 min-w-11 border px-3 text-sm ${
                size === value ? "border-black bg-black text-white" : "border-neutral-300 bg-white"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-black/50">Color</p>
        <div className="flex flex-wrap gap-2">
          {colors.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setColor(value)}
              className={`h-11 min-w-11 border px-3 text-sm ${
                color === value ? "border-black bg-black text-white" : "border-neutral-300 bg-white"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        disabled={loading || !selected || selected.stock < 1}
        onClick={handleAdd}
        className="w-full bg-black px-6 py-3 text-sm font-bold uppercase text-white hover:bg-neutral-800 disabled:opacity-50"
      >
        {loading ? "Adding..." : selected?.stock ? "Add to cart" : "Out of stock"}
      </button>
      {message && <p className="text-sm text-vanna-steel">{message}</p>}
    </div>
  );
}

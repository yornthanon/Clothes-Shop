"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Cart } from "@/lib/types";
import { Page } from "@/components/layout/Page";
import { PaymentLogos } from "@/components/payments/PaymentLogos";

export default function CartPage() {
  const { token, ready } = useAuth();
  const router = useRouter();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      router.push("/login");
      return;
    }
    api
      .cart(token)
      .then(setCart)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load cart"));
  }, [token, ready, router]);

  async function updateQty(itemId: number, quantity: number) {
    if (!token) return;
    if (!Number.isFinite(quantity) || quantity < 1) return;
    const updated = await api.updateCartItem(token, itemId, Math.floor(quantity));
    setCart(updated);
  }

  async function removeItem(itemId: number) {
    if (!token) return;
    const updated = await api.removeCartItem(token, itemId);
    setCart(updated);
  }

  if (!ready || !cart) {
    return (
      <Page>
        <p className="text-neutral-500">{error || "Loading cart..."}</p>
      </Page>
    );
  }

  return (
    <Page>
      <h1 className="font-display text-4xl font-extrabold uppercase">Shopping cart</h1>
      {cart.items.length === 0 ? (
        <div className="mt-8 border border-neutral-200 p-8">
          <p className="text-neutral-600">Your cart is empty.</p>
          <Link href="/shop" className="mt-4 inline-block font-bold uppercase underline">
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 border-b border-neutral-200 py-4 sm:flex-row sm:items-center"
              >
                <div className="relative h-28 w-28 overflow-hidden bg-neutral-100">
                  <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <Link href={`/products/${item.productSlug}`} className="font-semibold uppercase">
                    {item.productName}
                  </Link>
                  <p className="text-sm text-neutral-500">
                    {item.size} / {item.color}
                  </p>
                  <p className="mt-1 font-medium">${Number(item.unitPrice).toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateQty(item.id, Number(e.target.value))}
                    className="w-20 border border-neutral-300 px-3 py-2"
                  />
                  <button type="button" onClick={() => removeItem(item.id)} className="text-sm underline">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 bg-black p-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-bold uppercase">Total: ${Number(cart.totalAmount).toFixed(2)}</p>
              <PaymentLogos variant="dark" className="mt-3" />
            </div>
            <Link href="/checkout" className="bg-white px-6 py-3 text-center text-sm font-bold uppercase text-black">
              Checkout
            </Link>
          </div>
        </>
      )}
    </Page>
  );
}

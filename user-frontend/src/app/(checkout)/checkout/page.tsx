"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Page } from "@/components/layout/Page";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/components/payments/PaymentLogos";

export default function CheckoutPage() {
  const { token, ready, user } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<PaymentMethodId>("khqr");
  const [form, setForm] = useState({
    shippingName: "",
    shippingAddress: "",
    shippingCity: "",
    shippingPostalCode: "",
    shippingCountry: "KH",
  });

  useEffect(() => {
    if (!ready) return;
    if (!token) {
      router.push("/login");
      return;
    }
    if (user?.fullName) {
      setForm((prev) => ({ ...prev, shippingName: user.fullName }));
    }
  }, [ready, token, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const order = await api.checkout(token, { ...form, paymentMethod: method });
      if (method === "khqr") {
        router.push(`/checkout/pay/${order.id}`);
      } else {
        router.push(`/checkout/payway/${order.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Page>
      <div className="mx-auto max-w-xl">
        <h1 className="font-display text-4xl font-extrabold uppercase">Checkout</h1>
        <p className="mt-2 text-neutral-600">Pay with Bakong KHQR or ABA PayWay.</p>
        <form onSubmit={onSubmit} className="mt-8 space-y-4 border border-neutral-200 p-8">
          {(
            [
              ["shippingName", "Full name"],
              ["shippingAddress", "Address"],
              ["shippingCity", "City"],
              ["shippingPostalCode", "Postal code"],
              ["shippingCountry", "Country"],
            ] as const
          ).map(([key, label]) => (
            <input
              key={key}
              className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-black"
              placeholder={label}
              value={form[key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              required
            />
          ))}
          <fieldset className="space-y-3">
            <legend className="text-sm font-bold uppercase tracking-wide">Payment method</legend>
            {PAYMENT_METHODS.map((item) => (
              <label
                key={item.id}
                className={`flex cursor-pointer items-center gap-4 border px-4 py-3 ${
                  method === item.id ? "border-black" : "border-neutral-200"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={item.id}
                  checked={method === item.id}
                  onChange={() => setMethod(item.id)}
                  className="accent-black"
                />
                <span className="inline-flex h-9 min-w-[7.5rem] items-center justify-center rounded bg-white px-2">
                  <img src={item.src} alt="" width={item.width} height={item.height} className="h-[18px] w-auto" />
                </span>
                <span className="text-sm font-semibold">{item.name}</span>
              </label>
            ))}
          </fieldset>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black py-3 text-sm font-bold uppercase text-white disabled:opacity-50"
          >
            {loading ? "Placing order..." : method === "khqr" ? "Continue to KHQR" : "Continue to PayWay"}
          </button>
        </form>
      </div>
    </Page>
  );
}

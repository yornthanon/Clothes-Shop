"use client";

import { use, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Page } from "@/components/layout/Page";
import { PaywayCheckoutPanel } from "@/components/payments/PaywayCheckoutPanel";
import { useAuth } from "@/lib/auth";

export default function CheckoutPaywayPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId: orderIdRaw } = use(params);
  const orderId = Number(orderIdRaw);
  const { token, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!token) router.push("/login");
  }, [ready, token, router]);

  if (!ready || !token || !Number.isFinite(orderId)) {
    return (
      <Page>
        <p className="text-sm text-neutral-500">Loading…</p>
      </Page>
    );
  }

  return (
    <Page>
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold uppercase">Pay order #{orderId}</h1>
        <p className="mt-2 text-neutral-600">Complete payment with ABA PayWay to confirm your order.</p>
        <div className="mt-8">
          <PaywayCheckoutPanel
            token={token}
            orderId={orderId}
            onPaid={() => router.push("/account/orders")}
          />
        </div>
      </div>
    </Page>
  );
}

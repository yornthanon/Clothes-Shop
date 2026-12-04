"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { api, type PaywayCheckout } from "@/lib/api";

const POLL_MS = 3000;

declare global {
  interface Window {
    AbaPayway?: { checkout: () => void };
  }
}

export function PaywayCheckoutPanel({
  token,
  orderId,
  onPaid,
}: {
  token: string;
  orderId: number;
  onPaid?: () => void;
}) {
  const [checkout, setCheckout] = useState<PaywayCheckout | null>(null);
  const [status, setStatus] = useState<"loading" | "pending" | "paid" | "declined" | "cancelled" | "expired" | "error">(
    "loading"
  );
  const [error, setError] = useState("");
  const [scriptReady, setScriptReady] = useState(false);
  const opened = useRef(false);

  const hydrate = useCallback(async () => {
    setError("");
    setStatus("loading");
    opened.current = false;
    try {
      const next = await api.createPaywayPayment(token, orderId);
      setCheckout(next);
      const nextStatus = (next.status as typeof status) || "pending";
      setStatus(nextStatus === "paid" ? "paid" : "pending");
      if (nextStatus === "paid") onPaid?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start ABA PayWay.");
      setStatus("error");
    }
  }, [token, orderId, onPaid]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!checkout?.form || !scriptReady || status !== "pending" || opened.current) return;
    const form = document.getElementById("aba_merchant_request") as HTMLFormElement | null;
    if (!form || typeof window.AbaPayway?.checkout !== "function") return;
    opened.current = true;
    window.AbaPayway.checkout();
  }, [checkout, scriptReady, status]);

  useEffect(() => {
    if (!checkout?.paymentId || status !== "pending") return;
    const poller = setInterval(async () => {
      try {
        const data = await api.paywayPaymentStatus(token, checkout.paymentId);
        if (data.status === "paid") {
          setStatus("paid");
          onPaid?.();
        } else if (data.status === "declined" || data.status === "cancelled" || data.status === "expired") {
          setStatus(data.status);
        }
      } catch {
        /* keep polling */
      }
    }, POLL_MS);
    return () => clearInterval(poller);
  }, [checkout?.paymentId, status, token, onPaid]);

  const form = checkout?.form;

  return (
    <div className="border border-neutral-200 p-6">
      <Script
        src={checkout?.checkoutScriptUrl || "https://checkout.payway.com.kh/plugins/checkout2-0.js"}
        strategy="afterInteractive"
        onLoad={() => setScriptReady(true)}
      />
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase">ABA PayWay</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Pay with ABA PAY, cards, or KHQR in the PayWay checkout popup.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void hydrate()}
          disabled={status === "paid"}
          className="border border-neutral-300 px-3 py-1.5 text-xs font-bold uppercase disabled:opacity-50"
        >
          Retry
        </button>
      </div>

      {status === "loading" && <p className="mt-6 text-sm text-neutral-500">Opening PayWay…</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {checkout && status !== "error" && (
        <dl className="mt-6 space-y-2 text-sm">
          <div>
            <dt className="text-neutral-500">Amount</dt>
            <dd className="text-lg font-bold">
              {Number(checkout.amount).toLocaleString()} {checkout.currency}
            </dd>
          </div>
          <div>
            <dt className="text-neutral-500">Transaction</dt>
            <dd className="font-mono">{checkout.tranId}</dd>
          </div>
          <div>
            <dt className="text-neutral-500">Status</dt>
            <dd className="font-semibold uppercase tracking-wide">{status}</dd>
          </div>
          {status === "pending" && (
            <p className="text-neutral-600">Complete payment in the popup. This page updates automatically.</p>
          )}
          {status === "paid" && <p className="font-semibold text-emerald-700">Payment received. Thank you!</p>}
          {(status === "declined" || status === "cancelled" || status === "expired") && (
            <p className="text-amber-700">Payment {status}. Tap Retry to try again.</p>
          )}
        </dl>
      )}

      {form && checkout && (
        <form
          method="POST"
          target="aba_webservice"
          action={checkout.purchaseUrl}
          id="aba_merchant_request"
          className="hidden"
        >
          {Object.entries(form).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} readOnly />
          ))}
        </form>
      )}
    </div>
  );
}

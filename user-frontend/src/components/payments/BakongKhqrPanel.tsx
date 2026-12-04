"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, type BakongPayment } from "@/lib/api";

const POLL_MS = 2500;

export function BakongKhqrPanel({
  token,
  orderId,
  onPaid,
}: {
  token: string;
  orderId: number;
  onPaid?: () => void;
}) {
  const [payment, setPayment] = useState<BakongPayment | null>(null);
  const [status, setStatus] = useState<"loading" | "pending" | "paid" | "expired" | "error">("loading");
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const expiresAt = useMemo(
    () => (payment?.expiresAt ? new Date(payment.expiresAt).getTime() : null),
    [payment?.expiresAt]
  );

  const hydrate = useCallback(async () => {
    setRefreshing(true);
    setError("");
    try {
      const next = await api.createBakongPayment(token, orderId);
      setPayment(next);
      const nextStatus = (next.status as typeof status) || "pending";
      setStatus(nextStatus === "paid" || nextStatus === "expired" ? nextStatus : "pending");
      if (nextStatus === "paid") onPaid?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create Bakong payment.");
      setStatus("error");
    } finally {
      setRefreshing(false);
    }
  }, [token, orderId, onPaid]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!expiresAt || status !== "pending") return;
    const tick = () => {
      const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(diff);
      if (diff === 0) setStatus("expired");
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt, status]);

  useEffect(() => {
    if (!payment?.paymentId || status !== "pending") return;
    const poller = setInterval(async () => {
      try {
        const data = await api.bakongPaymentStatus(token, payment.paymentId);
        if (data.payment) setPayment(data.payment);
        if (data.status === "paid") {
          setStatus("paid");
          onPaid?.();
        } else if (data.status === "expired") {
          setStatus("expired");
        }
      } catch {
        /* keep polling */
      }
    }, POLL_MS);
    return () => clearInterval(poller);
  }, [payment?.paymentId, status, token, onPaid]);

  const qrUrl = payment?.qrString
    ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(payment.qrString)}`
    : null;

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="border border-neutral-200 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase">Bakong KHQR</h2>
          <p className="mt-1 text-sm text-neutral-600">Scan with any Bakong bank app to pay VANNA.</p>
        </div>
        <button
          type="button"
          onClick={() => void hydrate()}
          disabled={refreshing || status === "paid"}
          className="border border-neutral-300 px-3 py-1.5 text-xs font-bold uppercase disabled:opacity-50"
        >
          {refreshing ? "..." : "Refresh"}
        </button>
      </div>

      {status === "loading" && <p className="mt-6 text-sm text-neutral-500">Preparing QR…</p>}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {payment && status !== "error" && (
        <div className="mt-6 grid gap-6 sm:grid-cols-[280px_1fr]">
          <div className="flex items-center justify-center border border-neutral-100 bg-white p-3">
            {qrUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrUrl} alt="Bakong KHQR" width={280} height={280} className="h-[280px] w-[280px]" />
            ) : (
              <p className="text-sm text-neutral-500">QR unavailable</p>
            )}
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-neutral-500">Amount</dt>
              <dd className="text-lg font-bold">
                {Number(payment.amount).toLocaleString()} {payment.currency}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">Bill number</dt>
              <dd className="font-mono">{payment.billNumber}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Status</dt>
              <dd className="font-semibold uppercase tracking-wide">{status}</dd>
            </div>
            {status === "pending" && (
              <div>
                <dt className="text-neutral-500">Expires in</dt>
                <dd className="font-mono text-lg">
                  {minutes}:{seconds}
                </dd>
              </div>
            )}
            {status === "paid" && (
              <p className="font-semibold text-emerald-700">Payment received. Thank you!</p>
            )}
            {status === "expired" && (
              <p className="text-amber-700">QR expired. Tap Refresh to generate a new one.</p>
            )}
          </dl>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate } from '../../shared/router.js';
import { formatCurrency } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();

  const [shippingName, setShippingName] = useState(user ? user.fullName : '');
  const [shippingAddress, setShippingAddress] = useState('St. 240, Daun Penh');
  const [shippingCity, setShippingCity] = useState('Phnom Penh');
  const [shippingPostalCode, setShippingPostalCode] = useState('120201');
  const [shippingCountry, setShippingCountry] = useState('Cambodia');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-neutral-900 dark:text-white">
          Sign in to checkout
        </h1>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 px-6 py-2.5 rounded-xl bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-sm font-semibold"
        >
          Sign in
        </button>
      </div>
    );
  }

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const order = await apiRequest('/api/orders', {
        method: 'POST',
        body: {
          shippingName,
          shippingAddress,
          shippingCity,
          shippingPostalCode,
          shippingCountry,
          paymentMethod,
        },
      });
      await refreshCart();
      navigate(`/orders?placed=${order.id}`);
    } catch (err) {
      setError(err.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-8">
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleCheckout}
          className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-base font-semibold text-neutral-900 dark:text-white">
            Delivery Details
          </h2>

          {error && (
            <div className="rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-400 dark:border-neutral-700 px-3.5 py-2.5 text-xs text-neutral-900 dark:text-neutral-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Recipient Full Name
            </label>
            <input
              type="text"
              required
              value={shippingName}
              onChange={(e) => setShippingName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
              Street Address
            </label>
            <input
              type="text"
              required
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                City
              </label>
              <input
                type="text"
                required
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Postal Code
              </label>
              <input
                type="text"
                required
                value={shippingPostalCode}
                onChange={(e) => setShippingPostalCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5">
                Country
              </label>
              <input
                type="text"
                required
                value={shippingCountry}
                onChange={(e) => setShippingCountry(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-white">
              Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#111113] dark:border-white bg-neutral-100 dark:bg-[#1C1C22]'
                    : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-400'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Cash on Delivery
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Pay when your clothes arrive
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-xl border text-left transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-[#111113] dark:border-white bg-neutral-100 dark:bg-[#1C1C22]'
                    : 'border-neutral-200 dark:border-neutral-700 hover:border-neutral-400'
                }`}
              >
                <div className="text-xs font-semibold text-neutral-900 dark:text-white">
                  Card / Direct Order
                </div>
                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                  Instant order confirmation
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !(cart.items || []).length}
            className="w-full py-3 rounded-xl bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {submitting ? 'Placing order...' : `Place Order (${formatCurrency(cart.totalAmount)})`}
          </button>
        </form>

        <div className="lg:col-span-5 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] p-6 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Bag Items ({(cart.items || []).length})
          </h2>
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {(cart.items || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="font-medium text-neutral-900 dark:text-white truncate">
                    {item.productName} × {item.quantity}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    {item.size} · {item.color}
                  </div>
                </div>
                <span className="font-semibold tabular-nums">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-baseline">
            <span className="text-sm font-semibold">Total USD</span>
            <span className="text-xl font-bold tabular-nums">{formatCurrency(cart.totalAmount)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}

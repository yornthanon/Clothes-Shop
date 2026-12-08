import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate } from '../../shared/router.js';
import { formatCurrency } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';

export function CheckoutPage() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const isMountedRef = useRef(true);

  const [shippingName, setShippingName] = useState(user ? user.fullName : '');
  const [shippingAddress, setShippingAddress] = useState('St. 240, Daun Penh');
  const [shippingCity, setShippingCity] = useState('Phnom Penh');
  const [shippingPostalCode, setShippingPostalCode] = useState('120201');
  const [shippingCountry, setShippingCountry] = useState('Cambodia');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
          Sign in to checkout
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
          Sign in with Google or your email to place your order.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 px-6 py-2.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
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
      if (!isMountedRef.current) return;
      navigate(`/orders?placed=${order.id}`);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message || 'Unable to place order');
        setSubmitting(false);
      }
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-sm text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FA5A38]/20 focus:border-[#FA5A38] transition-colors';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 animate-fade-in">
      <div className="mb-7 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Checkout
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Confirm your delivery address and preferred payment method.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:text-[#FA5A38] transition-colors whitespace-nowrap shrink-0"
        >
          ← Back to Bag
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <form
          onSubmit={handleCheckout}
          className="lg:col-span-7 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#16161B] p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-base font-bold text-neutral-900 dark:text-white">
            Delivery Details
          </h2>

          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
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
              className={inputCls}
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
              className={inputCls}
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
                className={inputCls}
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
                className={inputCls}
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
                className={inputCls}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 space-y-3">
            <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
              Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  id: 'cod',
                  title: 'Cash on Delivery',
                  subtitle: 'Pay when your clothes arrive',
                },
                {
                  id: 'card',
                  title: 'Card / Direct Order',
                  subtitle: 'Instant order confirmation',
                },
              ].map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors flex items-start justify-between gap-3 ${
                      selected
                        ? 'border-[#FA5A38] bg-[#FFF7F4] dark:bg-[#241612]'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] hover:border-neutral-300 dark:hover:border-neutral-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-neutral-900 dark:text-white">
                        {method.title}
                      </div>
                      <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        {method.subtitle}
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        selected
                          ? 'border-[#FA5A38]'
                          : 'border-neutral-300 dark:border-neutral-600'
                      }`}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-[#FA5A38]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !(cart.items || []).length}
            className="w-full py-3 rounded-xl bg-[#FA5A38] hover:bg-[#E04726] text-white text-sm font-semibold transition-colors disabled:opacity-50 shadow-xs"
          >
            {submitting ? 'Placing order...' : `Place Order (${formatCurrency(cart.totalAmount)})`}
          </button>
        </form>

        <div className="lg:col-span-5 rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-[#FAFAFB] dark:bg-[#16161B] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Bag Items ({(cart.items || []).length})
            </h2>
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {Number(cart.totalAmount || 0) >= 60 ? 'Free Delivery' : 'Standard Delivery'}
            </span>
          </div>

          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {(cart.items || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <div className="font-semibold text-neutral-900 dark:text-white truncate">
                    {item.productName} × {item.quantity}
                  </div>
                  <div className="text-xs text-neutral-500 dark:text-neutral-400">
                    Size {item.size} · {item.color}
                  </div>
                </div>
                <span className="font-bold tabular-nums text-neutral-900 dark:text-white">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-baseline">
            <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
              Total USD
            </span>
            <span className="text-xl font-extrabold tabular-nums text-neutral-900 dark:text-white">
              {formatCurrency(cart.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

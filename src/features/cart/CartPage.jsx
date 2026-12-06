import React from 'react';
import { navigate } from '../../shared/router.js';
import { TrashIcon } from '../../shared/components/Icons.jsx';
import { formatCurrency } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from './CartContext.jsx';

export function CartPage() {
  const { user } = useAuth();
  const { cart, updateQuantity, removeItem } = useCart();
  const items = cart.items || [];

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-up">
        <h1 className="font-display text-3xl font-semibold text-neutral-900 dark:text-white">
          Sign in to view your shopping bag
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-2">
          Your saved clothes and checkout details are tied to your Clothes Shop account.
        </p>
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

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mb-8">
        Your Shopping Bag
      </h1>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-12 text-center">
          <p className="text-base font-semibold text-neutral-900 dark:text-white">
            Your bag is empty
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Add shirts, outerwear, or knitwear to get started.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-5 px-6 py-2.5 rounded-xl bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-sm font-semibold"
          >
            Shop Clothes
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B]"
              >
                <img
                  src={item.imageUrl || '/images/prod-cotton-tee.jpg'}
                  alt={item.productName}
                  className="w-24 h-28 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0"
                />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                        {item.productName}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Size {item.size} · {item.color}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                      className="text-neutral-400 hover:text-neutral-900 dark:hover:text-white p-1"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <div className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-700">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.id, item.quantity - 1)
                            : removeItem(item.id)
                        }
                        className="px-3 py-1 text-xs font-semibold"
                      >
                        −
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-1 text-xs font-semibold"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-base font-semibold tabular-nums text-neutral-900 dark:text-white">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] p-6 space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Order Summary
            </h2>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-300">Subtotal</span>
              <span className="font-semibold tabular-nums">{formatCurrency(cart.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-300">Delivery</span>
              <span className="font-medium text-neutral-900 dark:text-white font-semibold">
                {cart.totalAmount >= 60 ? 'Free' : '$4.00 (Free at $60+)'}
              </span>
            </div>
            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-baseline">
              <span className="text-sm font-semibold">Total</span>
              <span className="text-xl font-bold tabular-nums text-neutral-900 dark:text-white">
                {formatCurrency(cart.totalAmount)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-3 rounded-xl bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-sm font-semibold transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

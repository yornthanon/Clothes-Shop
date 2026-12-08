import React from 'react';
import { navigate } from '../../shared/router.js';
import { CloseIcon, TrashIcon } from '../../shared/components/Icons.jsx';
import { formatCurrency } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from './CartContext.jsx';

export function CartDrawer({ open, onClose }) {
  const { user } = useAuth();
  const { cart, updateQuantity, removeItem } = useCart();

  if (!open) return null;

  const items = cart.items || [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px] animate-fade-in">
      <div className="w-full max-w-md h-full bg-white dark:bg-[#16161B] border-l border-neutral-200 dark:border-neutral-800 shadow-2xl flex flex-col animate-slide-right">
        <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
          <h2 className="text-xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!user ? (
            <div className="text-center py-12">
              <p className="text-sm text-neutral-600 dark:text-neutral-300">
                Sign in to save items in your shopping bag and checkout.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/login');
                }}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-semibold transition-colors"
              >
                Sign in
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm font-medium text-neutral-900 dark:text-white">
                Your shopping bag is empty
              </p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                Explore our newest clothes to add items here.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/shop');
                }}
                className="mt-4 px-5 py-2.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-semibold transition-colors"
              >
                Browse Clothes
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-neutral-100 dark:border-neutral-800"
              >
                <img
                  src={item.imageUrl || '/images/prod-cotton-tee.jpg'}
                  alt={item.productName}
                  referrerPolicy="no-referrer"
                  className="w-16 h-20 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                      {item.productName}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove item"
                      className="text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    Size {item.size} · {item.color}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-700">
                      <button
                        type="button"
                        onClick={() =>
                          item.quantity > 1
                            ? updateQuantity(item.id, item.quantity - 1)
                            : removeItem(item.id)
                        }
                        className="px-2 py-0.5 text-xs font-semibold hover:text-[#FA5A38] transition-colors"
                      >
                        −
                      </button>
                      <span className="px-2 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-2 py-0.5 text-xs font-semibold hover:text-[#FA5A38] transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-neutral-900 dark:text-white">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {user && items.length > 0 && (
          <div className="p-6 border-t border-neutral-200 dark:border-neutral-800 space-y-3 bg-neutral-50/70 dark:bg-[#121216]">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-400">Subtotal</span>
              <span className="text-lg font-semibold tabular-nums text-neutral-900 dark:text-white">
                {formatCurrency(cart.totalAmount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/cart');
                }}
                className="py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] hover:border-[#FA5A38] text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-colors"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/checkout');
                }}
                className="py-2.5 rounded-xl bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-semibold transition-colors"
              >
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate, useLocation } from '../../shared/router.js';
import { formatCurrency, formatShortDate } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';

const STEPS = [
  { key: 'PENDING', label: 'Order Placed' },
  { key: 'PAID', label: 'Confirmed' },
  { key: 'SHIPPED', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

function getStepIndex(status) {
  const s = String(status || 'PENDING').toUpperCase();
  if (s === 'DELIVERED') return 3;
  if (s === 'SHIPPED') return 2;
  if (s === 'PAID') return 1;
  if (s === 'CANCELLED') return -1;
  return 0;
}

export function OrdersPage() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { search } = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('ALL');

  const placedId = new URLSearchParams(search).get('placed');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    let active = true;
    apiRequest('/api/orders/me')
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const filteredOrders = useMemo(() => {
    if (tab === 'ACTIVE') {
      return orders.filter((o) => o.status === 'PENDING' || o.status === 'PAID' || o.status === 'SHIPPED');
    }
    if (tab === 'DELIVERED') {
      return orders.filter((o) => o.status === 'DELIVERED');
    }
    return orders;
  }, [orders, tab]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
          Sign in to your account
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2">
          Track your clothing deliveries and saved shopping bag.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-5 px-6 py-2.5 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-xs font-bold uppercase tracking-wider"
        >
          Sign in
        </button>
      </div>
    );
  }

  const activeDeliveries = orders.filter((o) => o.status === 'PENDING' || o.status === 'PAID' || o.status === 'SHIPPED').length;
  const totalSpent = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-in">
      {/* Shopper Account Hero Card — Distinct E-Commerce Member Portal Style */}
      <section className="rounded-2xl bg-[#111113] dark:bg-[#141418] text-white border border-neutral-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white text-[#111113] flex items-center justify-center text-xl font-extrabold shrink-0">
            {(user.fullName || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <span className="inline-block px-2 py-0.5 rounded bg-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
              Shopper Account
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight mt-1">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-xs text-neutral-400 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t md:border-t-0 md:border-l border-neutral-800 pt-4 md:pt-0 md:pl-6">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-400">Orders</p>
            <p className="text-xl font-extrabold tabular-nums mt-0.5">{orders.length}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-400">In Transit</p>
            <p className="text-xl font-extrabold tabular-nums text-white mt-0.5">{activeDeliveries}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-400">Spent</p>
            <p className="text-xl font-extrabold tabular-nums mt-0.5">{formatCurrency(totalSpent)}</p>
          </div>
        </div>
      </section>

      {placedId && (
        <div className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-[#1C1C22] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-neutral-900 dark:text-white">
              Order #{placedId} confirmed!
            </p>
            <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-0.5">
              Thank you for shopping with Clothes Shop. We are packing your garments now.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-4 py-2 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-bold uppercase tracking-wider shrink-0"
          >
            Keep Shopping
          </button>
        </div>
      )}

      {/* Quick Actions & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div className="flex items-center gap-2">
          {[
            { key: 'ALL', label: `All Orders (${orders.length})` },
            { key: 'ACTIVE', label: `In Progress (${activeDeliveries})` },
            { key: 'DELIVERED', label: 'Delivered' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                tab === item.key
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                  : 'bg-neutral-100 dark:bg-[#141418] text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs font-bold hover:border-[#111113] dark:hover:border-white transition-colors"
          >
            Bag ({itemCount})
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-3.5 py-1.5 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-xs font-bold transition-colors"
          >
            Shop Clothes
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Shopper Order Cards with Visual Delivery Stepper */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-neutral-100 dark:bg-[#141418] animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-12 text-center bg-neutral-50 dark:bg-[#141418]">
          <p className="text-base font-bold text-neutral-900 dark:text-white">No orders in this view</p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Browse our latest clothing drops to place your first order.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-4 px-5 py-2.5 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-bold uppercase tracking-wider"
          >
            Browse Clothes
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const stepIdx = getStepIndex(order.status);
            const isCancelled = stepIdx === -1;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden"
              >
                <div className="px-6 py-4 bg-neutral-50 dark:bg-[#1C1C22] border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-bold">
                        Order Placed
                      </span>
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {formatShortDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-bold">
                        Total
                      </span>
                      <span className="font-extrabold tabular-nums text-neutral-900 dark:text-white">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400 font-bold">
                        Deliver To
                      </span>
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {order.shippingName} · {order.shippingCity}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-bold text-neutral-600 dark:text-neutral-300">
                      #{order.id}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider ${
                        isCancelled
                          ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                          : order.status === 'DELIVERED'
                          ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                          : 'bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Visual Delivery Stepper */}
                  {!isCancelled && (
                    <div className="grid grid-cols-4 gap-2">
                      {STEPS.map((st, idx) => {
                        const reached = idx <= stepIdx;
                        return (
                          <div key={st.key} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-colors ${
                                reached ? 'bg-[#111113] dark:bg-white' : 'bg-neutral-200 dark:bg-neutral-800'
                              }`}
                            />
                            <p
                              className={`text-[11px] font-semibold ${
                                reached
                                  ? 'text-neutral-900 dark:text-white'
                                  : 'text-neutral-400 dark:text-neutral-500'
                              }`}
                            >
                              {st.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Garment List */}
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {(order.items || []).map((item) => (
                      <div key={item.id} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                        <div>
                          <p className="font-bold text-neutral-900 dark:text-white">
                            {item.productName}
                          </p>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Size {item.size} · {item.color} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-bold tabular-nums text-neutral-900 dark:text-white">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

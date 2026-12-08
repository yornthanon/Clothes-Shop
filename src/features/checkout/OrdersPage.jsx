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
          className="mt-5 px-6 py-2.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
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

  const getStatusBadgeClasses = (status) => {
    const s = String(status || 'PENDING').toUpperCase();
    if (s === 'DELIVERED') {
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
    }
    if (s === 'SHIPPED') {
      return 'bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/60';
    }
    if (s === 'PAID') {
      return 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60';
    }
    if (s === 'CANCELLED') {
      return 'bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
    }
    return 'bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 animate-fade-in">
      {/* Clean Light Shopper Summary Header */}
      <section className="rounded-2xl bg-[#FFF8F6] dark:bg-[#141418] border border-orange-100 dark:border-neutral-800 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FA5A38] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
            {(user.fullName || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs font-semibold text-[#FA5A38]">Shopper Account</p>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-0.5">
              Welcome back, {user.fullName}
            </h1>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-5 sm:gap-8 border-t md:border-t-0 md:border-l border-orange-100 dark:border-neutral-800 pt-4 md:pt-0 md:pl-7">
          <div>
            <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">Orders</p>
            <p className="text-xl font-extrabold tabular-nums text-neutral-900 dark:text-white mt-0.5">
              {orders.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">In Transit</p>
            <p className="text-xl font-extrabold tabular-nums text-[#FA5A38] mt-0.5">
              {activeDeliveries}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">Spent</p>
            <p className="text-xl font-extrabold tabular-nums text-neutral-900 dark:text-white mt-0.5">
              {formatCurrency(totalSpent)}
            </p>
          </div>
        </div>
      </section>

      {placedId && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                Order #{placedId} confirmed
              </p>
              <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-0.5">
                Thank you for shopping with Clothes Shop. We are packing your garments now.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-4 py-2 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            Continue Shopping
          </button>
        </div>
      )}

      {/* Quick Actions & Clean Segmented Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#141418] self-start">
          {[
            { key: 'ALL', label: `All Orders (${orders.length})` },
            { key: 'ACTIVE', label: `In Progress (${activeDeliveries})` },
            { key: 'DELIVERED', label: 'Delivered' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                tab === item.key
                  ? 'bg-white dark:bg-[#1C1C22] text-[#FA5A38] shadow-xs'
                  : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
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
            className="px-3.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:border-[#FA5A38] hover:text-[#FA5A38] transition-colors whitespace-nowrap shrink-0"
          >
            Bag ({itemCount})
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-3.5 py-1.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Shop Clothes
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Shopper Order Cards with Clean Delivery Stepper */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-neutral-100 dark:bg-[#141418] animate-pulse" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-12 text-center bg-neutral-50/70 dark:bg-[#141418]">
          <p className="text-base font-bold text-neutral-900 dark:text-white">No orders in this view</p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Browse our latest clothing drops to place your first order.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-4 px-5 py-2.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
          >
            Browse Clothes
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const stepIdx = getStepIndex(order.status);
            const isCancelled = stepIdx === -1;
            const isDelivered = String(order.status || '').toUpperCase() === 'DELIVERED';

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden"
              >
                <div className="px-6 py-4 bg-neutral-50/70 dark:bg-[#1A1A20] border-b border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <div>
                      <span className="block text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">
                        Order Placed
                      </span>
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {formatShortDate(order.createdAt)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">
                        Total
                      </span>
                      <span className="font-bold tabular-nums text-neutral-900 dark:text-white">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">
                        Deliver To
                      </span>
                      <span className="font-semibold text-neutral-900 dark:text-white">
                        {order.shippingName} · {order.shippingCity}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-semibold text-neutral-500 dark:text-neutral-400">
                      #{order.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide ${getStatusBadgeClasses(order.status)}`}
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
                                reached
                                  ? isDelivered
                                    ? 'bg-emerald-500'
                                    : 'bg-[#FA5A38]'
                                  : 'bg-neutral-200 dark:bg-neutral-800'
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
                          <p className="font-semibold text-neutral-900 dark:text-white">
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
    </div>
  );
}

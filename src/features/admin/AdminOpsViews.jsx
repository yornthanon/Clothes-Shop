import React, { useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { PlusIcon, TrashIcon } from '../../shared/components/Icons.jsx';
import { navigate } from '../../shared/router.js';
import { formatCurrency, formatShortDate } from '../../shared/utils/format.js';

export function AdminAnalyticsView({
  title = 'Store Dashboard',
  analytics,
  orders,
  products,
  onNavigateView,
  onQuickAddProduct,
  onQuickCreateOrder,
}) {
  const stats = analytics || {
    products: 0,
    orders: 0,
    customers: 0,
    revenue: 0,
    lowStock: 0,
    pendingReturns: 0,
    activePromos: 0,
    ordersByStatus: {},
  };

  const statuses = ['DELIVERED', 'SHIPPED', 'PAID', 'PENDING', 'CANCELLED'];
  const totalOrders = Math.max(1, stats.orders || 1);

  const weeklySales = [
    { day: 'Mon', amount: 340 },
    { day: 'Tue', amount: 520 },
    { day: 'Wed', amount: 460 },
    { day: 'Thu', amount: 690 },
    { day: 'Fri', amount: 610 },
    { day: 'Sat', amount: 890 },
    { day: 'Sun', amount: 740 },
  ];
  const maxSale = 920;

  const lowStockProducts = (products || [])
    .map((p) => {
      const totalStock = (p.variants || []).reduce((sum, v) => sum + Number(v.stock || 0), 0);
      return { ...p, totalStock };
    })
    .sort((a, b) => a.totalStock - b.totalStock)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-neutral-900 dark:text-white">
            {title}
          </h1>
          <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
            Live apparel sales, order fulfillment, and stock health.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onQuickCreateOrder && (
            <button
              type="button"
              onClick={onQuickCreateOrder}
              className="px-3.5 py-2 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-bold hover:opacity-90 transition-opacity"
            >
              + Create order
            </button>
          )}
          {onQuickAddProduct && (
            <button
              type="button"
              onClick={onQuickAddProduct}
              className="px-4 py-2 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-xs font-bold transition-colors"
            >
              + Add clothes
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Cards in Monochrome White / Black / Gray */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Gross Revenue
          </p>
          <p className="text-[28px] font-extrabold tracking-tight mt-2 tabular-nums text-neutral-900 dark:text-white">
            {formatCurrency(stats.revenue)}
          </p>
          <p className="text-xs font-semibold text-neutral-900 dark:text-white mt-1">
            +14.2% <span className="text-neutral-400 font-normal">vs last period</span>
          </p>
        </div>

        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Total Orders
          </p>
          <p className="text-[28px] font-extrabold tracking-tight mt-2 tabular-nums text-neutral-900 dark:text-white">
            {stats.orders}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {stats.customers} registered shoppers
          </p>
        </div>

        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Active Clothes
          </p>
          <p className="text-[28px] font-extrabold tracking-tight mt-2 tabular-nums text-neutral-900 dark:text-white">
            {stats.products}
          </p>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {stats.activePromos} live promo codes
          </p>
        </div>

        <div className="p-5 rounded-xl border border-neutral-800 bg-[#111113] dark:bg-[#1C1C22] text-white">
          <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Low Stock Alerts
          </p>
          <p className="text-[28px] font-extrabold tracking-tight mt-2 tabular-nums text-white">
            {stats.lowStock}
          </p>
          <p className="text-xs text-neutral-300 mt-1">
            {stats.pendingReturns} open return requests
          </p>
        </div>
      </div>

      {/* Charts Row: Revenue Trend + Fulfillment Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-extrabold text-neutral-900 dark:text-white">
                Weekly Revenue Trend
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Daily store sales across all clothing lines
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-neutral-100 dark:bg-[#1C1C22] text-[11px] font-bold text-neutral-700 dark:text-neutral-300">
              Last 7 days
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {weeklySales.map((bar, idx) => {
              const pct = Math.round((bar.amount / maxSale) * 100);
              const isPeak = idx === 5;
              return (
                <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-bold tabular-nums text-neutral-500 dark:text-neutral-400">
                    ${bar.amount}
                  </span>
                  <div className="w-full max-w-[38px] bg-neutral-100 dark:bg-[#1C1C22] rounded-t-lg h-full flex items-end overflow-hidden">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        isPeak ? 'bg-[#111113] dark:bg-white' : 'bg-neutral-400 dark:bg-neutral-600'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-neutral-600 dark:text-neutral-300">
                    {bar.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-neutral-900 dark:text-white">
              Order Fulfillment Pipeline
            </h2>
            {onNavigateView && (
              <button
                type="button"
                onClick={() => onNavigateView('orders')}
                className="text-xs font-bold text-neutral-900 dark:text-white hover:underline"
              >
                Manage →
              </button>
            )}
          </div>
          <div className="space-y-3">
            {statuses.map((st) => {
              const count = Number((stats.ordersByStatus && stats.ordersByStatus[st]) || 0);
              const pct = Math.round((count / totalOrders) * 100);
              const barColor =
                st === 'PENDING' || st === 'SHIPPED'
                  ? 'bg-[#111113] dark:bg-white'
                  : st === 'CANCELLED'
                  ? 'bg-neutral-400 dark:bg-neutral-600'
                  : 'bg-[#111113] dark:bg-white';
              return (
                <div key={st} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-neutral-800 dark:text-neutral-200">{st}</span>
                    <span className="tabular-nums font-semibold text-neutral-500">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-neutral-100 dark:bg-[#1C1C22] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Split: Recent Orders + Inventory Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-neutral-900 dark:text-white">
              Recent Customer Orders
            </h2>
            {onNavigateView && (
              <button
                type="button"
                onClick={() => onNavigateView('orders')}
                className="text-xs font-bold text-neutral-900 dark:text-white hover:underline"
              >
                All orders →
              </button>
            )}
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {(orders || []).slice(0, 6).map((o) => (
              <div key={o.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-neutral-900 dark:text-white tabular-nums">
                    #{o.id} · {o.shippingName}
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400">
                    {formatShortDate(o.createdAt)} · {(o.items || []).length} line items
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      o.status === 'PENDING' || o.status === 'SHIPPED'
                        ? 'bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'
                    }`}
                  >
                    {o.status}
                  </span>
                  <span className="font-extrabold tabular-nums text-neutral-900 dark:text-white w-16 text-right">
                    {formatCurrency(o.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-neutral-900 dark:text-white">
              Stock Watchlist
            </h2>
            {onNavigateView && (
              <button
                type="button"
                onClick={() => onNavigateView('inventory')}
                className="text-xs font-bold text-neutral-900 dark:text-white hover:underline"
              >
                Inventory →
              </button>
            )}
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {lowStockProducts.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="w-9 h-10 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-neutral-900 dark:text-white truncate">{p.name}</p>
                    <p className="text-neutral-500 dark:text-neutral-400">
                      {formatCurrency(p.price)}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-bold tabular-nums shrink-0 ${
                    p.totalStock <= 35
                      ? 'bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  {p.totalStock} left
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminInventoryView({ inventory, onRefresh }) {
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const handleSaveStock = async (variantId, currentStock) => {
    setSavingId(variantId);
    try {
      const next = Number(drafts[variantId] ?? currentStock);
      await apiRequest(`/api/admin/inventory/${variantId}`, {
        method: 'PATCH',
        body: { stock: next },
      });
      await onRefresh();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-tight">Inventory</h1>
        <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
          Adjust size and color stock counts in real time.
        </p>
      </div>

      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A20] border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Garment</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">Color</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3 pr-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
              {(inventory || []).map((row) => (
                <tr key={row.variantId} className="hover:bg-neutral-50 dark:hover:bg-white/[0.03]">
                  <td className="py-2.5 pl-4 pr-3 font-bold">{row.productName}</td>
                  <td className="py-2.5 px-3 text-neutral-500">{row.category}</td>
                  <td className="py-2.5 px-3 font-bold">{row.size}</td>
                  <td className="py-2.5 px-3 text-neutral-600 dark:text-neutral-300">{row.color}</td>
                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      value={drafts[row.variantId] ?? row.stock}
                      onChange={(e) =>
                        setDrafts((prev) => ({ ...prev, [row.variantId]: e.target.value }))
                      }
                      className="w-20 px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] text-xs tabular-nums"
                    />
                  </td>
                  <td className="py-2.5 px-3 pr-4 text-right">
                    <button
                      type="button"
                      disabled={savingId === row.variantId}
                      onClick={() => handleSaveStock(row.variantId, row.stock)}
                      className="px-3 py-1 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-bold hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                    >
                      {savingId === row.variantId ? 'Saving' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminCustomersView({ customers, onRefresh }) {
  const toggleCustomer = async (c) => {
    await apiRequest(`/api/admin/customers/${c.id}`, {
      method: 'PATCH',
      body: { enabled: !c.enabled },
    });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-tight">Customers</h1>
        <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
          Manage registered shopper accounts.
        </p>
      </div>
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-neutral-50 dark:bg-[#1A1A20] border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              <th className="py-3 pl-4 pr-3">Name</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Joined</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 pr-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70">
            {(customers || []).map((c) => (
              <tr key={c.id}>
                <td className="py-3 pl-4 pr-3 font-bold">{c.fullName}</td>
                <td className="py-3 px-3 text-neutral-500">{c.email}</td>
                <td className="py-3 px-3 text-neutral-500">{formatShortDate(c.createdAt)}</td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                      c.enabled
                        ? 'bg-[#111113] text-white dark:bg-white dark:text-[#111113]'
                        : 'bg-neutral-200 text-neutral-900 dark:bg-neutral-800 dark:text-white'
                    }`}
                  >
                    {c.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-3 px-3 pr-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleCustomer(c)}
                    className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-bold hover:border-[#111113] dark:hover:border-white"
                  >
                    {c.enabled ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminMarketingView({ promotions, onRefresh }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [percentOff, setPercentOff] = useState('15');

  const handleAddPromo = async (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return;
    await apiRequest('/api/admin/promotions', {
      method: 'POST',
      body: { code: code.trim(), name: name.trim(), percentOff: Number(percentOff || 10), minOrder: 40 },
    });
    setCode('');
    setName('');
    await onRefresh();
  };

  const handleDelete = async (id) => {
    await apiRequest(`/api/admin/promotions/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-tight">Promotions &amp; Discounts</h1>
        <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
          Create promo codes for seasonal clothing drops.
        </p>
      </div>

      <form
        onSubmit={handleAddPromo}
        className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. AUTUMN20)"
          className="px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Campaign description"
          className="sm:col-span-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            max="90"
            value={percentOff}
            onChange={(e) => setPercentOff(e.target.value)}
            className="w-20 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
          />
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] font-bold"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] divide-y divide-neutral-100 dark:divide-neutral-800">
        {(promotions || []).map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-neutral-900 dark:text-white">
                <span className="px-2 py-0.5 rounded bg-[#111113] text-white dark:bg-white dark:text-[#111113] mr-2 font-mono">
                  {p.code}
                </span>
                {p.name}
              </p>
              <p className="text-neutral-500 mt-1">
                {p.percentOff}% off · Min order {formatCurrency(p.minOrder)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(p.id)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            >
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReturnsView({ returnsList, onRefresh }) {
  const updateStatus = async (id, status) => {
    await apiRequest(`/api/admin/returns/${id}`, {
      method: 'PATCH',
      body: { status },
    });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold tracking-tight">Returns &amp; exchanges</h1>
        <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
          Review size exchanges and refund requests.
        </p>
      </div>
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] divide-y divide-neutral-100 dark:divide-neutral-800">
        {(returnsList || []).map((r) => (
          <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
            <div>
              <p className="font-bold text-neutral-900 dark:text-white">
                Order #{r.orderId} · {r.customerEmail}
              </p>
              <p className="text-neutral-500 mt-0.5">{r.reason}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 font-bold">
                {r.status}
              </span>
              <button
                type="button"
                onClick={() => updateStatus(r.id, 'APPROVED')}
                className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-[#111113] dark:hover:border-white font-bold"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => updateStatus(r.id, 'REFUNDED')}
                className="px-2.5 py-1 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] font-bold"
              >
                Refund
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminChannelsView({ categories, onRefresh }) {
  const [catName, setCatName] = useState('');

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await apiRequest('/api/admin/categories', {
      method: 'POST',
      body: { name: catName.trim(), description: `${catName.trim()} clothing collection` },
    });
    setCatName('');
    await onRefresh();
  };

  const handleDeleteCategory = async (id) => {
    await apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight">Storefront Categories</h1>
          <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
            Organize clothing categories shown on the Clothes Shop storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-3.5 py-2 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-bold"
        >
          Open Storefront ↗
        </button>
      </div>

      <form
        onSubmit={handleAddCategory}
        className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] flex gap-2 text-xs"
      >
        <input
          type="text"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          placeholder="New clothing category name (e.g. Linen Shirts)"
          className="flex-1 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] font-bold"
        >
          Add category
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {(categories || []).map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] flex items-start justify-between"
          >
            <div>
              <p className="text-sm font-bold text-neutral-900 dark:text-white">{c.name}</p>
              <p className="text-xs text-neutral-500 mt-0.5">/{c.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteCategory(c.id)}
              className="p-1 rounded text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              aria-label={`Delete ${c.name}`}
            >
              <TrashIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

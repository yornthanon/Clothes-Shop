import React, { useMemo, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { PlusIcon, TrashIcon } from '../../shared/components/Icons.jsx';
import { navigate } from '../../shared/router.js';
import { formatCurrency, formatShortDate } from '../../shared/utils/format.js';

export function AdminAnalyticsView({
  analytics,
  orders,
  products,
  categories,
  onNavigateView,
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

  const monthlyTarget = 2500;
  const targetPct = Math.min(100, Math.max(8, Math.round((Number(stats.revenue || 0) / monthlyTarget) * 100)));

  const categoryBreakdown = useMemo(() => {
    const counts = new Map();
    for (const c of categories || []) {
      counts.set(c.name, { name: c.name, stockValue: 0, itemCount: 0 });
    }
    for (const p of products || []) {
      const cat = p.categoryName || 'Apparel';
      const entry = counts.get(cat) || { name: cat, stockValue: 0, itemCount: 0 };
      const stock = (p.variants || []).reduce((acc, v) => acc + Number(v.stock || 0), 0);
      entry.stockValue += Number(p.price || 0) * Math.max(1, stock);
      entry.itemCount += 1;
      counts.set(cat, entry);
    }
    const list = Array.from(counts.values())
      .filter((x) => x.itemCount > 0)
      .sort((a, b) => b.stockValue - a.stockValue)
      .slice(0, 4);
    const totalVal = Math.max(1, list.reduce((s, x) => s + x.stockValue, 0));
    const shades = ['#FF7A00', '#FB923C', '#FDBA74', '#FED7AA'];
    return {
      totalVal,
      items: list.map((item, idx) => ({
        ...item,
        pct: Math.round((item.stockValue / totalVal) * 100),
        color: shades[idx % shades.length],
      })),
    };
  }, [products, categories]);

  const genderBreakdown = useMemo(() => {
    const map = { WOMEN: 0, MEN: 0, UNISEX: 0, KIDS: 0 };
    for (const p of products || []) {
      const key = p.gender && map[p.gender] !== undefined ? p.gender : 'UNISEX';
      map[key] += 1;
    }
    const total = Math.max(1, (products || []).length);
    return [
      { label: 'Women', count: map.WOMEN, pct: Math.round((map.WOMEN / total) * 100) },
      { label: 'Men', count: map.MEN, pct: Math.round((map.MEN / total) * 100) },
      { label: 'Unisex', count: map.UNISEX, pct: Math.round((map.UNISEX / total) * 100) },
      { label: 'Kids', count: map.KIDS, pct: Math.round((map.KIDS / total) * 100) },
    ];
  }, [products]);

  const funnelSteps = [
    { label: 'All Orders', count: stats.orders || 0, color: 'bg-[#FFE5CE] dark:bg-[#3A2414]' },
    { label: 'Paid', count: Number(stats.ordersByStatus?.PAID || 0), color: 'bg-[#FFD2A8] dark:bg-[#523018]' },
    { label: 'Shipped', count: Number(stats.ordersByStatus?.SHIPPED || 0), color: 'bg-[#FFB978] dark:bg-[#74401B]' },
    { label: 'Delivered', count: Number(stats.ordersByStatus?.DELIVERED || 0), color: 'bg-[#FF9A40] dark:bg-[#9C521C]' },
    { label: 'Pending', count: Number(stats.ordersByStatus?.PENDING || 0), color: 'bg-[#FF7A00]' },
  ];
  const maxFunnel = Math.max(1, ...funnelSteps.map((f) => f.count));

  // Donut ring arc geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <div className="space-y-4">
      {/* Row 1 & 2: Left 8 Cols (3 KPIs + Revenue Analytics + Monthly Target) & Right 4 Cols (Top Categories Donut) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-8 flex flex-col gap-4">
          {/* 3 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-[#FFF3E8] dark:bg-[#24170E] border border-[#FFE0C4] dark:border-amber-900/40 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-700 dark:text-orange-100">Total Sales</p>
                <span className="w-7 h-7 rounded-lg bg-[#FF7A00] text-white flex items-center justify-center text-xs font-extrabold">
                  $
                </span>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-3 tabular-nums">
                {formatCurrency(stats.revenue)}
              </p>
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                +14.2% <span className="text-slate-500 dark:text-neutral-400 font-normal">vs last month</span>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600 dark:text-neutral-300">Total Orders</p>
                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#1C1C22] text-slate-600 dark:text-neutral-300 flex items-center justify-center text-xs font-bold">
                  #
                </span>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-3 tabular-nums">
                {stats.orders}
              </p>
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                +8.4% <span className="text-slate-500 dark:text-neutral-400 font-normal">orders processed</span>
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-600 dark:text-neutral-300">Catalog Items</p>
                <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#1C1C22] text-slate-600 dark:text-neutral-300 flex items-center justify-center text-xs font-bold">
                  CS
                </span>
              </div>
              <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-3 tabular-nums">
                {stats.products}
              </p>
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                {stats.customers} <span className="text-slate-500 dark:text-neutral-400 font-normal">registered users</span>
              </p>
            </div>
          </div>

          {/* Middle Split: Revenue Analytics Curve + Monthly Target Gauge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
            <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                    Revenue Analytics
                  </h2>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 bg-[#FF7A00] inline-block" /> Revenue
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-0.5 border-t border-dashed border-orange-300 inline-block" /> Orders
                    </span>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-lg bg-[#FF7A00] text-white text-[11px] font-bold">
                  Last 7 Days
                </span>
              </div>

              <div className="relative pt-2">
                <svg viewBox="0 0 420 155" className="w-full h-40 overflow-visible" role="img" aria-label="Revenue trend chart">
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF7A00" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#FF7A00" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {/* Grid lines */}
                  {[30, 65, 100, 130].map((y) => (
                    <line key={y} x1="12" y1={y} x2="408" y2={y} stroke="currentColor" className="text-slate-100 dark:text-neutral-800" strokeWidth="1" />
                  ))}
                  {/* Soft area under revenue line */}
                  <path
                    d="M 16 108 C 58 84, 92 98, 134 74 C 176 50, 212 88, 254 44 C 296 66, 344 58, 404 68 L 404 134 L 16 134 Z"
                    fill="url(#revFill)"
                  />
                  {/* Orders dashed curve */}
                  <path
                    d="M 16 124 C 58 116, 92 122, 134 104 C 176 92, 212 114, 254 88 C 296 100, 344 96, 404 102"
                    fill="none"
                    stroke="#FDBA74"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  {/* Revenue solid curve */}
                  <path
                    d="M 16 108 C 58 84, 92 98, 134 74 C 176 50, 212 88, 254 44 C 296 66, 344 58, 404 68"
                    fill="none"
                    stroke="#FF7A00"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Highlight node */}
                  <circle cx="254" cy="44" r="4.5" fill="#FF7A00" stroke="#FFFFFF" strokeWidth="2" />
                  <g transform="translate(216, 10)">
                    <rect width="76" height="24" rx="6" fill="#FFFFFF" stroke="#E2E8F0" />
                    <text x="38" y="16" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0F172A">
                      {formatCurrency(stats.revenue)}
                    </text>
                  </g>
                  {/* Day labels */}
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                    <text key={d} x={18 + i * 64} y="150" fontSize="10" fill="#94A3B8" textAnchor="middle">
                      {d}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Monthly Target
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigateView && onNavigateView('orders')}
                  className="text-xs font-bold text-[#FF7A00] hover:underline"
                >
                  Orders
                </button>
              </div>

              <div className="flex flex-col items-center my-2">
                <svg viewBox="0 0 180 100" className="w-44 h-24 overflow-visible" aria-label="Monthly sales target progress">
                  <path
                    d="M 18 90 A 72 72 0 0 1 162 90"
                    fill="none"
                    stroke="currentColor"
                    className="text-[#FFEAD6] dark:text-[#2D1D11]"
                    strokeWidth="14"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 18 90 A 72 72 0 0 1 162 90"
                    fill="none"
                    stroke="#FF7A00"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.round((targetPct / 100) * 226)} 226`}
                  />
                  <text x="90" y="74" textAnchor="middle" fontSize="22" fontWeight="800" className="fill-slate-900 dark:fill-white">
                    {targetPct}%
                  </text>
                  <text x="90" y="92" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#16A34A">
                    +12% vs last month
                  </text>
                </svg>
                <p className="text-xs font-bold text-slate-800 dark:text-neutral-200 mt-1">
                  Great Progress!
                </p>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400 text-center">
                  Clothes Shop is tracking smoothly toward goal.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <div className="p-2.5 rounded-xl bg-[#FFF6EE] dark:bg-[#24170E] text-center">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-neutral-400">Target</p>
                  <p className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {formatCurrency(monthlyTarget)}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#FFF6EE] dark:bg-[#24170E] text-center">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-neutral-400">Revenue</p>
                  <p className="text-xs font-extrabold tabular-nums text-slate-900 dark:text-white mt-0.5">
                    {formatCurrency(stats.revenue)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Top Categories Donut Chart */}
        <div className="xl:col-span-4 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Top Categories
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView && onNavigateView('channels')}
              className="text-xs font-bold text-slate-500 hover:text-[#FF7A00] transition-colors"
            >
              See All
            </button>
          </div>

          <div className="flex items-center justify-center my-4">
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                {categoryBreakdown.items.map((cat) => {
                  const dash = (cat.pct / 100) * circumference;
                  const gap = circumference - dash;
                  const offset = runningOffset;
                  runningOffset += dash;
                  return (
                    <circle
                      key={cat.name}
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke={cat.color}
                      strokeWidth="16"
                      strokeDasharray={`${Math.max(0, dash - 3)} ${gap + 3}`}
                      strokeDashoffset={-offset}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold text-slate-400">Stock Value</span>
                <span className="text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(categoryBreakdown.totalVal)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-neutral-800">
            {categoryBreakdown.items.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600 dark:text-neutral-300 font-medium truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-extrabold tabular-nums text-slate-900 dark:text-white">
                  {formatCurrency(cat.stockValue)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Catalog Line Mix + Order Funnel + Recent Orders & Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Catalog Line Breakdown */}
        <div className="lg:col-span-3 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Catalog by Line
            </h2>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white mt-2">
              {stats.products} <span className="text-xs font-semibold text-emerald-600">+Active</span>
            </p>
          </div>
          <div className="space-y-3 mt-4">
            {genderBreakdown.map((g) => (
              <div key={g.label} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="font-semibold text-slate-600 dark:text-neutral-300">{g.label}</span>
                  <span className="font-bold tabular-nums text-slate-900 dark:text-white">{g.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#FFEAD6] dark:bg-[#24170E] overflow-hidden">
                  <div className="h-full rounded-full bg-[#FF7A00]" style={{ width: `${g.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Fulfillment Stepped Funnel */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Order Pipeline
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView && onNavigateView('orders')}
              className="px-2.5 py-1 rounded-lg bg-[#FF7A00] text-white text-[11px] font-bold"
            >
              Manage Orders
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2.5 items-end pt-2">
            {funnelSteps.map((step) => {
              const barHeight = Math.max(18, Math.round((step.count / maxFunnel) * 86));
              return (
                <div key={step.label} className="flex flex-col justify-end h-36">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 truncate">
                    {step.label}
                  </p>
                  <p className="text-base font-extrabold tabular-nums text-slate-900 dark:text-white mb-2">
                    {step.count}
                  </p>
                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${step.color}`}
                    style={{ height: `${barHeight}px` }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Customer Orders */}
        <div className="lg:col-span-4 p-5 rounded-2xl bg-white dark:bg-[#141418] border border-slate-200/80 dark:border-neutral-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Recent Orders
            </h2>
            <button
              type="button"
              onClick={() => onNavigateView && onNavigateView('orders')}
              className="text-xs font-bold text-[#FF7A00] hover:underline"
            >
              View All →
            </button>
          </div>

          <div className="h-3 rounded-lg overflow-hidden flex gap-0.5 mb-3">
            <div className="bg-[#FFE5CE] w-1/4" />
            <div className="bg-[#FFC491] w-1/4" />
            <div className="bg-[#FF9A40] w-1/4" />
            <div className="bg-[#FF7A00] w-1/4" />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-neutral-800">
            {(orders || []).slice(0, 4).map((o) => (
              <div key={o.id} className="py-2 flex items-center justify-between text-xs">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate tabular-nums">
                    #{o.id} · {o.shippingName}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {formatShortDate(o.createdAt)} · {o.status}
                  </p>
                </div>
                <span className="font-extrabold tabular-nums text-slate-900 dark:text-white shrink-0 ml-2">
                  {formatCurrency(o.totalAmount)}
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
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Inventory</h2>
        <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
          Adjust size and color stock counts in real time.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#1A1A20] border-b border-slate-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Garment</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Size</th>
                <th className="py-3 px-3">Color</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3 pr-4 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/70">
              {(inventory || []).map((row) => (
                <tr key={row.variantId} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                  <td className="py-2.5 pl-4 pr-3 font-bold text-slate-900 dark:text-white">{row.productName}</td>
                  <td className="py-2.5 px-3 text-slate-500 dark:text-neutral-400">{row.category}</td>
                  <td className="py-2.5 px-3 font-bold">{row.size}</td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-neutral-300">{row.color}</td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        value={drafts[row.variantId] ?? row.stock}
                        onChange={(e) =>
                          setDrafts((prev) => ({ ...prev, [row.variantId]: e.target.value }))
                        }
                        className="w-20 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] text-xs tabular-nums"
                      />
                      {row.stock <= 8 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 text-[10px] font-bold">
                          Low
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 pr-4 text-right">
                    <button
                      type="button"
                      disabled={savingId === row.variantId}
                      onClick={() => handleSaveStock(row.variantId, row.stock)}
                      className="px-3 py-1 rounded-lg bg-[#FF7A00] hover:bg-[#E86C00] text-white text-xs font-bold transition-colors"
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
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">Customers</h2>
        <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
          Real Google OAuth2 and email shoppers registered in Clothes Shop.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        {(customers || []).length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-neutral-400">
            No registered shoppers yet. Shoppers appear here as soon as they sign in with Google or create an account.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#1A1A20] border-b border-slate-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Name</th>
                <th className="py-3 px-3">Email</th>
                <th className="py-3 px-3">Joined</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 pr-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/70">
              {(customers || []).map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                  <td className="py-3 pl-4 pr-3 font-bold text-slate-900 dark:text-white">{c.fullName}</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-neutral-400">{c.email}</td>
                  <td className="py-3 px-3 text-slate-500 dark:text-neutral-400">{formatShortDate(c.createdAt)}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                        c.enabled
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                      }`}
                    >
                      {c.enabled ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="py-3 px-3 pr-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleCustomer(c)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 text-xs font-bold hover:border-[#FF7A00] transition-colors"
                    >
                      {c.enabled ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function AdminStaffView({ staffList, onRefresh }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [title, setTitle] = useState('Store Staff');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiRequest('/api/admin/staff', {
        method: 'POST',
        body: { fullName: fullName.trim(), email: email.trim(), password, title: title.trim() },
      });
      setFullName('');
      setEmail('');
      setPassword('');
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Unable to create admin account');
    } finally {
      setSaving(false);
    }
  };

  const toggleStaff = async (member) => {
    setError('');
    try {
      await apiRequest(`/api/admin/staff/${member.id}`, {
        method: 'PATCH',
        body: { enabled: !member.enabled },
      });
      await onRefresh();
    } catch (err) {
      setError(err.message || 'Unable to update staff account');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Staff &amp; Admins
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
          Create real administrator accounts and manage access permissions.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-semibold">
          {error}
        </div>
      )}

      <form
        onSubmit={handleAddStaff}
        className="p-4 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs"
      >
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="staff@clothesshop.com"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password (min 6 chars)"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Role title"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#E86C00] text-white font-bold transition-colors"
        >
          <PlusIcon className="w-3.5 h-3.5" />
          <span>{saving ? 'Adding...' : 'Add Admin'}</span>
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-[#1A1A20] border-b border-slate-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              <th className="py-3 pl-4 pr-3">Name</th>
              <th className="py-3 px-3">Email</th>
              <th className="py-3 px-3">Title</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 pr-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/70">
            {(staffList || []).map((s) => (
              <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                <td className="py-3 pl-4 pr-3 font-bold text-slate-900 dark:text-white">{s.fullName}</td>
                <td className="py-3 px-3 text-slate-500 dark:text-neutral-400">{s.email}</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded bg-[#FFF3E8] text-[#E85810] dark:bg-[#24170E] dark:text-[#FF9E44] text-[11px] font-bold">
                    {s.title || 'Admin'}
                  </span>
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                      s.enabled
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {s.enabled ? 'Active' : 'Disabled'}
                  </span>
                </td>
                <td className="py-3 px-3 pr-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleStaff(s)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 text-xs font-bold hover:border-[#FF7A00] transition-colors"
                  >
                    {s.enabled ? 'Disable' : 'Enable'}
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
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Discounts &amp; Promotions
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
          Create promo codes for seasonal clothing drops.
        </p>
      </div>

      <form
        onSubmit={handleAddPromo}
        className="p-4 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
      >
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. AUTUMN20)"
          className="px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Campaign description"
          className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min="0"
            max="90"
            value={percentOff}
            onChange={(e) => setPercentOff(e.target.value)}
            className="w-20 px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
          />
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#E86C00] text-white font-bold transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] divide-y divide-slate-100 dark:divide-neutral-800">
        {(promotions || []).map((p) => (
          <div key={p.id} className="p-4 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                <span className="px-2 py-0.5 rounded bg-[#FFF3E8] text-[#E85810] dark:bg-[#24170E] dark:text-[#FF9E44] mr-2 font-mono">
                  {p.code}
                </span>
                {p.name}
              </p>
              <p className="text-slate-500 mt-1">
                {p.percentOff}% off · Min order {formatCurrency(p.minOrder)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(p.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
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
        <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Returns &amp; exchanges
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
          Review size exchanges and refund requests.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] divide-y divide-slate-100 dark:divide-neutral-800">
        {(returnsList || []).map((r) => {
          const stCls =
            r.status === 'REFUNDED'
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
              : r.status === 'APPROVED'
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300';
          return (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  Order #{r.orderId} · {r.customerEmail}
                </p>
                <p className="text-slate-500 mt-0.5">{r.reason}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded font-bold ${stCls}`}>
                  {r.status}
                </span>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'APPROVED')}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-neutral-700 hover:border-blue-500 font-bold"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(r.id, 'REFUNDED')}
                  className="px-2.5 py-1 rounded-lg bg-[#FF7A00] hover:bg-[#E86C00] text-white font-bold"
                >
                  Refund
                </button>
              </div>
            </div>
          );
        })}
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
          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Storefront Categories
          </h2>
          <p className="text-[13px] text-slate-500 dark:text-neutral-400 mt-0.5">
            Organize clothing categories shown on the Clothes Shop storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#141418] text-slate-700 dark:text-neutral-200 text-xs font-bold hover:border-[#FF7A00]"
        >
          Open Storefront ↗
        </button>
      </div>

      <form
        onSubmit={handleAddCategory}
        className="p-4 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] flex gap-2 text-xs"
      >
        <input
          type="text"
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          placeholder="New clothing category name (e.g. Linen Shirts)"
          className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#E86C00] text-white font-bold transition-colors"
        >
          Add category
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {(categories || []).map((c) => (
          <div
            key={c.id}
            className="p-4 rounded-2xl border border-slate-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] flex items-start justify-between"
          >
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{c.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">/{c.slug}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDeleteCategory(c.id)}
              className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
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

import React, { useMemo, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { CloseIcon, FilterIcon, PlusIcon, SearchIcon } from '../../shared/components/Icons.jsx';
import { formatCurrency, formatShortDate } from '../../shared/utils/format.js';

function getOrderBadges(status) {
  const s = String(status || 'PENDING').toUpperCase();
  if (s === 'DELIVERED') {
    return {
      payment: { label: 'Paid', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
      fulfillment: { label: 'Fulfilled', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
      shipping: { label: 'Delivered', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    };
  }
  if (s === 'SHIPPED') {
    return {
      payment: { label: 'Paid', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
      fulfillment: { label: 'Fulfilled', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
      shipping: { label: 'In transit', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    };
  }
  if (s === 'PAID') {
    return {
      payment: { label: 'Paid', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
      fulfillment: { label: 'Unfulfilled', cls: 'bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300' },
      shipping: { label: '-', cls: 'text-slate-400 dark:text-neutral-500' },
    };
  }
  if (s === 'CANCELLED') {
    return {
      payment: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
      fulfillment: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
      shipping: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
    };
  }
  return {
    payment: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    fulfillment: { label: 'Unfulfilled', cls: 'bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-300' },
    shipping: { label: 'Label created', cls: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
  };
}

export function AdminOrdersView({
  title = 'All orders',
  subtitle = 'Track and manage your customer orders.',
  orders,
  products,
  initialFilter = 'ALL',
  showCreateModal,
  onOpenCreateModal,
  onCloseCreateModal,
  onOpenOrderTab,
  onRefresh,
}) {
  const [filterTab, setFilterTab] = useState(initialFilter);
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Create order modal state
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [orderQty, setOrderQty] = useState(1);
  const [orderStatus, setOrderStatus] = useState('PAID');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const variantOptions = useMemo(() => {
    const list = [];
    for (const p of products || []) {
      for (const v of p.variants || []) {
        list.push({
          variantId: v.id,
          label: `${p.name} — ${v.size} / ${v.color} ($${Number(p.price).toFixed(2)}, ${v.stock} left)`,
        });
      }
    }
    return list;
  }, [products]);

  const metrics = useMemo(() => {
    const list = orders || [];
    const valid = list.filter((o) => o.status !== 'CANCELLED');
    const revenue = valid.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const aov = valid.length ? revenue / valid.length : 0;
    const unfulfilled = list.filter((o) => o.status === 'PENDING' || o.status === 'PAID').length;
    return {
      totalCount: list.length,
      revenue,
      aov,
      unfulfilled,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (orders || []).filter((o) => {
      if (filterTab === 'UNFULFILLED' && o.status !== 'PENDING' && o.status !== 'PAID') return false;
      if (filterTab === 'UNPAID' && o.status !== 'PENDING') return false;
      if (filterTab === 'DELIVERED' && o.status !== 'DELIVERED') return false;
      if (q) {
        const hay = `#${o.id} ${o.shippingName || ''} ${o.customerEmail || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, filterTab, search]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredOrders.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredOrders.map((o) => o.id));
    }
  };

  const toggleRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportCsv = () => {
    const header = ['Order ID', 'Date', 'Customer', 'Email', 'Items', 'Total', 'Status'];
    const rows = filteredOrders.map((o) => [
      `#${o.id}`,
      formatShortDate(o.createdAt),
      `"${(o.shippingName || '').replace(/"/g, '""')}"`,
      o.customerEmail || '',
      (o.items || []).reduce((acc, it) => acc + Number(it.quantity || 1), 0),
      Number(o.totalAmount || 0).toFixed(2),
      o.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clothes-shop-orders.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateStatus = async (orderId, nextStatus) => {
    setUpdatingStatus(true);
    try {
      const updated = await apiRequest(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      setActiveOrder(updated);
      await onRefresh();
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setCreateError('');
    const vid = Number(selectedVariantId || (variantOptions[0] && variantOptions[0].variantId));
    if (!vid) {
      setCreateError('Please select a clothing item.');
      return;
    }
    setCreating(true);
    try {
      await apiRequest('/api/admin/orders', {
        method: 'POST',
        body: {
          shippingName: customerName,
          customerEmail,
          shippingAddress,
          status: orderStatus,
          items: [{ variantId: vid, quantity: Number(orderQty || 1) }],
        },
      });
      onCloseCreateModal();
      await onRefresh();
    } catch (err) {
      setCreateError(err.message || 'Unable to create order');
    } finally {
      setCreating(false);
    }
  };

  const tabs = [
    { key: 'ALL', label: 'All' },
    { key: 'UNFULFILLED', label: 'Unfulfilled' },
    { key: 'UNPAID', label: 'Pending' },
    { key: 'DELIVERED', label: 'Delivered' },
  ];

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-neutral-900 dark:text-white">
            {title}
          </h1>
          <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-[13px] font-bold text-slate-700 dark:text-neutral-200 hover:border-slate-400 transition-colors"
          >
            Export
          </button>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="px-4 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#D44016] text-white text-[13px] font-bold transition-colors shadow-xs"
          >
            Create order
          </button>
        </div>
      </div>

      {/* 4-Column KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
            Total orders
          </p>
          <p className="text-[11px] text-slate-400 dark:text-neutral-500">
            Total orders received
          </p>
          <p className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white mt-2 tabular-nums">
            {metrics.totalCount.toLocaleString()}
          </p>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
            +12% <span className="text-slate-400 font-normal">vs last month</span>
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
            Revenue
          </p>
          <p className="text-[11px] text-slate-400 dark:text-neutral-500">
            Total sales from orders
          </p>
          <p className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white mt-2 tabular-nums">
            {formatCurrency(metrics.revenue)}
          </p>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
            +$1,234 <span className="text-slate-400 font-normal">vs last month</span>
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
            Average Order Value
          </p>
          <p className="text-[11px] text-slate-400 dark:text-neutral-500">
            Average revenue per order
          </p>
          <p className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white mt-2 tabular-nums">
            {formatCurrency(metrics.aov)}
          </p>
          <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400 mt-1">
            Per completed checkout
          </p>
        </div>

        <div className="p-4 rounded-xl border border-slate-200/90 dark:border-neutral-800 bg-white dark:bg-[#141418]">
          <p className="text-xs font-bold text-slate-800 dark:text-neutral-200">
            Unfulfilled Orders
          </p>
          <p className="text-[11px] text-slate-400 dark:text-neutral-500">
            Orders awaiting fulfillment
          </p>
          <p className="text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white mt-2 tabular-nums">
            {metrics.unfulfilled}
          </p>
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-1">
            {metrics.unfulfilled} orders pending
          </p>
        </div>
      </div>

      {/* Filter Pills & Search Toolbar + Table Card */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {tabs.map((tab) => {
              const active = filterTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterTab(tab.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    active
                      ? 'bg-slate-100 dark:bg-[#1C1C22] text-slate-900 dark:text-white border border-slate-200 dark:border-neutral-700'
                      : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setFilterTab('ALL')}
              title="Reset view"
              className="w-7 h-7 rounded-lg text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/5 flex items-center justify-center"
            >
              <PlusIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterTab((prev) => (prev === 'ALL' ? 'UNFULFILLED' : 'ALL'))}
              title="Toggle unfulfilled filter"
              className="w-8 h-8 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1C1C22] text-neutral-600 dark:text-neutral-300 flex items-center justify-center hover:border-[#111113] dark:hover:border-white"
            >
              <FilterIcon className="w-3.5 h-3.5" />
            </button>
            <div className="relative flex-1 sm:w-64">
              <SearchIcon className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search orders, customers.."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1C1C22] text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#111113] dark:focus:border-white"
              />
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A20] border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={filteredOrders.length > 0 && selectedIds.length === filteredOrders.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all orders"
                    className="rounded border-neutral-300 dark:border-neutral-700 accent-[#111113] dark:accent-white"
                  />
                </th>
                <th className="py-3 px-3">Order ID</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items</th>
                <th className="py-3 px-3">Total</th>
                <th className="py-3 px-3">Payment status</th>
                <th className="py-3 px-3">Fulfillment</th>
                <th className="py-3 px-3 pr-4">Shipping status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70 text-[13px]">
              {filteredOrders.map((order) => {
                const badges = getOrderBadges(order.status);
                const itemCount = (order.items || []).reduce(
                  (sum, it) => sum + Number(it.quantity || 1),
                  0
                );
                return (
                  <tr
                    key={order.id}
                    onClick={() => {
                      setActiveOrder(order);
                      if (onOpenOrderTab) onOpenOrderTab(order);
                    }}
                    className="hover:bg-neutral-50 dark:hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td
                      className="py-3 pl-4 pr-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(order.id)}
                        onChange={() => toggleRow(order.id)}
                        aria-label={`Select order ${order.id}`}
                        className="rounded border-neutral-300 dark:border-neutral-700 accent-[#111113] dark:accent-white"
                      />
                    </td>
                    <td className="py-3 px-3 font-bold text-neutral-900 dark:text-white tabular-nums">
                      #{order.id}
                    </td>
                    <td className="py-3 px-3 text-neutral-600 dark:text-neutral-300 whitespace-nowrap">
                      {formatShortDate(order.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-neutral-900 dark:text-neutral-100 whitespace-nowrap">
                      {order.shippingName || order.customerEmail}
                    </td>
                    <td className="py-3 px-3 text-neutral-600 dark:text-neutral-300 tabular-nums">
                      {itemCount}
                    </td>
                    <td className="py-3 px-3 font-bold text-neutral-900 dark:text-white tabular-nums">
                      {formatCurrency(order.totalAmount)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${badges.payment.cls}`}>
                        {badges.payment.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${badges.fulfillment.cls}`}>
                        {badges.fulfillment.label}
                      </span>
                    </td>
                    <td className="py-3 px-3 pr-4 whitespace-nowrap">
                      {badges.shipping.label === '-' ? (
                        <span className="text-neutral-400">-</span>
                      ) : (
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${badges.shipping.cls}`}>
                          {badges.shipping.label}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail & Status Modal */}
      {activeOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-neutral-900 dark:text-white tabular-nums">
                  Order #{activeOrder.id}
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {activeOrder.shippingName} · {activeOrder.customerEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1C1C22] text-xs space-y-1 border border-neutral-200 dark:border-neutral-800">
                <p className="font-bold text-neutral-900 dark:text-white">Shipping Address</p>
                <p className="text-neutral-600 dark:text-neutral-300">
                  {activeOrder.shippingAddress}, {activeOrder.shippingCity}, {activeOrder.shippingCountry}
                </p>
                <p className="text-neutral-500 dark:text-neutral-400">
                  Payment: {activeOrder.paymentMethod === 'card' ? 'Card / Direct Order' : 'Cash on Delivery'}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Garment Items
                </p>
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800 border border-neutral-200 dark:border-neutral-800 rounded-xl">
                  {(activeOrder.items || []).map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-neutral-900 dark:text-white">{item.productName}</p>
                        <p className="text-neutral-500 dark:text-neutral-400">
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

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-semibold text-neutral-600 dark:text-neutral-300">Order Total</span>
                <span className="text-lg font-extrabold tabular-nums text-neutral-900 dark:text-white">
                  {formatCurrency(activeOrder.totalAmount)}
                </span>
              </div>

              <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2">
                  Update Order Fulfillment Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={updatingStatus}
                      onClick={() => handleUpdateStatus(activeOrder.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        activeOrder.status === st
                          ? 'bg-[#FF7A00] text-white'
                          : 'border border-slate-200 dark:border-neutral-700 text-slate-700 dark:text-neutral-200 hover:border-[#FF7A00]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Order Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-neutral-900 dark:text-white">
                Create manual order
              </h2>
              <button
                type="button"
                onClick={onCloseCreateModal}
                className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="p-5 space-y-3.5 text-xs">
              {createError && (
                <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white border border-neutral-300 dark:border-neutral-700 font-medium">
                  {createError}
                </div>
              )}
              <div>
                <label className="block font-bold mb-1">Customer name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Sokha Meas"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Customer email</label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="customer@example.com"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Shipping address</label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="St. 240, Daun Penh, Phnom Penh"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Garment &amp; Size</label>
                <select
                  value={selectedVariantId || (variantOptions[0] ? variantOptions[0].variantId : '')}
                  onChange={(e) => setSelectedVariantId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                >
                  {variantOptions.map((opt) => (
                    <option key={opt.variantId} value={opt.variantId}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={orderQty}
                    onChange={(e) => setOrderQty(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Status</label>
                  <select
                    value={orderStatus}
                    onChange={(e) => setOrderStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  >
                    <option value="PAID">Paid</option>
                    <option value="PENDING">Pending</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onCloseCreateModal}
                  className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-lg bg-[#FF7A00] hover:bg-[#D44016] text-white font-bold transition-colors"
                >
                  {creating ? 'Creating...' : 'Create order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

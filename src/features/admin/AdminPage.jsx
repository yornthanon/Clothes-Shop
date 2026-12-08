import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { ThemeToggle } from '../../shared/components/ThemeToggle.jsx';
import { navigate } from '../../shared/router.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { AdminLayout } from './AdminLayout.jsx';
import {
  AdminAnalyticsView,
  AdminChannelsView,
  AdminCustomersView,
  AdminInventoryView,
  AdminMarketingView,
  AdminReturnsView,
  AdminStaffView,
} from './AdminOpsViews.jsx';
import { AdminOrdersView } from './AdminOrdersView.jsx';
import { AdminProductsView } from './AdminProductsView.jsx';

export function AdminPage() {
  const { user, isAdmin, login, logout } = useAuth();
  const [activeView, setActiveView] = useState('dashboard');
  const [openTabs, setOpenTabs] = useState([]);
  const [createOrderModal, setCreateOrderModal] = useState(false);
  const [newProductTrigger, setNewProductTrigger] = useState(0);

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [returnsList, setReturnsList] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [
        ordRes,
        prodRes,
        catRes,
        custRes,
        staffRes,
        invRes,
        promoRes,
        retRes,
        anaRes,
      ] = await Promise.all([
        apiRequest('/api/admin/orders'),
        apiRequest('/api/admin/products'),
        apiRequest('/api/admin/categories'),
        apiRequest('/api/admin/customers'),
        apiRequest('/api/admin/staff'),
        apiRequest('/api/admin/inventory'),
        apiRequest('/api/admin/promotions'),
        apiRequest('/api/admin/returns'),
        apiRequest('/api/admin/analytics'),
      ]);
      setOrders(ordRes || []);
      setProducts(prodRes || []);
      setCategories(catRes || []);
      setCustomers(custRes || []);
      setStaffList(staffRes || []);
      setInventory(invRes || []);
      setPromotions(promoRes || []);
      setReturnsList(retRes || []);
      setAnalytics(anaRes || null);
    } catch {
      // handled gracefully
    }
  }, [isAdmin]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSigningIn(true);
    try {
      const logged = await login(username, password);
      if (logged.role !== 'ROLE_ADMIN') {
        logout();
        setAuthError('This account does not have Admin permissions.');
      }
    } catch (err) {
      setAuthError(err.message || 'Sign in failed');
    } finally {
      setSigningIn(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F8F9FB] dark:bg-[#0B0B0D] text-slate-900 dark:text-neutral-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-neutral-800 bg-white dark:bg-[#141418] p-7 shadow-sm space-y-5 animate-fade-up">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF7A00] to-[#FA5A38] text-white flex items-center justify-center shadow-xs">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="3" y="3" width="8" height="8" rx="2" />
                  <rect x="13" y="3" width="8" height="8" rx="2" />
                  <rect x="3" y="13" width="8" height="8" rx="2" />
                  <rect x="13" y="13" width="8" height="8" rx="2" />
                </svg>
              </span>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">Clothes Shop Admin</h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Store Management Dashboard
                </p>
              </div>
            </div>
            <ThemeToggle compact />
          </div>

          {user && user.role !== 'ROLE_ADMIN' && (
            <div className="p-3 rounded-lg bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-900 text-xs font-semibold">
              Signed in as customer ({user.email}). Sign in with an Admin username to access this dashboard.
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-900 text-xs font-semibold">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-3.5 text-xs">
            <div>
              <label className="block font-bold mb-1 text-slate-700 dark:text-neutral-200">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1 text-slate-700 dark:text-neutral-200">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] focus:outline-none focus:border-[#FF7A00]"
              />
            </div>
            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#FA6418] hover:from-[#F27000] hover:to-[#E85810] text-white font-bold transition-colors disabled:opacity-60 shadow-xs"
            >
              {signingIn ? 'Signing in...' : 'Sign in to Admin Dashboard'}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-200 dark:border-neutral-800 flex items-center justify-between text-xs text-slate-500 dark:text-neutral-400">
            <span>Admin access required</span>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-bold text-slate-900 dark:text-white hover:text-[#FF7A00] transition-colors"
            >
              Back to store
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleOpenOrderTab = (order) => {
    const id = `order-${order.id}`;
    setOpenTabs((prev) => {
      if (prev.some((t) => t.id === id)) return prev;
      return [
        ...prev.slice(-2),
        {
          id,
          label: `Order #${order.id}`,
          onClick: () => setActiveView('orders'),
        },
      ];
    });
  };

  const handleCloseTab = (tabId) => {
    setOpenTabs((prev) => prev.filter((t) => t.id !== tabId));
  };

  return (
    <AdminLayout
      activeView={activeView}
      onSelectView={setActiveView}
      openTabs={openTabs}
      onCloseTab={handleCloseTab}
      onQuickCreateOrder={() => {
        setActiveView('orders');
        setCreateOrderModal(true);
      }}
      onQuickAddProduct={() => {
        setActiveView('products');
        setNewProductTrigger((n) => n + 1);
      }}
    >
      {activeView === 'orders' && (
        <AdminOrdersView
          title="All orders"
          subtitle="Track and manage your customer orders."
          orders={orders}
          products={products}
          initialFilter="ALL"
          showCreateModal={createOrderModal}
          onOpenCreateModal={() => setCreateOrderModal(true)}
          onCloseCreateModal={() => setCreateOrderModal(false)}
          onOpenOrderTab={handleOpenOrderTab}
          onRefresh={loadAllAdminData}
        />
      )}

      {activeView === 'draft-orders' && (
        <AdminOrdersView
          title="Pending orders"
          subtitle="Orders awaiting payment confirmation or dispatch."
          orders={orders.filter((o) => o.status === 'PENDING')}
          products={products}
          initialFilter="UNPAID"
          showCreateModal={createOrderModal}
          onOpenCreateModal={() => setCreateOrderModal(true)}
          onCloseCreateModal={() => setCreateOrderModal(false)}
          onOpenOrderTab={handleOpenOrderTab}
          onRefresh={loadAllAdminData}
        />
      )}

      {activeView === 'products' && (
        <AdminProductsView
          products={products}
          categories={categories}
          openNewTrigger={newProductTrigger}
          onRefresh={loadAllAdminData}
        />
      )}

      {activeView === 'inventory' && (
        <AdminInventoryView inventory={inventory} onRefresh={loadAllAdminData} />
      )}

      {activeView === 'customers' && (
        <AdminCustomersView customers={customers} onRefresh={loadAllAdminData} />
      )}

      {activeView === 'staff' && (
        <AdminStaffView staffList={staffList} onRefresh={loadAllAdminData} />
      )}

      {activeView === 'marketing' && (
        <AdminMarketingView promotions={promotions} onRefresh={loadAllAdminData} />
      )}

      {activeView === 'returns' && (
        <AdminReturnsView returnsList={returnsList} onRefresh={loadAllAdminData} />
      )}

      {activeView === 'dashboard' && (
        <AdminAnalyticsView
          title="Dashboard"
          analytics={analytics}
          orders={orders}
          products={products}
          categories={categories}
          onNavigateView={setActiveView}
          onQuickCreateOrder={() => {
            setActiveView('orders');
            setCreateOrderModal(true);
          }}
          onQuickAddProduct={() => {
            setActiveView('products');
            setNewProductTrigger((n) => n + 1);
          }}
        />
      )}

      {activeView === 'channels' && (
        <AdminChannelsView categories={categories} onRefresh={loadAllAdminData} />
      )}
    </AdminLayout>
  );
}

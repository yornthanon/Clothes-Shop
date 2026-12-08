import React, { useState } from 'react';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
  CustomersNavIcon,
  FinancesNavIcon,
  HomeNavIcon,
  MarketingNavIcon,
  OrdersNavIcon,
  PlusIcon,
  ProductNavIcon,
  SearchIcon,
} from '../../shared/components/Icons.jsx';
import { ThemeToggle } from '../../shared/components/ThemeToggle.jsx';
import { navigate } from '../../shared/router.js';
import { useAuth } from '../auth/AuthContext.jsx';

const VIEW_LABELS = {
  dashboard: 'Dashboard',
  orders: 'Orders',
  'draft-orders': 'Pending Orders',
  returns: 'Returns & Exchanges',
  products: 'Products',
  inventory: 'Inventory',
  channels: 'Categories',
  customers: 'Customers',
  marketing: 'Discounts',
  staff: 'Staff & Admins',
};

export function AdminLayout({
  activeView,
  onSelectView,
  openTabs,
  onCloseTab,
  onQuickCreateOrder,
  onQuickAddProduct,
  children,
}) {
  const { user, logout } = useAuth();
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectAndCloseMobile = (view) => {
    onSelectView(view);
    setMobileMenuOpen(false);
  };

  const navBtnClass = (isActive) =>
    `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
      isActive
        ? 'bg-gradient-to-r from-[#FF7A00] to-[#FA6418] text-white shadow-sm'
        : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-orange-50/70 dark:hover:bg-white/5'
    }`;

  const subNavBtnClass = (isActive) =>
    `w-full text-left pl-10 pr-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors flex items-center justify-between ${
      isActive
        ? 'bg-[#FFF3E8] dark:bg-[#24170E] text-[#E85810] dark:text-[#FF9E44] font-bold'
        : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-white/5'
    }`;

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-white dark:bg-[#111113] border-r border-slate-200/80 dark:border-neutral-800 select-none">
      {/* Brand Header matching EzMart style */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-slate-100 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => navigate('/')}
          title="Open Clothes Shop storefront"
          className="flex items-center gap-2.5 px-1 py-1 rounded-lg hover:bg-slate-50 dark:hover:bg-white/5 transition-colors flex-1 min-w-0 text-left"
        >
          <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF7A00] to-[#FA5A38] text-white flex items-center justify-center shrink-0 shadow-xs">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="2" />
              <rect x="13" y="3" width="8" height="8" rx="2" />
              <rect x="3" y="13" width="8" height="8" rx="2" />
              <rect x="13" y="13" width="8" height="8" rx="2" />
            </svg>
          </span>
          <span className="text-[15px] font-extrabold text-slate-900 dark:text-white truncate tracking-tight">
            Clothes Shop
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          aria-label="Close sidebar"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <button
          type="button"
          onClick={() => selectAndCloseMobile('dashboard')}
          className={navBtnClass(activeView === 'dashboard')}
        >
          <span className="flex items-center gap-2.5">
            <HomeNavIcon className="w-4 h-4" />
            <span>Dashboard</span>
          </span>
        </button>

        {/* Orders Group */}
        <div>
          <button
            type="button"
            onClick={() => {
              selectAndCloseMobile('orders');
              setOrdersOpen((prev) => !prev);
            }}
            className={navBtnClass(activeView === 'orders' || activeView === 'draft-orders' || activeView === 'returns')}
          >
            <span className="flex items-center gap-2.5">
              <OrdersNavIcon className="w-4 h-4" />
              <span>Orders</span>
            </span>
            {ordersOpen ? (
              <ChevronUpIcon className="w-3.5 h-3.5 opacity-70" />
            ) : (
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-70" />
            )}
          </button>
          {ordersOpen && (
            <div className="mt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => selectAndCloseMobile('orders')}
                className={subNavBtnClass(activeView === 'orders')}
              >
                <span>All orders</span>
              </button>
              <button
                type="button"
                onClick={() => selectAndCloseMobile('draft-orders')}
                className={subNavBtnClass(activeView === 'draft-orders')}
              >
                <span>Pending orders</span>
              </button>
              <button
                type="button"
                onClick={() => selectAndCloseMobile('returns')}
                className={subNavBtnClass(activeView === 'returns')}
              >
                <span>Returns &amp; exchanges</span>
              </button>
            </div>
          )}
        </div>

        {/* Products Group */}
        <div>
          <button
            type="button"
            onClick={() => {
              selectAndCloseMobile('products');
              setProductOpen((prev) => !prev);
            }}
            className={navBtnClass(activeView === 'products' || activeView === 'inventory' || activeView === 'channels')}
          >
            <span className="flex items-center gap-2.5">
              <ProductNavIcon className="w-4 h-4" />
              <span>Products</span>
            </span>
            {productOpen ? (
              <ChevronUpIcon className="w-3.5 h-3.5 opacity-70" />
            ) : (
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-70" />
            )}
          </button>
          {productOpen && (
            <div className="mt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => selectAndCloseMobile('products')}
                className={subNavBtnClass(activeView === 'products')}
              >
                <span>All clothes</span>
              </button>
              <button
                type="button"
                onClick={() => selectAndCloseMobile('inventory')}
                className={subNavBtnClass(activeView === 'inventory')}
              >
                <span>Inventory</span>
              </button>
              <button
                type="button"
                onClick={() => selectAndCloseMobile('channels')}
                className={subNavBtnClass(activeView === 'channels')}
              >
                <span>Categories</span>
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => selectAndCloseMobile('customers')}
          className={navBtnClass(activeView === 'customers')}
        >
          <span className="flex items-center gap-2.5">
            <CustomersNavIcon className="w-4 h-4" />
            <span>Customers</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => selectAndCloseMobile('marketing')}
          className={navBtnClass(activeView === 'marketing')}
        >
          <span className="flex items-center gap-2.5">
            <MarketingNavIcon className="w-4 h-4" />
            <span>Discounts</span>
          </span>
        </button>

        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-neutral-800 space-y-1">
          <button
            type="button"
            onClick={() => selectAndCloseMobile('staff')}
            className={navBtnClass(activeView === 'staff')}
          >
            <span className="flex items-center gap-2.5">
              <FinancesNavIcon className="w-4 h-4" />
              <span>Staff &amp; Admins</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className={navBtnClass(false)}
          >
            <span className="flex items-center gap-2.5">
              <span>Storefront ↗</span>
            </span>
          </button>
        </div>
      </nav>

      {/* Bottom Sign out Footer */}
      <div className="p-3 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between gap-2">
        <ThemeToggle compact />
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400 transition-colors"
        >
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8F9FB] dark:bg-[#0B0B0D] text-slate-900 dark:text-neutral-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-56 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-60 h-full">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header matching EzMart screenshot */}
        <header className="h-16 bg-white dark:bg-[#111113] border-b border-slate-200/80 dark:border-neutral-800 px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-700 bg-slate-50 dark:bg-[#1C1C22] text-xs font-bold"
            >
              Menu
            </button>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
              {VIEW_LABELS[activeView] || 'Dashboard'}
            </h1>

            {openTabs.length > 0 && (
              <div className="hidden xl:flex items-center gap-1.5 ml-2">
                {openTabs.map((tab) => (
                  <div
                    key={tab.id}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 rounded-lg bg-[#FFF3E8] dark:bg-[#24170E] text-xs font-semibold text-[#E85810] dark:text-[#FF9E44]"
                  >
                    <button type="button" onClick={tab.onClick}>
                      {tab.label}
                    </button>
                    <button
                      type="button"
                      onClick={() => onCloseTab(tab.id)}
                      aria-label={`Close ${tab.label}`}
                      className="p-0.5 rounded hover:bg-orange-200/50"
                    >
                      <CloseIcon className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => selectAndCloseMobile('orders')}
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-neutral-700 bg-[#F8F9FB] dark:bg-[#1C1C22] text-xs text-slate-400 hover:border-[#FF7A00] transition-colors w-52 justify-between"
            >
              <span>Search orders, stock...</span>
              <SearchIcon className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={activeView === 'products' ? onQuickAddProduct : onQuickCreateOrder}
              title={activeView === 'products' ? 'Add clothes' : 'Create order'}
              className="p-2 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] text-slate-600 dark:text-neutral-300 hover:border-[#FF7A00] hover:text-[#FF7A00] transition-colors"
            >
              <PlusIcon className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-neutral-800">
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF7A00] to-[#FA5A38] text-white flex items-center justify-center text-xs font-extrabold shrink-0">
                {(user?.fullName || 'A').charAt(0).toUpperCase()}
              </span>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[120px]">
                  {user?.fullName || 'Clothes Shop Admin'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                  Admin
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-5 sm:p-6 max-w-[1440px] w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

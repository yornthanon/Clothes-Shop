import React, { useState } from 'react';
import {
  AnalyticsNavIcon,
  ChannelsNavIcon,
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
} from '../../shared/components/Icons.jsx';
import { ThemeToggle } from '../../shared/components/ThemeToggle.jsx';
import { navigate } from '../../shared/router.js';
import { useAuth } from '../auth/AuthContext.jsx';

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
  const [ordersOpen, setOrdersOpen] = useState(true);
  const [productOpen, setProductOpen] = useState(true);
  const [channelsOpen, setChannelsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectAndCloseMobile = (view) => {
    onSelectView(view);
    setMobileMenuOpen(false);
  };

  const navBtnClass = (isActive) =>
    `w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors ${
      isActive
        ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113] shadow-xs'
        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/70 dark:hover:bg-white/5'
    }`;

  const subNavBtnClass = (isActive) =>
    `w-full text-left pl-9 pr-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-between ${
      isActive
        ? 'bg-white dark:bg-[#1C1C22] text-neutral-900 dark:text-white font-bold border border-neutral-200 dark:border-neutral-700'
        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200/50 dark:hover:bg-white/5'
    }`;

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-[#F4F4F6] dark:bg-[#111113] border-r border-neutral-200 dark:border-neutral-800 select-none">
      {/* Brand Switcher */}
      <div className="px-3.5 pt-4 pb-3 flex items-center justify-between border-b border-neutral-200/80 dark:border-neutral-800">
        <button
          type="button"
          onClick={() => navigate('/')}
          title="Open Clothes Shop storefront"
          className="flex items-center gap-2.5 px-1.5 py-1 rounded-lg hover:bg-neutral-200/60 dark:hover:bg-white/5 transition-colors flex-1 min-w-0 text-left"
        >
          <span className="w-7 h-7 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] flex items-center justify-center text-[11px] font-extrabold shrink-0">
            CS
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-extrabold text-neutral-900 dark:text-white truncate uppercase tracking-tight">
              Clothes Shop
            </p>
            <p className="text-[10px] font-bold text-neutral-900 dark:text-white uppercase tracking-wider">
              Admin Console
            </p>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
          aria-label="Close sidebar"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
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
            onClick={() => setOrdersOpen((prev) => !prev)}
            className={navBtnClass(false)}
          >
            <span className="flex items-center gap-2.5">
              <OrdersNavIcon className="w-4 h-4" />
              <span>Orders</span>
            </span>
            {ordersOpen ? (
              <ChevronUpIcon className="w-3.5 h-3.5 opacity-60" />
            ) : (
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-60" />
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

        {/* Catalog / Product Group */}
        <div>
          <button
            type="button"
            onClick={() => setProductOpen((prev) => !prev)}
            className={navBtnClass(false)}
          >
            <span className="flex items-center gap-2.5">
              <ProductNavIcon className="w-4 h-4" />
              <span>Catalog</span>
            </span>
            {productOpen ? (
              <ChevronUpIcon className="w-3.5 h-3.5 opacity-60" />
            ) : (
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-60" />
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
          onClick={() => selectAndCloseMobile('finances')}
          className={navBtnClass(activeView === 'finances')}
        >
          <span className="flex items-center gap-2.5">
            <FinancesNavIcon className="w-4 h-4" />
            <span>Finances</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => selectAndCloseMobile('marketing')}
          className={navBtnClass(activeView === 'marketing')}
        >
          <span className="flex items-center gap-2.5">
            <MarketingNavIcon className="w-4 h-4" />
            <span>Promotions</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => selectAndCloseMobile('analytics')}
          className={navBtnClass(activeView === 'analytics')}
        >
          <span className="flex items-center gap-2.5">
            <AnalyticsNavIcon className="w-4 h-4" />
            <span>Analytics</span>
          </span>
        </button>

        {/* Sales channels */}
        <div>
          <button
            type="button"
            onClick={() => setChannelsOpen((prev) => !prev)}
            className={navBtnClass(false)}
          >
            <span className="flex items-center gap-2.5">
              <ChannelsNavIcon className="w-4 h-4" />
              <span>Storefront</span>
            </span>
            {channelsOpen ? (
              <ChevronUpIcon className="w-3.5 h-3.5 opacity-60" />
            ) : (
              <ChevronDownIcon className="w-3.5 h-3.5 opacity-60" />
            )}
          </button>
          {channelsOpen && (
            <div className="mt-1 space-y-0.5">
              <button
                type="button"
                onClick={() => selectAndCloseMobile('channels')}
                className={subNavBtnClass(activeView === 'channels')}
              >
                <span>Categories</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className={subNavBtnClass(false)}
              >
                <span>Open Storefront ↗</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Bottom Signed-in Admin Footer */}
      <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5 bg-white/60 dark:bg-[#141418]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-full bg-[#111113] dark:bg-white text-white dark:text-[#111113] flex items-center justify-center text-xs font-bold shrink-0">
              {(user?.fullName || 'A').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                {user?.fullName || 'Clothes Shop Admin'}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {user?.email}
              </p>
            </div>
          </div>
          <ThemeToggle compact />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] text-[11px] font-bold text-neutral-800 dark:text-neutral-200 hover:border-[#111113] dark:hover:border-white transition-colors"
          >
            View Storefront
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] dark:bg-[#0B0B0D] text-neutral-900 dark:text-neutral-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Tab Strip */}
        <div className="h-12 bg-white dark:bg-[#111113] border-b border-neutral-200 dark:border-neutral-800 px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#1C1C22] text-xs font-bold"
            >
              Menu
            </button>

            <button
              type="button"
              onClick={() => onSelectView('dashboard')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
                activeView === 'dashboard'
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('orders')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
                activeView === 'orders'
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>All orders</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectView('products')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
                activeView === 'products'
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <span>All clothes</span>
            </button>

            {openTabs.map((tab) => (
              <div
                key={tab.id}
                className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-md bg-neutral-100 dark:bg-[#1C1C22] border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200 whitespace-nowrap"
              >
                <button
                  type="button"
                  onClick={tab.onClick}
                  className="hover:text-neutral-900 dark:hover:text-white"
                >
                  {tab.label}
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  aria-label={`Close ${tab.label}`}
                  className="p-0.5 rounded hover:bg-neutral-200 dark:hover:bg-neutral-700"
                >
                  <CloseIcon className="w-3 h-3" />
                </button>
              </div>
            ))}

            <button
              type="button"
              onClick={activeView === 'products' ? onQuickAddProduct : onQuickCreateOrder}
              title={activeView === 'products' ? 'Add product' : 'Create order'}
              className="p-1.5 rounded-md text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-white/5 transition-colors"
            >
              <PlusIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white transition-colors"
            >
              Storefront ↗
            </button>
          </div>
        </div>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-5 sm:p-7 max-w-[1440px] w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

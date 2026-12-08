import React, { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useCart } from '../../features/cart/CartContext.jsx';
import { navigate, useLocation } from '../router.js';
import { formatCurrency } from '../utils/format.js';
import { BagIcon, SearchIcon, UserIcon } from './Icons.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

export function Header({ onOpenCartDrawer }) {
  const { pathname } = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const { cart, itemCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinks = [
    { label: 'All Categories', href: '/shop' },
    { label: 'Women', href: '/women' },
    { label: 'Men', href: '/men' },
    { label: 'Kids', href: '/kids' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#0B0B0D] border-b border-neutral-200 dark:border-neutral-800">
      {/* Top Utility Strip (Desktop) */}
      <div className="hidden md:block border-b border-neutral-100 dark:border-neutral-800/80 bg-white dark:bg-[#0B0B0D] text-[11px] text-neutral-500 dark:text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <span>St. 240, Daun Penh, Phnom Penh</span>
            <span className="text-neutral-300 dark:text-neutral-700">|</span>
            <span>+855 23 888 999</span>
          </div>
          <div className="flex items-center gap-4">
            <span>USD</span>
            <span className="text-neutral-300 dark:text-neutral-700">|</span>
            <span>English</span>
            <span className="text-neutral-300 dark:text-neutral-700">|</span>
            <ThemeToggle compact />
          </div>
        </div>
      </div>

      {/* Main Brand + Search + Cart + Account Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('/');
          }}
          className="text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white whitespace-nowrap shrink-0"
        >
          clothes shop<span className="text-[#FA5A38]">.</span>
        </a>

        <div className="flex items-center gap-4 sm:gap-5 flex-1 justify-end">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative w-full max-w-xs lg:max-w-sm">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search clothes..."
              aria-label="Search clothes"
              className="w-full pl-4 pr-10 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-[#141418] text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:bg-white dark:focus:bg-[#1C1C22] focus:border-[#FA5A38] transition-colors"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 text-neutral-500 hover:text-[#FA5A38] transition-colors"
            >
              <SearchIcon className="w-4 h-4" />
            </button>
          </form>

          <div className="md:hidden">
            <ThemeToggle compact />
          </div>

          <button
            type="button"
            onClick={() => {
              if (onOpenCartDrawer) {
                onOpenCartDrawer();
              } else {
                navigate('/cart');
              }
            }}
            aria-label="Shopping bag"
            className="inline-flex items-center gap-2.5 text-left group shrink-0"
          >
            <span className="relative p-2 rounded-lg bg-neutral-50 dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 group-hover:border-[#FA5A38] transition-colors">
              <BagIcon className="w-4 h-4 text-neutral-800 dark:text-neutral-100" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FA5A38] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {itemCount}
                </span>
              )}
            </span>
            <span className="hidden lg:block leading-tight">
              <span className="block text-[10px] text-neutral-500 dark:text-neutral-400">Cart</span>
              <span className="block text-xs font-extrabold tabular-nums text-neutral-900 dark:text-white">
                {formatCurrency(cart?.totalAmount || 0)}
              </span>
            </span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 shrink-0">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1.5 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Admin Console
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="inline-flex items-center gap-2 text-left group"
              >
                <span className="p-2 rounded-lg bg-neutral-50 dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 group-hover:border-[#FA5A38] transition-colors">
                  <UserIcon className="w-4 h-4 text-neutral-800 dark:text-neutral-100" />
                </span>
                <span className="hidden lg:block leading-tight">
                  <span className="block text-[10px] text-neutral-500 dark:text-neutral-400">User</span>
                  <span className="block text-xs font-bold text-neutral-900 dark:text-white max-w-[110px] truncate">
                    {user.fullName}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="px-2 py-1.5 text-xs font-semibold text-neutral-500 hover:text-[#FA5A38] dark:text-neutral-400 transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-2 text-left group shrink-0"
            >
              <span className="p-2 rounded-lg bg-neutral-50 dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 group-hover:border-[#FA5A38] transition-colors">
                <UserIcon className="w-4 h-4 text-neutral-800 dark:text-neutral-100" />
              </span>
              <span className="hidden sm:block leading-tight">
                <span className="block text-[10px] text-neutral-500 dark:text-neutral-400">User</span>
                <span className="block text-xs font-bold text-neutral-900 dark:text-white">
                  Account
                </span>
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Coral-Orange Navigation Strip */}
      <nav className="bg-[#FA5A38] dark:bg-[#D94828] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-6">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(link.href);
                  }}
                  className={`text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity ${
                    active ? 'underline underline-offset-4 font-bold' : 'opacity-95 hover:opacity-100'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="hidden sm:flex items-center gap-6 text-xs font-semibold shrink-0">
            <a
              href="/shop?category=outerwear"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop?category=outerwear');
              }}
              className="whitespace-nowrap opacity-95 hover:opacity-100"
            >
              Seasonal Sale
            </a>
            <a
              href="/shop?category=tops"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop?category=tops');
              }}
              className="whitespace-nowrap opacity-95 hover:opacity-100"
            >
              Best Seller
            </a>
            <a
              href="/shop"
              onClick={(e) => {
                e.preventDefault();
                navigate('/shop');
              }}
              className="whitespace-nowrap opacity-95 hover:opacity-100"
            >
              New Arrival
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}

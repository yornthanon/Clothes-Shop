import React, { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { useCart } from '../../features/cart/CartContext.jsx';
import { navigate, useLocation } from '../router.js';
import { BagIcon, SearchIcon, UserIcon } from './Icons.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

export function Header({ onOpenCartDrawer }) {
  const { pathname } = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  const navLinks = [
    { label: 'Shop All', href: '/shop' },
    { label: 'Women', href: '/women' },
    { label: 'Men', href: '/men' },
    { label: 'Kids', href: '/kids' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#0B0B0D]/95 backdrop-blur-md">
      <div className="bg-neutral-50 dark:bg-[#141418] text-neutral-600 dark:text-neutral-300 text-[11px] tracking-wider uppercase text-center py-1.5 px-4 font-medium border-b border-neutral-200 dark:border-neutral-800">
        <span className="text-neutral-900 dark:text-white font-bold mr-1.5">New Drop</span>
        Free delivery on clothing orders $60+ · Cash on Delivery available
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="flex items-center gap-2.5 group"
          >
            <span className="w-8 h-8 rounded-lg bg-[#111113] dark:bg-white text-white dark:text-[#111113] flex items-center justify-center text-xs font-extrabold tracking-tight group-hover:bg-neutral-700 dark:group-hover:bg-neutral-200 dark:group-hover:text-[#111113] transition-colors">
              CS
            </span>
            <span className="text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
              Clothes<span className="text-neutral-400 dark:text-neutral-500">.</span>Shop
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6">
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
                  className={`text-xs font-bold uppercase tracking-wider transition-colors py-1 border-b-2 ${
                    active
                      ? 'text-neutral-900 dark:text-white border-[#111113] dark:border-white'
                      : 'text-neutral-600 dark:text-neutral-300 border-transparent hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="hidden sm:flex items-center relative">
            <SearchIcon className="w-3.5 h-3.5 text-neutral-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search shirts, hoodies..."
              aria-label="Search clothes"
              className="w-44 lg:w-56 pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100/80 dark:bg-[#141418] text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:bg-white dark:focus:bg-[#1C1C22] focus:border-[#111113] dark:focus:border-white transition-all"
            />
          </form>

          <ThemeToggle compact />

          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1.5 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Admin Panel
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:border-neutral-400 dark:hover:border-neutral-600 transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-neutral-900 dark:text-white" />
                <span className="max-w-[100px] truncate">{user.fullName}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-xs font-bold text-neutral-900 dark:text-neutral-100 hover:border-[#111113] dark:hover:border-white transition-colors whitespace-nowrap"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </button>
          )}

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
            className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-neutral-900 dark:text-white text-xs font-bold hover:border-neutral-900 dark:hover:border-white transition-colors whitespace-nowrap shrink-0"
          >
            <BagIcon className="w-4 h-4" />
            <span className="tabular-nums">{itemCount}</span>
          </button>
        </div>
      </div>

      <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 px-4 py-2 flex items-center gap-4 overflow-x-auto bg-neutral-50 dark:bg-[#141418]">
        {navLinks.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={(e) => {
              e.preventDefault();
              navigate(link.href);
            }}
            className={`text-xs font-bold uppercase tracking-wide whitespace-nowrap ${
              pathname === link.href ? 'text-neutral-900 dark:text-white' : 'text-neutral-600 dark:text-neutral-300'
            }`}
          >
            {link.label}
          </a>
        ))}
      </div>
    </header>
  );
}

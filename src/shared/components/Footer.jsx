import React from 'react';
import { navigate } from '../router.js';

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#111113] text-neutral-600 dark:text-neutral-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <span className="w-8 h-8 rounded-lg bg-white dark:bg-[#1C1C22] border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white flex items-center justify-center text-xs font-extrabold">
              CS
            </span>
            <span className="text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white uppercase">
              Clothes<span className="text-neutral-400 dark:text-neutral-500">.</span>Shop
            </span>
          </div>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-md leading-relaxed">
            Everyday garments tailored from breathable organic cotton, washed linen, and fine merino knitwear. Fast delivery across Cambodia with Cash on Delivery and easy size exchanges.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white mb-3">
            Shop Clothes
          </h3>
          <ul className="space-y-2 text-sm">
            {[
              { label: 'All Apparel', href: '/shop' },
              { label: 'Women', href: '/women' },
              { label: 'Men', href: '/men' },
              { label: 'Kids', href: '/kids' },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.href);
                  }}
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white mb-3">
            Customer &amp; Admin
          </h3>
          <ul className="space-y-2 text-sm">
            {[
              { label: 'Sign in / Register', href: '/login' },
              { label: 'My Account & Orders', href: '/orders' },
              { label: 'Shopping Bag', href: '/cart' },
              { label: 'Admin Dashboard', href: '/admin' },
            ].map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.href);
                  }}
                  className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
          <span>© 2026 Clothes Shop. All rights reserved.</span>
          <span>Phnom Penh, Cambodia · hello@clothesshop.com</span>
        </div>
      </div>
    </footer>
  );
}

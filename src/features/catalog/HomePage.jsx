import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate } from '../../shared/router.js';
import { ProductCard } from './ProductCard.jsx';

export function HomePage({ onCartAdded }) {
  const [products, setProducts] = useState([]);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/api/products')
      .then((data) => {
        if (active) setProducts(Array.isArray(data) ? data : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = products
    .filter((p) => {
      if (activeFilter === 'ALL') return p.featured;
      if (activeFilter === 'WOMEN' || activeFilter === 'MEN') {
        return p.gender === activeFilter || p.gender === 'UNISEX';
      }
      return p.gender === activeFilter;
    })
    .slice(0, 5);

  const serviceHighlights = [
    {
      title: 'Responsive',
      detail: 'Customer service available 24/7',
      icon: (
        <svg className="w-6 h-6 text-neutral-700 dark:text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
        </svg>
      ),
    },
    {
      title: 'Verified Quality',
      detail: 'Breathable organic cotton & wool',
      icon: (
        <svg className="w-6 h-6 text-neutral-700 dark:text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <polyline points="9 12 11 14 15 10" />
        </svg>
      ),
    },
    {
      title: 'Fast Shipping',
      detail: 'Free delivery on orders $60+',
      icon: (
        <svg className="w-6 h-6 text-neutral-700 dark:text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="1" y="3" width="15" height="13" />
          <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
          <circle cx="5.5" cy="18.5" r="2.5" />
          <circle cx="18.5" cy="18.5" r="2.5" />
        </svg>
      ),
    },
    {
      title: 'Easy Returns',
      detail: 'Hassle-free 30-day size exchanges',
      icon: (
        <svg className="w-6 h-6 text-neutral-700 dark:text-neutral-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10" />
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        </svg>
      ),
    },
  ];

  const categories = [
    {
      title: 'Tops & Tees',
      subtitle: 'Heavyweight cotton & polos',
      image: '/images/prod-cotton-tee.jpg',
      href: '/shop?category=tops',
    },
    {
      title: 'Hoodies & Knitwear',
      subtitle: 'French terry & merino layers',
      image: '/images/prod-terry-hoodie.jpg',
      href: '/shop?category=knitwear',
    },
    {
      title: 'Outerwear',
      subtitle: 'Trench coats & overshirts',
      image: '/images/prod-linen-overshirt.jpg',
      href: '/shop?category=outerwear',
    },
    {
      title: 'Trousers & Joggers',
      subtitle: 'Relaxed tailoring & twill',
      image: '/images/prod-pleated-trousers.jpg',
      href: '/shop?category=bottoms',
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Section 1: Clean Light Hero Banner matching reference */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
        <div className="rounded-2xl bg-[#F4F5F7] dark:bg-[#141418] border border-neutral-200/80 dark:border-neutral-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center animate-fade-up">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.12] max-w-lg [text-wrap:balance]">
              Your One-Stop Clothing Store
            </h1>
            <p className="mt-4 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-md">
              Welcome to Clothes Shop, where you can discover everyday organic cotton tees, structured overshirts, and tailored trousers.
            </p>
            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-7 py-3 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs sm:text-sm font-semibold transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                Shop Now
              </button>
              <button
                type="button"
                onClick={() => navigate('/women')}
                className="px-5 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] hover:border-neutral-900 dark:hover:border-white text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 transition-colors whitespace-nowrap shrink-0"
              >
                Women
              </button>
              <button
                type="button"
                onClick={() => navigate('/men')}
                className="px-5 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1C1C22] hover:border-neutral-900 dark:hover:border-white text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 transition-colors whitespace-nowrap shrink-0"
              >
                Men
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[280px] lg:min-h-[410px] w-full bg-neutral-100 dark:bg-[#1C1C22] overflow-hidden">
            <img
              src="/images/hero-clothes.jpg"
              alt="Clothes Shop curated clothing lineup"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 2: 4-Column Service & Trust Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-4 border-b border-neutral-100 dark:border-neutral-800/80">
          {serviceHighlights.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="p-2 rounded-lg bg-neutral-50 dark:bg-[#141418] shrink-0">
                {item.icon}
              </div>
              <div className="min-w-0">
                <h2 className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 leading-snug">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Featured Products Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-5">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
              Featured Products
            </h2>
            <div className="hidden md:inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#141418]">
              {[
                { key: 'ALL', label: 'All' },
                { key: 'WOMEN', label: 'Women' },
                { key: 'MEN', label: 'Men' },
                { key: 'KIDS', label: 'Kids' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveFilter(tab.key)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activeFilter === tab.key
                      ? 'bg-white dark:bg-[#1C1C22] text-neutral-900 dark:text-white shadow-xs'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-xs font-bold text-[#FA5A38] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            View All →
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-neutral-100 dark:bg-neutral-800" />
                <div className="p-3.5 space-y-2">
                  <div className="h-2.5 w-16 bg-neutral-100 dark:bg-neutral-800 rounded" />
                  <div className="h-3.5 w-32 bg-neutral-100 dark:bg-neutral-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdded={onCartAdded} />
            ))}
          </div>
        )}
      </section>

      {/* Section 4: Shop by Clothing Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Browse by Category
          </h2>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-xs font-semibold text-[#FA5A38] hover:underline"
          >
            Explore Catalog ({products.length}) →
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((col) => (
            <button
              key={col.title}
              type="button"
              onClick={() => navigate(col.href)}
              className="group text-left rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] hover:border-[#FA5A38] p-3.5 flex items-center gap-3.5 transition-all"
            >
              <img
                src={col.image}
                alt={col.title}
                referrerPolicy="no-referrer"
                className="w-14 h-16 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-900 dark:text-white truncate group-hover:text-[#FA5A38] transition-colors">
                  {col.title}
                </p>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                  {col.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { ArrowRightIcon } from '../../shared/components/Icons.jsx';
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
    .slice(0, 6);

  const quickCollections = [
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
      {/* Section 1: Clean White Monochrome E-Commerce Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
        <div className="rounded-2xl bg-white dark:bg-[#141418] text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-800 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center animate-fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400 mb-3">
              Seasonal Drop · Phnom Penh
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.08] max-w-xl [text-wrap:balance]">
              Modern Clothes Built for Every Day.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-md">
              Shop heavyweight organic cotton tees, structured overshirts, and tailored trousers with fast Cash on Delivery across Cambodia.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0"
              >
                <span>Shop Collection</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/women')}
                className="px-5 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-transparent hover:border-neutral-900 dark:hover:border-white text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 transition-colors whitespace-nowrap shrink-0"
              >
                Women
              </button>
              <button
                type="button"
                onClick={() => navigate('/men')}
                className="px-5 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-transparent hover:border-neutral-900 dark:hover:border-white text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 transition-colors whitespace-nowrap shrink-0"
              >
                Men
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] lg:min-h-[460px] w-full bg-neutral-50 dark:bg-[#1C1C22] border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-neutral-800 overflow-hidden">
            <img
              src="/images/hero-clothes.jpg"
              alt="Clothes Shop seasonal clothing lineup"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Shop By Category Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Shop by Category
          </h2>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-xs font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white hover:underline tracking-wide"
          >
            View All →
          </button>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickCollections.map((col) => (
            <button
              key={col.title}
              type="button"
              onClick={() => navigate(col.href)}
              className="group text-left rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] hover:border-neutral-400 dark:hover:border-neutral-600 p-3.5 flex items-center gap-3.5 transition-all"
            >
              <img
                src={col.image}
                alt={col.title}
                referrerPolicy="no-referrer"
                className="w-14 h-16 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0 group-hover:scale-105 transition-transform"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-neutral-900 dark:text-white truncate">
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

      {/* Section 3: Featured Apparel Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400">
              Curated Apparel
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-1">
              Featured Clothes
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800">
            {[
              { key: 'ALL', label: 'Featured' },
              { key: 'WOMEN', label: 'Women' },
              { key: 'MEN', label: 'Men' },
              { key: 'KIDS', label: 'Kids' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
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

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden animate-pulse"
              >
                <div className="aspect-[3/4] bg-neutral-100 dark:bg-neutral-800" />
                <div className="p-4 space-y-2">
                  <div className="h-3 w-24 bg-neutral-100 dark:bg-neutral-800 rounded" />
                  <div className="h-4 w-44 bg-neutral-100 dark:bg-neutral-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdded={onCartAdded} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141418] text-neutral-900 dark:text-white text-xs font-bold uppercase tracking-wider hover:border-neutral-900 dark:hover:border-white transition-colors"
          >
            <span>Explore Full Catalog ({products.length} items)</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Section 4: White Monochrome Story & Trust Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 aspect-[4/3] lg:aspect-auto w-full bg-neutral-50 dark:bg-[#1C1C22] overflow-hidden border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800">
            <img
              src="/images/story-atelier.jpg"
              alt="Clothes Shop natural fabrics rack"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500 dark:text-neutral-400 mb-2">
              Member Offer · Code WELCOME15
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-tight [text-wrap:balance]">
              Tailored Everyday Fabrics. Built to Outlast Trends.
            </h2>
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-xl">
              Every garment uses 260gsm organic cotton, breathable linen, or structured wool blends with dependable sizing and clean stitching.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4 pt-6 border-t border-neutral-200 dark:border-neutral-800">
              <div>
                <div className="text-lg font-extrabold tabular-nums text-neutral-900 dark:text-white">Free</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">Delivery from $60</div>
              </div>
              <div>
                <div className="text-lg font-extrabold tabular-nums text-neutral-900 dark:text-white">30 Days</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">Size Exchanges</div>
              </div>
              <div>
                <div className="text-lg font-extrabold tabular-nums text-neutral-900 dark:text-white">COD</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">Cash on Delivery</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate, useLocation } from '../../shared/router.js';
import { ProductCard } from './ProductCard.jsx';

export function ShopPage({ presetGender = '', onCartAdded }) {
  const { search } = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const initialQuery = params.get('q') || '';
  const initialCategory = params.get('category') || 'all';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [gender, setGender] = useState(presetGender || 'ALL');
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState('featured');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setGender(presetGender || 'ALL');
  }, [presetGender]);

  useEffect(() => {
    setQuery(params.get('q') || '');
    if (params.get('category')) {
      setCategory(params.get('category'));
    }
  }, [params]);

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/api/products'), apiRequest('/api/categories')])
      .then(([prods, cats]) => {
        if (!active) return;
        setProducts(Array.isArray(prods) ? prods : []);
        setCategories(Array.isArray(cats) ? cats : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (gender !== 'ALL') {
        const matchExact = p.gender === gender;
        const matchUnisex = (gender === 'MEN' || gender === 'WOMEN') && p.gender === 'UNISEX';
        if (!matchExact && !matchUnisex) return false;
      }
      if (qLower) {
        const hay = `${p.name} ${p.description} ${p.categoryName}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    if (sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, category, gender, query, sort]);

  const title =
    gender === 'WOMEN'
      ? "Women's Clothing"
      : gender === 'MEN'
      ? "Men's Clothing"
      : gender === 'KIDS'
      ? "Kids' Clothing"
      : 'All Clothes';

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
            Clothes Shop Catalog
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-1">
            {title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by garment..."
            className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141418] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-[#111113] dark:focus:border-white"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] text-xs font-semibold text-neutral-800 dark:text-neutral-200 focus:outline-none focus:border-[#111113] dark:focus:border-white"
          >
            <option value="featured">Featured order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category & Gender filters */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              category === 'all'
                ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                : 'border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] text-neutral-600 dark:text-neutral-300'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                category === cat.slug
                  ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                  : 'border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#16161B] text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {['ALL', 'WOMEN', 'MEN', 'KIDS'].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGender(g);
                if (g === 'ALL') navigate('/shop');
                else navigate(`/${g.toLowerCase()}`);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                gender === g
                  ? 'text-neutral-900 dark:text-white bg-neutral-200 dark:bg-neutral-800'
                  : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              {g === 'ALL' ? 'All' : g.charAt(0) + g.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 rounded-xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="my-16 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 p-12">
          <p className="text-base font-semibold text-neutral-900 dark:text-white">
            No matching clothes found
          </p>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Try clearing your search or choosing another category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setGender('ALL');
              setQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-2">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} onAdded={onCartAdded} />
          ))}
        </div>
      )}
    </main>
  );
}

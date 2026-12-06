import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';
import { navigate } from '../../shared/router.js';
import { formatCurrency, formatGenderLabel } from '../../shared/utils/format.js';

export function ProductCard({ product, onAdded }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const variants = product.variants || [];
  const firstAvailableVariant =
    variants.find((v) => v.stock > 0) || variants[0];

  const handleQuickAdd = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!firstAvailableVariant) return;
    setAdding(true);
    try {
      await addToCart(firstAvailableVariant.id, 1);
      if (onAdded) onAdded(product);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/product/${product.slug}`)}
      className="group cursor-pointer rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-400 dark:hover:border-neutral-600 flex flex-col"
    >
      <div className="relative aspect-[3/4] w-full bg-neutral-50 dark:bg-[#1C1C22] overflow-hidden">
        <img
          src={product.imageUrl || '/images/prod-cotton-tee.jpg'}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.featured && (
          <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-white/95 dark:bg-[#141418]/90 text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-700 text-[10px] font-bold uppercase tracking-wider">
            Featured
          </span>
        )}
        {firstAvailableVariant && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={adding}
            className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200 absolute bottom-3 left-3 right-3 py-2 rounded-lg bg-white/95 hover:bg-white dark:bg-[#141418]/95 dark:hover:bg-[#1C1C22] text-neutral-900 dark:text-white border border-neutral-200 dark:border-neutral-700 text-xs font-bold shadow-sm"
          >
            {adding ? 'Adding to bag...' : `+ Quick Add · Size ${firstAvailableVariant.size}`}
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {formatGenderLabel(product.gender)} · {product.categoryName || 'Apparel'}
          </p>
          <h3 className="mt-1 text-[15px] font-bold text-neutral-900 dark:text-white leading-snug line-clamp-1 transition-colors">
            {product.name}
          </h3>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-[15px] font-extrabold tabular-nums text-neutral-900 dark:text-white">
            {formatCurrency(product.price)}
          </span>
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            {variants.slice(0, 4).map((v) => v.size).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}

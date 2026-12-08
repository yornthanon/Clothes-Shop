import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';
import { navigate } from '../../shared/router.js';
import { BagIcon } from '../../shared/components/Icons.jsx';
import { formatCurrency } from '../../shared/utils/format.js';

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
      className="group cursor-pointer rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 flex flex-col"
    >
      <div className="relative aspect-[4/4.2] w-full bg-[#F8F9FA] dark:bg-[#1C1C22] overflow-hidden">
        <img
          src={product.imageUrl || '/images/prod-cotton-tee.jpg'}
          alt={product.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.featured && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#FA5A38] text-white text-[10px] font-bold">
            Popular
          </span>
        )}
        {firstAvailableVariant && (
          <div className="opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-200 absolute bottom-3 inset-x-0 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={adding}
              title={`Add Size ${firstAvailableVariant.size} to Cart`}
              className="w-9 h-9 rounded-full bg-[#FA5A38] hover:bg-[#E04726] text-white flex items-center justify-center shadow-md transition-colors"
            >
              <BagIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/product/${product.slug}`);
              }}
              className="px-3 h-9 rounded-full bg-white hover:bg-neutral-50 text-neutral-900 border border-neutral-200 text-[11px] font-bold shadow-md transition-colors"
            >
              {adding ? 'Adding...' : 'Quick View'}
            </button>
          </div>
        )}
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            {product.categoryName || 'Apparel'}
          </p>
          <h3 className="mt-1 text-[13px] font-bold text-neutral-900 dark:text-white group-hover:text-[#FA5A38] leading-snug line-clamp-2 transition-colors">
            {product.name}
          </h3>
          <div className="mt-1 flex items-center gap-1 text-[11px]">
            <span className="text-amber-400 tracking-tighter" aria-hidden="true">★★★★★</span>
            <span className="text-neutral-400 tabular-nums">({variants.length * 14})</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[15px] font-extrabold tabular-nums text-neutral-900 dark:text-white">
            {formatCurrency(product.price)}
          </span>
          <span className="text-[11px] font-medium text-neutral-400">
            {variants.slice(0, 3).map((v) => v.size).join(' · ')}
          </span>
        </div>
      </div>
    </div>
  );
}

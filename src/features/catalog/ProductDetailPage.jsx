import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import { navigate } from '../../shared/router.js';
import { formatCurrency, formatGenderLabel } from '../../shared/utils/format.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useCart } from '../cart/CartContext.jsx';

export function ProductDetailPage({ slugOrId, onCartAdded }) {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/api/products/${slugOrId}`)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        const first = (data.variants || []).find((v) => v.stock > 0) || (data.variants || [])[0];
        setSelectedVariantId(first ? first.id : null);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slugOrId]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-7 aspect-[3/4] rounded-2xl bg-neutral-200 dark:bg-neutral-800 animate-pulse" />
        <div className="md:col-span-5 space-y-4">
          <div className="h-8 w-2/3 bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse" />
          <div className="h-6 w-28 bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse" />
          <div className="h-24 w-full bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold text-neutral-900 dark:text-white">
          Garment not found
        </h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-5 px-5 py-2.5 rounded-xl bg-[#111113] dark:bg-white text-white dark:text-[#111113] text-sm font-semibold"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const variants = product.variants || [];
  const selectedVariant = variants.find((v) => v.id === selectedVariantId) || variants[0];

  const handleAdd = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedVariant) return;
    setAdding(true);
    setMessage('');
    try {
      await addToCart(selectedVariant.id, quantity);
      setMessage('Added to your shopping bag');
      if (onCartAdded) onCartAdded(product);
    } catch (err) {
      setMessage(err.message || 'Could not add item');
    } finally {
      setAdding(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white mb-6 inline-block"
      >
        ← Back to Clothes
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[#F4F4F6] dark:bg-[#1C1C22] overflow-hidden aspect-[3/4]">
          <img
            src={product.imageUrl || '/images/prod-cotton-tee.jpg'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-900 dark:text-white">
              {formatGenderLabel(product.gender)} · {product.categoryName || 'Apparel'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white mt-1.5">
              {product.name}
            </h1>
            <p className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-900 dark:text-white">
              {formatCurrency(product.price)}
            </p>
          </div>

          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {product.description}
          </p>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                Select Size & Color
              </span>
              {selectedVariant && (
                <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                  {selectedVariant.stock} in stock
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {variants.map((variant) => {
                const isSelected = selectedVariant && variant.id === selectedVariant.id;
                const out = variant.stock <= 0;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={out}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#111113] dark:border-white bg-neutral-100 dark:bg-[#1C1C22] text-neutral-900 dark:text-white'
                        : 'border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24] text-neutral-700 dark:text-neutral-200 hover:border-neutral-400'
                    } ${out ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <div className="text-xs font-semibold">{variant.size}</div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                      {variant.color}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1E1E24]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-l-xl"
              >
                −
              </button>
              <span className="px-3 py-2 text-sm font-semibold tabular-nums text-neutral-900 dark:text-white">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) =>
                    selectedVariant ? Math.min(selectedVariant.stock, q + 1) : q + 1
                  )
                }
                className="px-3 py-2.5 text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-r-xl"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={adding || !selectedVariant || selectedVariant.stock <= 0}
              className="flex-1 py-3 px-5 rounded-xl bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {!user
                ? 'Sign in to Purchase'
                : adding
                ? 'Adding...'
                : 'Add to Bag'}
            </button>
          </div>

          {message && (
            <div className="rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 px-3.5 py-2.5 text-xs font-medium text-neutral-900 dark:text-neutral-100 flex items-center justify-between">
              <span>{message}</span>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="underline font-semibold"
              >
                View Bag
              </button>
            </div>
          )}

          <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400 space-y-1.5">
            <p>· Free shipping on orders over $60</p>
            <p>· Cash on Delivery or direct order checkout</p>
            <p>· 30-day size exchanges</p>
          </div>
        </div>
      </div>
    </main>
  );
}

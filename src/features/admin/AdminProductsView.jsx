import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../../shared/api.js';
import {
  CloseIcon,
  EditIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../../shared/components/Icons.jsx';
import { formatCurrency, formatGenderLabel } from '../../shared/utils/format.js';

const GALLERY_IMAGES = [
  '/images/prod-cotton-tee.jpg',
  '/images/prod-terry-hoodie.jpg',
  '/images/prod-oxford-shirt.jpg',
  '/images/prod-linen-overshirt.jpg',
  '/images/prod-pleated-trousers.jpg',
  '/images/prod-knit-cardigan.jpg',
  '/images/prod-denim-jacket.jpg',
  '/images/prod-slip-dress.jpg',
  '/images/prod-trench-coat.jpg',
  '/images/prod-kids-sweatshirt.jpg',
  '/images/prod-cargo-joggers.jpg',
  '/images/prod-polo-knit.jpg',
];

export function AdminProductsView({
  products,
  categories,
  openNewTrigger,
  onRefresh,
}) {
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('48.00');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState('UNISEX');
  const [imageUrl, setImageUrl] = useState(GALLERY_IMAGES[0]);
  const [featured, setFeatured] = useState(true);
  const [active, setActive] = useState(true);
  const [variants, setVariants] = useState([
    { size: 'S', color: 'Black', stock: 12 },
    { size: 'M', color: 'Black', stock: 16 },
    { size: 'L', color: 'Black', stock: 14 },
  ]);

  const openAddModal = useCallback(() => {
    setEditingId(null);
    setName('');
    setDescription('');
    setPrice('54.00');
    setCategoryId(categories[0] ? String(categories[0].id) : '1');
    setGender('UNISEX');
    setImageUrl(GALLERY_IMAGES[0]);
    setFeatured(true);
    setActive(true);
    setVariants([
      { size: 'S', color: 'Ivory', stock: 12 },
      { size: 'M', color: 'Ivory', stock: 18 },
      { size: 'L', color: 'Ivory', stock: 14 },
    ]);
    setFormError('');
    setModalOpen(true);
  }, [categories]);

  useEffect(() => {
    if (openNewTrigger > 0) {
      openAddModal();
    }
  }, [openNewTrigger, openAddModal]);

  const openEditModal = (product) => {
    setEditingId(product.id);
    setName(product.name || '');
    setDescription(product.description || '');
    setPrice(String(product.price || 0));
    setCategoryId(String(product.categoryId || (categories[0] && categories[0].id) || 1));
    setGender(product.gender || 'UNISEX');
    setImageUrl(product.imageUrl || GALLERY_IMAGES[0]);
    setFeatured(Boolean(product.featured));
    setActive(product.active !== false);
    setVariants(
      (product.variants && product.variants.length
        ? product.variants
        : [{ size: 'M', color: 'Default', stock: 10 }]
      ).map((v) => ({ id: v.id, size: v.size, color: v.color, stock: v.stock }))
    );
    setFormError('');
    setModalOpen(true);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (products || []).filter((p) => {
      if (genderFilter !== 'ALL' && p.gender !== genderFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.categoryName || ''} ${p.description || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, genderFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim()) {
      setFormError('Garment name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        price: Number(price || 0),
        categoryId: Number(categoryId || 1),
        gender,
        imageUrl: imageUrl.trim() || GALLERY_IMAGES[0],
        featured,
        active,
        variants: variants.map((v) => ({
          id: v.id,
          size: String(v.size || 'M').trim(),
          color: String(v.color || 'Default').trim(),
          stock: Math.max(0, Number(v.stock || 0)),
        })),
      };
      if (editingId) {
        await apiRequest(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          body: payload,
        });
      } else {
        await apiRequest('/api/admin/products', {
          method: 'POST',
          body: payload,
        });
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    await apiRequest(`/api/admin/products/${product.id}`, { method: 'DELETE' });
    await onRefresh();
  };

  const addVariantRow = () => {
    setVariants((prev) => [...prev, { size: 'XL', color: prev[0]?.color || 'Black', stock: 10 }]);
  };

  const updateVariantField = (idx, field, val) => {
    setVariants((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row))
    );
  };

  const removeVariantRow = (idx) => {
    setVariants((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Clothes catalog
          </h1>
          <p className="text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5">
            Add, edit, and organize garments, pricing, sizes, and stock.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] text-[13px] font-bold transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add clothes</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] overflow-hidden">
        <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            {['ALL', 'WOMEN', 'MEN', 'KIDS', 'UNISEX'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  genderFilter === g
                    ? 'bg-[#111113] dark:bg-white text-white dark:text-[#111113]'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {g === 'ALL' ? 'All' : formatGenderLabel(g)}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <SearchIcon className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search garments..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#1C1C22] text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:border-[#111113] dark:focus:border-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50 dark:bg-[#1A1A20] border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                <th className="py-3 pl-4 pr-3">Product</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Line</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Stock</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/70 text-[13px]">
              {filteredProducts.map((product) => {
                const totalStock = (product.variants || []).reduce(
                  (sum, v) => sum + Number(v.stock || 0),
                  0
                );
                return (
                  <tr
                    key={product.id}
                    className="hover:bg-neutral-50 dark:hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="py-3 pl-4 pr-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-10 h-11 rounded-lg object-cover bg-neutral-100 dark:bg-neutral-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-900 dark:text-white truncate">
                            {product.name}
                          </p>
                          <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
                            {(product.variants || []).map((v) => v.size).join(', ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-neutral-600 dark:text-neutral-300">
                      {product.categoryName || 'Apparel'}
                    </td>
                    <td className="py-3 px-3 text-neutral-600 dark:text-neutral-300">
                      {formatGenderLabel(product.gender)}
                    </td>
                    <td className="py-3 px-3 font-bold tabular-nums text-neutral-900 dark:text-white">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="py-3 px-3 tabular-nums">
                      <span
                        className={`font-bold ${
                          totalStock <= 15
                            ? 'text-neutral-900 dark:text-white'
                            : 'text-neutral-700 dark:text-neutral-300'
                        }`}
                      >
                        {totalStock} units
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                          product.active
                            ? 'bg-[#111113] text-white dark:bg-white dark:text-[#111113]'
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                        }`}
                      >
                        {product.active ? 'Active' : 'Archived'}
                      </span>
                    </td>
                    <td className="py-3 px-3 pr-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-neutral-200 dark:border-neutral-700 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:border-[#111113] dark:hover:border-white mr-1.5"
                      >
                        <EditIcon className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        title="Delete product"
                        className="inline-flex items-center justify-center p-1.5 rounded-md text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-neutral-500">
                    No clothes match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Garment Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#141418] border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-neutral-900 dark:text-white">
                {editingId ? 'Edit clothing item' : 'Add new clothing item'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs max-h-[78vh] overflow-y-auto">
              {formError && (
                <div className="p-2.5 rounded-lg bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white border border-neutral-300 dark:border-neutral-700 font-semibold">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold mb-1">Garment name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Organic Cotton Overshirt"
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold mb-1">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  >
                    {(categories || []).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Collection line</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                  >
                    <option value="WOMEN">Women</option>
                    <option value="MEN">Men</option>
                    <option value="KIDS">Kids</option>
                    <option value="UNISEX">Unisex</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Fabric weight, fit notes, and styling details"
                  className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                />
              </div>

              <div>
                <label className="block font-bold mb-1.5">Product photo (pick studio photo or paste URL)</label>
                <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
                  {GALLERY_IMAGES.map((img) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setImageUrl(img)}
                      className={`w-12 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                        imageUrl === img
                          ? 'border-[#111113] dark:border-white scale-105'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="Studio garment" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full mt-2 px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-bold">Size &amp; Color Inventory</label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-neutral-900 dark:text-white font-bold hover:underline"
                  >
                    + Add size
                  </button>
                </div>
                <div className="space-y-2">
                  {variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={v.size}
                        onChange={(e) => updateVariantField(idx, 'size', e.target.value)}
                        placeholder="Size"
                        className="col-span-3 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                      />
                      <input
                        type="text"
                        value={v.color}
                        onChange={(e) => updateVariantField(idx, 'color', e.target.value)}
                        placeholder="Color"
                        className="col-span-5 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                      />
                      <input
                        type="number"
                        min="0"
                        value={v.stock}
                        onChange={(e) => updateVariantField(idx, 'stock', e.target.value)}
                        placeholder="Stock"
                        className="col-span-3 px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1C1C22]"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariantRow(idx)}
                        className="col-span-1 text-neutral-400 hover:text-neutral-900 dark:hover:text-white flex justify-center"
                        aria-label="Remove size"
                      >
                        <TrashIcon className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="rounded accent-[#111113] dark:accent-white"
                  />
                  <span>Featured on home page</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="rounded accent-[#111113] dark:accent-white"
                  />
                  <span>Active in storefront</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#111113] hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-[#111113] font-bold"
                >
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Create garment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Product } from "@/lib/types";
import { productFit, productSport, productStyle, type PlpMeta } from "@/lib/plp";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Reveal } from "@/components/home/HomeMotion";
import "./plp.css";

type SortKey = "recommended" | "price-asc" | "price-desc" | "new" | "sellers";

const SORT_LABELS: Record<SortKey, string> = {
  recommended: "Recommended",
  "price-asc": "Price Low To High",
  "price-desc": "Price High To Low",
  new: "New Arrivals",
  sellers: "Top Sellers",
};

const PAGE_SIZE = 24;
const SIZE_GRID = [
  "3", "4", "4.5", "5", "5.5", "6",
  "6.5", "7", "7.5", "8", "8.5", "9",
  "9.5", "10", "10.5", "11", "11.5", "12",
  "12.5", "13", "13.5", "14", "14.5", "15",
  "15.5", "16", "16.5", "17", "18", "OSFA",
  "XXS", "XS", "S", "M", "L", "XL",
  "XXL", "3XL", "S/M", "M/L", "L/XL", "34",
  "7-8.5", "7-9", "9-11", "10-13", "Mini", "Adult",
];
const COLOR_SWATCH: Record<string, string> = {
  Black: "#191919",
  Blue: "#1d6fd6",
  Brown: "#6b3f2a",
  Gray: "#8a8d91",
  Green: "#2e9b3a",
  Metallic: "linear-gradient(135deg,#cfd4da,#8e959c 50%,#e8eaed)",
  "Multi-Colored": "conic-gradient(#1d6fd6,#2e9b3a,#f5c518,#f5a3c0,#7b3fa0,#e10600)",
  Orange: "#f08a1c",
  Pink: "#f5a3c0",
  Purple: "#7b3fa0",
  Red: "#e10600",
  Tan: "#c4a574",
  White: "#ffffff",
  Yellow: "#f5c518",
};

function sizeKey(raw: string) {
  const size = raw.trim();
  if (size === "OS" || size.toLowerCase() === "one size") return "OSFA";
  return size;
}

function sizeMatches(variantSize: string, selected: string) {
  return sizeKey(variantSize) === selected || variantSize === selected;
}

function unique(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function colorGroup(raw: string) {
  const n = raw.toLowerCase();
  if (n.includes("black") || n.includes("carbon") || n.includes("shadow") || n.includes("ghost") || n.includes("storm")) {
    return "Black";
  }
  if (n.includes("navy") || n.includes("blue") || n.includes("teal") || n.includes("cobalt")) return "Blue";
  if (n.includes("brown") || n.includes("chocolate")) return "Brown";
  if (n.includes("gray") || n.includes("grey") || n.includes("charcoal") || n.includes("heather") || n.includes("silver")) {
    return n.includes("silver") ? "Metallic" : "Gray";
  }
  if (n.includes("green") || n.includes("olive") || n.includes("lime") || n.includes("volt")) return "Green";
  if (n.includes("metal") || n.includes("chrome")) return "Metallic";
  if (n.includes("multi") || n.includes("rainbow")) return "Multi-Colored";
  if (n.includes("orange") || n.includes("blaze")) return "Orange";
  if (n.includes("pink") || n.includes("rose") || n.includes("blush")) return "Pink";
  if (n.includes("purple") || n.includes("violet") || n.includes("lavender")) return "Purple";
  if (n.includes("red") || n.includes("crimson")) return "Red";
  if (n.includes("tan") || n.includes("beige") || n.includes("cream") || n.includes("taupe") || n.includes("sand")) return "Tan";
  if (n.includes("white") || n.includes("ivory") || n.includes("frost")) return "White";
  if (n.includes("yellow") || n.includes("gold")) return "Yellow";
  return titleCase(raw);
}

function Chip({
  label,
  open,
  active,
  wide,
  onToggle,
  onClose,
  children,
}: {
  label: string;
  open: boolean;
  active?: boolean;
  wide?: boolean;
  onToggle: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="vanna-plp-chip">
      <button type="button" className={open || active ? "is-open" : ""} onClick={onToggle}>
        {label}
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={open ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
        </svg>
      </button>
      {open ? (
        <div className={`vanna-plp-menu ${wide ? "wide" : ""}`} onClick={(event) => event.stopPropagation()}>
          <button type="button" className="vanna-plp-menu-x" aria-label="Close" onClick={onClose}>
            ×
          </button>
          {children}
        </div>
      ) : null}
    </div>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="vanna-plp-check">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>
        {label} [{count}]
      </span>
    </label>
  );
}

export function ProductListing({ products, meta }: { products: Product[]; meta: PlpMeta }) {
  const [open, setOpen] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSection, setSheetSection] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>("recommended");
  const [cols, setCols] = useState<4 | 2>(4);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Record<string, string[]>>({
    category: meta.category ? [meta.category] : [],
    style: [],
    size: [],
    color: [],
    sport: meta.sport ? [meta.sport] : [],
    fit: [],
  });

  const priceBounds = useMemo(() => {
    const prices = products.map((p) => Number(p.price)).filter((n) => Number.isFinite(n));
    const min = prices.length ? Math.floor(Math.min(...prices)) : 0;
    const max = prices.length ? Math.ceil(Math.max(...prices)) : 300;
    return { min, max };
  }, [products]);

  const [draftMin, setDraftMin] = useState(String(priceBounds.min));
  const [draftMax, setDraftMax] = useState(String(priceBounds.max));
  const [priceRange, setPriceRange] = useState<{ min: number; max: number } | null>(null);

  useEffect(() => {
    setDraftMin(String(priceBounds.min));
    setDraftMax(String(priceBounds.max));
  }, [priceBounds.min, priceBounds.max]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheetOpen]);

  const facets = useMemo(() => {
    const category = unique(products.map((p) => p.categorySlug)).map((id) => ({
      id,
      label: titleCase(id),
      count: products.filter((p) => p.categorySlug === id).length,
    }));
    const style = unique(products.map((p) => productStyle(p.name, p.categorySlug))).map((id) => ({
      id,
      label: id,
      count: products.filter((p) => productStyle(p.name, p.categorySlug) === id).length,
    }));
    const sport = unique(products.map((p) => productSport(p.name, p.categorySlug))).map((id) => ({
      id,
      label: id,
      count: products.filter((p) => productSport(p.name, p.categorySlug) === id).length,
    }));
    const fit = unique(products.map((p) => productFit(p.name))).map((id) => ({
      id,
      label: id,
      count: products.filter((p) => productFit(p.name) === id).length,
    }));
    const colorMap = new Map<string, number>();
    products.forEach((p) => {
      unique(p.variants.map((v) => colorGroup(v.color))).forEach((c) => {
        colorMap.set(c, (colorMap.get(c) || 0) + 1);
      });
    });
    const color = Array.from(colorMap.entries())
      .map(([id, count]) => ({ id, label: id, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
    const availableSizes = unique(products.flatMap((p) => p.variants.map((v) => sizeKey(v.size))));
    const size = [...SIZE_GRID, ...availableSizes.filter((size) => !SIZE_GRID.includes(size))];
    return { category, style, sport, fit, color, size };
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.slice();
    if (selected.category.length) list = list.filter((p) => selected.category.includes(p.categorySlug));
    if (selected.style.length) {
      list = list.filter((p) => selected.style.includes(productStyle(p.name, p.categorySlug)));
    }
    if (selected.size.length) {
      list = list.filter((p) => p.variants.some((v) => selected.size.some((size) => sizeMatches(v.size, size))));
    }
    if (selected.color.length) {
      list = list.filter((p) => p.variants.some((v) => selected.color.includes(colorGroup(v.color))));
    }
    if (selected.sport.length) {
      list = list.filter((p) => selected.sport.includes(productSport(p.name, p.categorySlug)));
    }
    if (selected.fit.length) list = list.filter((p) => selected.fit.includes(productFit(p.name)));
    if (priceRange) {
      list = list.filter((p) => {
        const price = Number(p.price);
        return price >= priceRange.min && price <= priceRange.max;
      });
    }
    if (meta.collection === "sale") list = list.filter((p) => Number(p.price) <= 79);
    if (sort === "price-asc") list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "new") list.sort((a, b) => b.id - a.id);
    if (sort === "sellers") {
      list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(a.price) - Number(b.price));
    }
    return list;
  }, [products, selected, sort, meta.collection, priceRange]);

  const shown = filtered.slice(0, visible);

  function toggleValue(facet: string, value: string) {
    setVisible(PAGE_SIZE);
    setSelected((prev) => {
      const current = prev[facet] || [];
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [facet]: next };
    });
  }

  function toggleOpen(id: string) {
    setOpen((current) => (current === id ? null : id));
  }

  function applyPrice() {
    const min = Math.max(priceBounds.min, Number(draftMin) || priceBounds.min);
    const max = Math.min(priceBounds.max, Number(draftMax) || priceBounds.max);
    setPriceRange({ min: Math.min(min, max), max: Math.max(min, max) });
    setVisible(PAGE_SIZE);
    setOpen(null);
  }

  function renderFacet(id: string) {
    if (id === "category") {
      return facets.category.map((option) => (
        <CheckRow
          key={option.id}
          label={option.label}
          count={option.count}
          checked={selected.category.includes(option.id)}
          onChange={() => toggleValue("category", option.id)}
        />
      ));
    }
    if (id === "style") {
      return facets.style.map((option) => (
        <CheckRow
          key={option.id}
          label={option.label}
          count={option.count}
          checked={selected.style.includes(option.id)}
          onChange={() => toggleValue("style", option.id)}
        />
      ));
    }
    if (id === "size") {
      return (
        <div className="vanna-plp-size-grid">
          {facets.size.map((size) => (
            <button key={size} type="button" className={selected.size.includes(size) ? "is-on" : ""} onClick={() => toggleValue("size", size)}>
              {size}
            </button>
          ))}
        </div>
      );
    }
    if (id === "color") {
      return (
        <div className="vanna-plp-color-grid">
          {facets.color.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`vanna-plp-swatch ${selected.color.includes(option.id) ? "is-on" : ""}`}
              onClick={() => toggleValue("color", option.id)}
            >
              <span className="vanna-plp-dot" style={{ background: COLOR_SWATCH[option.id] || "#dfe0e1" }} />
              <span>
                {option.label} ({option.count})
              </span>
            </button>
          ))}
        </div>
      );
    }
    if (id === "price") {
      return (
        <div className="vanna-plp-price">
          <div className="vanna-plp-price-row">
            <label>
              From
              <span className="vanna-plp-money">
                $
                <input type="number" min={priceBounds.min} max={priceBounds.max} value={draftMin} onChange={(event) => setDraftMin(event.target.value)} />
              </span>
            </label>
            <label>
              To
              <span className="vanna-plp-money">
                $
                <input type="number" min={priceBounds.min} max={priceBounds.max} value={draftMax} onChange={(event) => setDraftMax(event.target.value)} />
              </span>
            </label>
          </div>
          <div className="vanna-plp-dual">
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              value={Math.min(Number(draftMin) || priceBounds.min, Number(draftMax) || priceBounds.max)}
              onChange={(event) => {
                const next = Number(event.target.value);
                const max = Number(draftMax) || priceBounds.max;
                setDraftMin(String(Math.min(next, max)));
              }}
            />
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              value={Math.max(Number(draftMax) || priceBounds.max, Number(draftMin) || priceBounds.min)}
              onChange={(event) => {
                const next = Number(event.target.value);
                const min = Number(draftMin) || priceBounds.min;
                setDraftMax(String(Math.max(next, min)));
              }}
            />
          </div>
          <button type="button" className="vanna-plp-apply" onClick={applyPrice}>
            Apply
          </button>
        </div>
      );
    }
    if (id === "sport") {
      return facets.sport.map((option) => (
        <CheckRow
          key={option.id}
          label={option.label}
          count={option.count}
          checked={selected.sport.includes(option.id)}
          onChange={() => toggleValue("sport", option.id)}
        />
      ));
    }
    return facets.fit.map((option) => (
      <CheckRow
        key={option.id}
        label={option.label}
        count={option.count}
        checked={selected.fit.includes(option.id)}
        onChange={() => toggleValue("fit", option.id)}
      />
    ));
  }

  const sheetSections = [
    { id: "category", label: "Category" },
    { id: "style", label: "Style" },
    { id: "size", label: "Size" },
    { id: "color", label: "Color" },
    { id: "price", label: "Price" },
    { id: "sport", label: "Sport" },
    { id: "fit", label: "Fit" },
  ];

  const priceActive = Boolean(priceRange);

  return (
    <div className="vanna-plp">
      <div className="vanna-plp-sale">
        <strong>Up to 50% off sale</strong>
        <div className="vanna-plp-sale-links">
          <Link href="/sale">Shop now</Link>
          <Link href="/sale">See details</Link>
        </div>
      </div>
      <div className="vanna-plp-wrap">
        <Reveal>
          <nav className="vanna-plp-crumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="vanna-plp-crumb-rest">
              <span>•</span>
              <span>{meta.crumb}</span>
            </span>
          </nav>
          <h1 className="vanna-plp-title">{meta.title}</h1>
        </Reveal>

        <div className="vanna-plp-sticky">
          <div className="vanna-plp-toolbar" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="vanna-plp-m-filters"
              onClick={() => {
                setSheetOpen(true);
                setOpen(null);
              }}
            >
              Filters
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h16M7 12h10M10 17h4" />
              </svg>
            </button>

            <div className="vanna-plp-filters">

              <Chip label="Category" open={open === "category"} active={selected.category.length > 0} onToggle={() => toggleOpen("category")} onClose={() => setOpen(null)}>
                {facets.category.map((option) => (
                  <CheckRow
                    key={option.id}
                    label={option.label}
                    count={option.count}
                    checked={selected.category.includes(option.id)}
                    onChange={() => toggleValue("category", option.id)}
                  />
                ))}
              </Chip>

              <Chip label="Style" open={open === "style"} active={selected.style.length > 0} onToggle={() => toggleOpen("style")} onClose={() => setOpen(null)}>
                {facets.style.map((option) => (
                  <CheckRow
                    key={option.id}
                    label={option.label}
                    count={option.count}
                    checked={selected.style.includes(option.id)}
                    onChange={() => toggleValue("style", option.id)}
                  />
                ))}
              </Chip>

              <Chip label="Size" open={open === "size"} active={selected.size.length > 0} wide onToggle={() => toggleOpen("size")} onClose={() => setOpen(null)}>
                <div className="vanna-plp-size-grid">
                  {facets.size.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={selected.size.includes(size) ? "is-on" : ""}
                      onClick={() => toggleValue("size", size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </Chip>

              <Chip label="Color" open={open === "color"} active={selected.color.length > 0} wide onToggle={() => toggleOpen("color")} onClose={() => setOpen(null)}>
                <div className="vanna-plp-color-grid">
                  {facets.color.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      className={`vanna-plp-swatch ${selected.color.includes(option.id) ? "is-on" : ""}`}
                      onClick={() => toggleValue("color", option.id)}
                    >
                      <span
                        className="vanna-plp-dot"
                        style={{ background: COLOR_SWATCH[option.id] || "#dfe0e1" }}
                      />
                      <span>
                        {option.label} ({option.count})
                      </span>
                    </button>
                  ))}
                </div>
              </Chip>

              <Chip label="Price" open={open === "price"} active={priceActive} wide onToggle={() => toggleOpen("price")} onClose={() => setOpen(null)}>
                <div className="vanna-plp-price">
                  <div className="vanna-plp-price-row">
                    <label>
                      From
                      <span className="vanna-plp-money">
                        $
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={draftMin}
                          onChange={(event) => setDraftMin(event.target.value)}
                        />
                      </span>
                    </label>
                    <label>
                      To
                      <span className="vanna-plp-money">
                        $
                        <input
                          type="number"
                          min={priceBounds.min}
                          max={priceBounds.max}
                          value={draftMax}
                          onChange={(event) => setDraftMax(event.target.value)}
                        />
                      </span>
                    </label>
                  </div>
                  <div className="vanna-plp-dual">
                    <input
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      value={Math.min(Number(draftMin) || priceBounds.min, Number(draftMax) || priceBounds.max)}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        const max = Number(draftMax) || priceBounds.max;
                        setDraftMin(String(Math.min(next, max)));
                      }}
                    />
                    <input
                      type="range"
                      min={priceBounds.min}
                      max={priceBounds.max}
                      value={Math.max(Number(draftMax) || priceBounds.max, Number(draftMin) || priceBounds.min)}
                      onChange={(event) => {
                        const next = Number(event.target.value);
                        const min = Number(draftMin) || priceBounds.min;
                        setDraftMax(String(Math.max(next, min)));
                      }}
                    />
                  </div>
                  <button type="button" className="vanna-plp-apply" onClick={applyPrice}>
                    Apply
                  </button>
                </div>
              </Chip>

              <Chip label="Sport" open={open === "sport"} active={selected.sport.length > 0} onToggle={() => toggleOpen("sport")} onClose={() => setOpen(null)}>
                {facets.sport.map((option) => (
                  <CheckRow
                    key={option.id}
                    label={option.label}
                    count={option.count}
                    checked={selected.sport.includes(option.id)}
                    onChange={() => toggleValue("sport", option.id)}
                  />
                ))}
              </Chip>

              <Chip label="Fit" open={open === "fit"} active={selected.fit.length > 0} onToggle={() => toggleOpen("fit")} onClose={() => setOpen(null)}>
                {facets.fit.map((option) => (
                  <CheckRow
                    key={option.id}
                    label={option.label}
                    count={option.count}
                    checked={selected.fit.includes(option.id)}
                    onChange={() => toggleValue("fit", option.id)}
                  />
                ))}
              </Chip>
            </div>

            <div className="vanna-plp-sort">
              <button type="button" className={open === "sort" ? "is-open" : ""} onClick={() => toggleOpen("sort")}>
                {SORT_LABELS[sort]}
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d={open === "sort" ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
                </svg>
              </button>
              {open === "sort" ? (
                <div className="vanna-plp-menu right list" onClick={(event) => event.stopPropagation()}>
                  {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="opt"
                      onClick={() => {
                        setSort(key);
                        setOpen(null);
                      }}
                    >
                      {SORT_LABELS[key]}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="vanna-plp-meta">
            <p className="vanna-plp-count">{filtered.length} products</p>
            <div className="vanna-plp-views">
              <button type="button" className={cols === 2 ? "is-on" : ""} aria-label="Two column grid" onClick={() => setCols(2)}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <rect x="3" y="3" width="8" height="8" />
                  <rect x="13" y="3" width="8" height="8" />
                  <rect x="3" y="13" width="8" height="8" />
                  <rect x="13" y="13" width="8" height="8" />
                </svg>
              </button>
              <button type="button" className={cols === 4 ? "is-on" : ""} aria-label="Four column grid" onClick={() => setCols(4)}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                  <rect x="2" y="2" width="4.5" height="4.5" />
                  <rect x="9.75" y="2" width="4.5" height="4.5" />
                  <rect x="17.5" y="2" width="4.5" height="4.5" />
                  <rect x="2" y="9.75" width="4.5" height="4.5" />
                  <rect x="9.75" y="9.75" width="4.5" height="4.5" />
                  <rect x="17.5" y="9.75" width="4.5" height="4.5" />
                  <rect x="2" y="17.5" width="4.5" height="4.5" />
                  <rect x="9.75" y="17.5" width="4.5" height="4.5" />
                  <rect x="17.5" y="17.5" width="4.5" height="4.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="vanna-plp-empty">No products match those filters.</p>
        ) : (
          <div className={`vanna-plp-grid cols-${cols}`}>
            {shown.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}

        {visible < filtered.length ? (
          <div className="vanna-plp-more">
            <button type="button" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
              Load more
            </button>
          </div>
        ) : null}

        <p className="vanna-plp-seo">{meta.seo}</p>
      </div>

      {sheetOpen ? (
        <div className="vanna-plp-sheet" role="dialog" aria-modal="true" aria-label="Product Filters">
          <div className="vanna-plp-sheet-head">
            <h2>Product Filters</h2>
            <button type="button" aria-label="Close" onClick={() => setSheetOpen(false)}>
              ×
            </button>
          </div>
          <div className="vanna-plp-sheet-body">
            {sheetSections.map((section) => {
              const expanded = sheetSection === section.id;
              return (
                <div key={section.id} className="vanna-plp-acc">
                  <button
                    type="button"
                    className={expanded ? "is-open" : ""}
                    onClick={() => setSheetSection(expanded ? null : section.id)}
                  >
                    {section.label}
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d={expanded ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
                    </svg>
                  </button>
                  {expanded ? <div className="vanna-plp-acc-body">{renderFacet(section.id)}</div> : null}
                </div>
              );
            })}
          </div>
          <div className="vanna-plp-sheet-foot">
            <button
              type="button"
              onClick={() => {
                applyPrice();
                setSheetOpen(false);
              }}
            >
              Show products
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Product } from "@/lib/types";
import { isWishlisted, toggleWishlist } from "@/lib/wishlist";
import { displayProductName, productSubtitle } from "@/lib/plp";
import { productImageSrc } from "@/lib/images";
import { PaymentLogos } from "@/components/payments/PaymentLogos";

const CLOTHING_SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];
const SHOE_SIZES = ["6", "7", "8", "9", "10", "11", "12", "13"];

function Caret({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
      {open ? <path d="M6 14l6-6 6 6" /> : <path d="M6 10l6 6 6-6" />}
    </svg>
  );
}

export function ProductBuyBox({ product }: { product: Product }) {
  const { token } = useAuth();
  const router = useRouter();
  const [color, setColor] = useState(product.variants[0]?.color || "");
  const [size, setSize] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState("description");

  useEffect(() => {
    setSaved(isWishlisted(product.slug));
  }, [product.slug]);

  const name = displayProductName(product.name);
  const subtitle = productSubtitle(product);
  const colors = useMemo(() => Array.from(new Set(product.variants.map((v) => v.color))), [product.variants]);
  const availableSizes = useMemo(
    () =>
      Array.from(
        new Set(product.variants.filter((v) => (!color || v.color === color) && v.stock > 0).map((v) => v.size)),
      ),
    [product.variants, color],
  );
  const sizeOptions =
    product.categorySlug === "shoes" ? SHOE_SIZES : product.categorySlug === "clothing" ? CLOTHING_SIZES : availableSizes;
  const shownSizes = Array.from(new Set([...sizeOptions, ...availableSizes]));
  const selected = product.variants.find((v) => v.size === size && v.color === color && v.stock > 0);
  const styleNo = String(100000 + product.id);

  async function handleAdd() {
    if (!token) {
      router.push("/login");
      return;
    }
    if (!selected) {
      setMessage("Please select a size.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      await api.addToCart(token, selected.id, 1);
      setMessage("Added to cart");
      router.push("/cart");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add to cart");
    } finally {
      setLoading(false);
    }
  }

  const sections = [
    {
      id: "description",
      title: "Description",
      body: (
        <>
          <p>
            {product.description ||
              "This lifestyle piece is built for everyday wear — a clean VANNA silhouette with a graphic edge."}
          </p>
          <ul>
            <li>Style: {styleNo}</li>
            <li>Color: {color || "—"}</li>
          </ul>
        </>
      ),
    },
    {
      id: "measure",
      title: "Measure & Size",
      body: (
        <>
          <p>
            <strong>Model information</strong>
          </p>
          <p>Model 1 is 6&apos; 1&quot; tall and is wearing size M.</p>
          <p>Model 2 is 5&apos; 7&quot; tall and is wearing size S.</p>
        </>
      ),
    },
    {
      id: "features",
      title: "Features & Benefits",
      body: (
        <ul>
          <li>Made with at least 50% recycled materials</li>
        </ul>
      ),
    },
    {
      id: "details",
      title: "Details",
      body: (
        <ul>
          <li>Designed for: Lifestyle by VANNA</li>
          <li>Fit: Relaxed</li>
          <li>Length: Regular</li>
          <li>Gender: {product.gender === "UNISEX" ? "Unisex" : product.gender}</li>
        </ul>
      ),
    },
    {
      id: "care",
      title: "Materials & Care",
      body: (
        <>
          <p>
            <strong>Material information</strong>
          </p>
          <ul>
            <li>Shell: 50% Polyester, 50% Cotton</li>
          </ul>
          <p>
            <strong>Care instructions</strong>
          </p>
          <ul>
            <li>Wash and iron inside out</li>
            <li>Wash with similar colours</li>
            <li>Wash garment in a washing bag</li>
            <li>Exclusive of decoration</li>
            <li>Use only mild detergent</li>
          </ul>
        </>
      ),
    },
  ];

  return (
    <div className="pdp-buy">
      <h1 className="pdp-title">{name}</h1>
      <p className="pdp-kicker">{subtitle}</p>
      {product.featured ? <span className="pdp-badge">New</span> : <div className="h-3" />}
      <p className="pdp-price">${Number(product.price).toFixed(2)}</p>
      <div className="pdp-pay">
        Pay securely with
        <PaymentLogos className="mt-2" />
      </div>

      <p className="pdp-label">COLOR: {color}</p>
      <div className="pdp-swatches">
        {colors.map((value) => (
          <button
            key={value}
            type="button"
            className={`pdp-swatch ${color === value ? "is-on" : ""}`}
            onClick={() => {
              setColor(value);
              setSize("");
            }}
            aria-label={value}
          >
            <img src={productImageSrc(product.imageUrl, 120)} alt={value} />
          </button>
        ))}
      </div>

      <div className="pdp-size-head">
        <p className="pdp-label" style={{ margin: 0 }}>
          SIZE
        </p>
        <span className="pdp-size-guide">Size guide</span>
      </div>
      <div className="pdp-sizes">
        {shownSizes.map((value) => {
          const inStock = availableSizes.includes(value);
          return (
            <button
              key={value}
              type="button"
              disabled={!inStock}
              onClick={() => setSize(value)}
              className={`pdp-size ${size === value ? "is-on" : ""} ${!inStock ? "is-oos" : ""}`}
            >
              {value}
            </button>
          );
        })}
      </div>

      <div className="pdp-cta">
        <button
          type="button"
          className="pdp-heart"
          aria-label="Wishlist"
          onClick={() => setSaved(toggleWishlist(product.slug).includes(product.slug))}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M12 20.5S4.5 15.2 2.8 11.2C1.5 8.2 3.2 5 6.6 5c1.7 0 3 1 3.8 2.1C11.2 6 12.5 5 14.2 5c3.4 0 5.1 3.2 3.8 6.2C16.3 15.2 12 20.5 12 20.5z" />
          </svg>
        </button>
        <button type="button" className="pdp-add" disabled={loading} onClick={handleAdd}>
          {loading ? "Adding..." : "Add to cart"}
        </button>
      </div>

      <p className="pdp-note ship">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" />
          <circle cx="7" cy="19" r="1.6" />
          <circle cx="17" cy="19" r="1.6" />
        </svg>
        This item qualifies for free shipping!
      </p>
      <p className="pdp-note">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 5v4h4" />
        </svg>
        Free returns on all qualifying orders.
      </p>
      {message ? <p className="pdp-msg">{message}</p> : null}

      <div className="pdp-acc">
        {sections.map((section) => (
          <div key={section.id} className="pdp-acc-item">
            <button type="button" className="acc-btn" onClick={() => setOpen(open === section.id ? "" : section.id)}>
              {section.title}
              <Caret open={open === section.id} />
            </button>
            {open === section.id ? <div className="pdp-acc-body">{section.body}</div> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

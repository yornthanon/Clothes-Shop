"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { loadProduct, peekProduct } from "@/lib/admin-cache";
import { useAuth } from "@/lib/auth";
import type { Product } from "@/lib/types";
import { ProductForm } from "../ProductForm";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { token } = useAuth();
  const id = Number(params.id);
  const [product, setProduct] = useState<Product | null>(() => (Number.isFinite(id) ? peekProduct(id) : null));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !Number.isFinite(id)) return;
    let cancelled = false;
    loadProduct(id, () => api.product(token, id))
      .then((found) => {
        if (!cancelled) setProduct(found);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load product");
      });
    return () => {
      cancelled = true;
    };
  }, [token, id]);

  if (error) return <p className="va-error">{error}</p>;
  if (!product) return <p className="va-muted">Loading...</p>;

  return (
    <div>
      <h1 className="va-title">Edit product</h1>
      <p className="va-sub">{product.name}</p>
      <ProductForm product={product} />
    </div>
  );
}

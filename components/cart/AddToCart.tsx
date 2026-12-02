"use client";

import { useCart } from "./CartProvider";
import type { Product, Variant } from "@/data/catalog";

export function toLine(p: Product, v: Variant) {
  return {
    variantId: v.id,
    slug: p.slug,
    title: p.name,
    variantTitle: v.title,
    priceCents: v.price_cents,
    image: v.image ?? p.media[0].url,
  };
}

export function AddToCart({
  product,
  variant,
  qty = 1,
  className = "btn btn-primary",
  children,
}: {
  product: Product;
  variant: Variant;
  qty?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const { add } = useCart();
  return (
    <button
      type="button"
      className={className}
      disabled={!variant.in_stock}
      onClick={() => add(toLine(product, variant), qty)}
    >
      {children ?? (variant.in_stock ? "Add to cart" : "Sold out")}
    </button>
  );
}

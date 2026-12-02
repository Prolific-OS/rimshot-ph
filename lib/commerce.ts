/**
 * The one place the storefront reads its catalog. Today it returns the local
 * copy in data/catalog.ts; when the open_carts store is set up, swap these for
 * OpenCart.products.list() / .get(slug) and map the response with the same shape.
 */
import { products, type Line, type Product } from "@/data/catalog";

export function listProducts(line?: Line): Product[] {
  return line ? products.filter((p) => p.line === line) : products;
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function sticksWithSpecs(): Product[] {
  return products.filter((p) => p.spec);
}

export function related(p: Product, count = 4): Product[] {
  const same = products.filter((x) => x.line === p.line && x.slug !== p.slug);
  const rest = products.filter((x) => x.line !== p.line && x.line !== "merch" && x.slug !== p.slug);
  return [...same, ...rest].slice(0, count);
}

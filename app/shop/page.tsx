import type { Metadata } from "next";
import { lines, type Line } from "@/data/catalog";
import { listProducts } from "@/lib/commerce";
import { ShopBrowser } from "@/components/shop/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop drumsticks and gear",
  description: "Every Rimshot drumstick, signature stick, marching stick and accessory, at the store price.",
};

export default async function Shop({ searchParams }: { searchParams: Promise<{ line?: string }> }) {
  const { line } = await searchParams;
  const initial = lines.find((l) => l.id === line)?.id as Line | undefined;

  return (
    <section aria-labelledby="shop-title" className="pb-28 pt-[calc(var(--header-h)+56px)]">
      <ShopBrowser key={initial ?? "all"} products={listProducts()} initialLine={initial} />
    </section>
  );
}

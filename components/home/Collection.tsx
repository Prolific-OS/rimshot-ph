"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { popular, type Line, type Product } from "@/data/catalog";
import { CollectionCard } from "./CollectionCard";

type Tab = { id: "popular" | Line | "gear-merch"; label: string };

const TABS: Tab[] = [
  { id: "popular", label: "Popular" },
  { id: "hickory", label: "Hickory" },
  { id: "signature", label: "Signature" },
  { id: "marching", label: "Marching" },
  { id: "budget", label: "Volksticks & Jaguar" },
  { id: "gear-merch", label: "Gear & merch" },
];

const SHOWN = 8;

export function Collection({ products }: { products: Product[] }) {
  const [tab, setTab] = useState<Tab["id"]>("popular");

  const items = useMemo(() => {
    if (tab === "popular") return popular.map((s) => products.find((p) => p.slug === s)!).filter(Boolean);
    if (tab === "gear-merch") return products.filter((p) => p.line === "gear" || p.line === "merch");
    return products.filter((p) => p.line === tab);
  }, [tab, products]);

  const shown = items.slice(0, SHOWN);
  const wholeShop = tab === "popular" || tab === "gear-merch";
  const shopHref = wholeShop ? "/shop" : `/shop?line=${tab}`;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Collection"
        className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="collection-panel"
            onClick={() => setTab(t.id)}
            className="chip shrink-0"
          >
            {t.label}
          </button>
        ))}
      </div>

      <ul
        id="collection-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        key={tab}
        className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
      >
        {shown.map((p, i) => (
          <li key={p.slug} className={`deal ${i >= 6 ? "max-sm:hidden" : ""}`} style={{ animationDelay: `${i * 45}ms` }}>
            <CollectionCard product={p} rank={tab === "popular" ? i + 1 : undefined} />
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col items-start gap-4 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[15px] text-[var(--muted)]">
          {tab === "popular"
            ? "Most popular first, going by the Rimshot Shopee store."
            : `Showing ${shown.length} of ${items.length} in this line.`}
        </p>
        <Link href={shopHref} className="btn btn-ghost">
          See all {wholeShop ? products.length : items.length} products <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  );
}

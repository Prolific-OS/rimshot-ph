"use client";

import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/data/catalog";
import { AddToCart } from "@/components/cart/AddToCart";
import { peso } from "@/lib/money";

const SWATCHES = [
  { title: "5A Wood Tip", label: "Natural", hex: "#d9b783" },
  { title: "5A Black", label: "Black", hex: "#141414" },
  { title: "5A White", label: "White", hex: "#eeeae2" },
  { title: "5A Red", label: "Red", hex: "#d2352b" },
  { title: "5A Blue", label: "Blue", hex: "#3d7fd6" },
  { title: "5A Green", label: "Green", hex: "#7fdcb0" },
  { title: "5A Purple Pink", label: "Pink", hex: "#e2479a" },
];

export function Colours({ product }: { product: Product }) {
  const [pick, setPick] = useState(SWATCHES[1]);
  const variant = product.variants.find((v) => v.title === pick.title) ?? product.variants[0];

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
      <div className="ph relative aspect-square overflow-hidden rounded-[var(--r)] lg:aspect-[5/4]">
        {SWATCHES.map((s) => {
          const v = product.variants.find((x) => x.title === s.title);
          return (
            <Image
              key={s.title}
              src={v?.image ?? product.media[0].url}
              alt={`Rimshot ${s.label.toLowerCase()} 5A drumsticks`}
              fill
              sizes="(min-width: 1024px) 55vw, 92vw"
              className={`object-cover transition-opacity duration-500 ${s.title === pick.title ? "opacity-100" : "opacity-0"}`}
            />
          );
        })}
      </div>
      <div>
        <p className="label">Colours</p>
        <h2 className="display h2 mt-4">The 5A in seven finishes</h2>
        <p className="lede mt-5">
          Same hickory, same 0.580″ by 16″ 5A, coated in colour. Pick one to see the pair.
        </p>
        <div role="radiogroup" aria-label="5A colour" className="mt-8 flex flex-wrap gap-3">
          {SWATCHES.map((s) => (
            <button
              key={s.title}
              type="button"
              role="radio"
              aria-checked={s.title === pick.title}
              aria-label={s.label}
              onClick={() => setPick(s)}
              className={`grid h-14 w-14 place-items-center rounded-full border transition-transform hover:-translate-y-0.5 active:scale-95 ${
                s.title === pick.title ? "border-[var(--ink)]" : "border-[var(--line-strong)]"
              }`}
            >
              <span className="h-9 w-9 rounded-full border border-black/30" style={{ background: s.hex }} />
            </button>
          ))}
        </div>
        <p className="display mt-6 text-[30px]">{pick.label}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5 border-t border-[var(--line)] pt-6">
          <span className="display text-[40px]">{peso(variant.price_cents)}</span>
          <AddToCart product={product} variant={variant}>
            Add {pick.label.toLowerCase()} 5A
          </AddToCart>
        </div>
      </div>
    </div>
  );
}

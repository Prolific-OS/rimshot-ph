"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Product } from "@/data/catalog";
import { StickProfile } from "@/components/StickProfile";
import { AddToCart } from "@/components/cart/AddToCart";
import { peso } from "@/lib/money";

const GROUPS: Array<{ id: Product["line"]; label: string }> = [
  { id: "hickory", label: "Kit sizes" },
  { id: "signature", label: "Signature" },
  { id: "marching", label: "Marching" },
];

const MIN_G = 45;
const MAX_G = 85;

export function StickFinder({ sticks }: { sticks: Product[] }) {
  const base = sticks.find((s) => s.name.startsWith("5A /"))!;
  const [slug, setSlug] = useState(base.slug);
  const pick = sticks.find((s) => s.slug === slug) ?? base;
  const spec = pick.spec!;
  const compare = pick.slug === base.slug ? null : base.spec!;

  const ordered = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        items: sticks.filter((s) => s.line === g.id).sort((a, b) => (a.spec!.weight ?? 0) - (b.spec!.weight ?? 0)),
      })),
    [sticks],
  );

  const short = pick.name.split(" /")[0];
  const weight = spec.weight ?? 0;
  const feel = (weight - MIN_G) / (MAX_G - MIN_G);

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-10">
        {ordered.map((g) => (
          <div key={g.id} role="group" aria-label={g.label} className="min-w-0">
            <p className="label mb-3">{g.label}</p>
            <div className="flex flex-wrap gap-2">
              {g.items.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  className="chip"
                  aria-pressed={s.slug === slug}
                  onClick={() => setSlug(s.slug)}
                >
                  {s.name.split(" /")[0]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-3 py-6 sm:px-6 lg:px-8 lg:py-10">
        <StickProfile spec={spec} compare={compare} engraving={`RIMSHOT  ${short.toUpperCase()}`} />
        <div className="mt-4 border-t border-[var(--line)] px-3 pt-4 sm:hidden">
          <p className="label mb-2 !text-[11px]">Taper and tip, close up</p>
          <StickProfile spec={spec} compare={compare} crop={[spec.length - 4.4, spec.length + 0.15]} showRuler={false} />
        </div>
        <p className="label mt-2 flex items-center gap-3 px-3 !text-[12px]">
          <span className="inline-block h-[3px] w-6 rounded bg-[var(--hickory)]" />
          {short}
          {compare && (
            <>
              <span className="ml-4 inline-block w-6 border-t border-dashed border-[var(--muted)]" />
              5A for comparison
            </>
          )}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          <Spec term="Diameter" value={`${spec.diameter.toFixed(3)}″`} />
          <Spec term="Length" value={`${spec.length}″`} />
          <Spec term="Weight" value={`${weight} g`} />
          <Spec term="Tip" value={spec.tip === "round" ? "Round" : spec.tip === "barrel" ? "Barrel" : "Oval"} />
          <div className="col-span-2 sm:col-span-4">
            <dt className="label mb-2">Feel</dt>
            <dd className="flex items-center gap-4">
              <span className="text-[14px] text-[var(--muted)]">Light</span>
              <span className="relative h-[3px] flex-1 rounded bg-[var(--surface-2)]">
                <span
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--hickory)] transition-[left] duration-500"
                  style={{ left: `${Math.min(100, Math.max(0, feel * 100))}%` }}
                />
              </span>
              <span className="text-[14px] text-[var(--muted)]">Heavy</span>
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-5 lg:border-l lg:border-[var(--line)] lg:pl-14">
          <p className="text-[19px] leading-snug text-[var(--ink-2)]">{pick.uses}</p>
          <div className="mt-auto flex flex-wrap items-center gap-4">
            <span className="display text-[40px]">{peso(pick.price_range.min_cents)}</span>
            <AddToCart product={pick} variant={pick.variants[0]}>
              Add {short} to cart
            </AddToCart>
            <Link href={`/shop/${pick.slug}`} className="ul label !text-[14px] !text-[var(--ink)]">
              See {short} details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Spec({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt className="label mb-1">{term}</dt>
      <dd className="display text-[38px] leading-none">{value}</dd>
    </div>
  );
}

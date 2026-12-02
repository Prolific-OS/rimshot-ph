"use client";

import { useMemo, useState } from "react";
import { lines, popular, type Line, type Product } from "@/data/catalog";
import { CollectionCard } from "@/components/home/CollectionCard";
import { SignatureTile, SizeGuideTile } from "./FeatureTiles";

type Sort = "popular" | "price-asc" | "price-desc" | "weight";
type Weight = "light" | "medium" | "heavy";
type Tip = "oval" | "barrel" | "round";
type Wood = "Hickory" | "Maple";

const SORTS: Array<{ id: Sort; label: string }> = [
  { id: "popular", label: "Most popular" },
  { id: "price-asc", label: "Price, low to high" },
  { id: "price-desc", label: "Price, high to low" },
  { id: "weight", label: "Weight, light to heavy" },
];

const WEIGHTS: Array<{ id: Weight; label: string; test: (g: number) => boolean }> = [
  { id: "light", label: "Light, up to 55 g", test: (g) => g <= 55 },
  { id: "medium", label: "Medium, 56–69 g", test: (g) => g > 55 && g < 70 },
  { id: "heavy", label: "Heavy, 70 g and up", test: (g) => g >= 70 },
];

const TIPS: Tip[] = ["oval", "barrel", "round"];
const WOODS: Wood[] = ["Hickory", "Maple"];

function popularRank(slug: string) {
  const i = popular.indexOf(slug);
  return i === -1 ? popular.length + 1 : i;
}

export function ShopBrowser({ products, initialLine }: { products: Product[]; initialLine?: Line }) {
  const [line, setLine] = useState<Line | undefined>(initialLine);
  const [sort, setSort] = useState<Sort>("popular");
  const [weights, setWeights] = useState<Weight[]>([]);
  const [tips, setTips] = useState<Tip[]>([]);
  const [woods, setWoods] = useState<Wood[]>([]);
  const [refineOpen, setRefineOpen] = useState(false);

  const sticksLine = line !== "gear" && line !== "merch";
  const refining = weights.length + tips.length + woods.length;

  function pickLine(next?: Line) {
    setLine(next);
    if (next === "gear" || next === "merch") {
      setWeights([]);
      setTips([]);
      setWoods([]);
    }
    const url = next ? `/shop?line=${next}` : "/shop";
    window.history.replaceState(null, "", url);
  }

  function clearRefine() {
    setWeights([]);
    setTips([]);
    setWoods([]);
  }

  const items = useMemo(() => {
    let list = line ? products.filter((p) => p.line === line) : products;
    if (weights.length)
      list = list.filter((p) => p.spec?.weight && weights.some((w) => WEIGHTS.find((x) => x.id === w)!.test(p.spec!.weight!)));
    if (tips.length) list = list.filter((p) => p.spec && tips.includes(p.spec.tip));
    if (woods.length) list = list.filter((p) => p.wood && woods.includes(p.wood));

    const sorted = [...list];
    if (sort === "popular") sorted.sort((a, b) => popularRank(a.slug) - popularRank(b.slug));
    if (sort === "price-asc") sorted.sort((a, b) => a.price_range.min_cents - b.price_range.min_cents);
    if (sort === "price-desc") sorted.sort((a, b) => b.price_range.max_cents - a.price_range.max_cents);
    if (sort === "weight") sorted.sort((a, b) => (a.spec?.weight ?? 999) - (b.spec?.weight ?? 999));
    return sorted;
  }, [products, line, sort, weights, tips, woods]);

  const showTiles = !line && !refining && sort === "popular";
  const ranked = showTiles;
  const gridKey = [line ?? "all", sort, ...weights, ...tips, ...woods].join("-");
  const heading = line ? lines.find((l) => l.id === line)!.label : "Drumsticks and gear";

  // the cards with the two feature tiles dealt in after the 2nd and 9th card
  const cells: Array<{ kind: "card"; p: Product; i: number } | { kind: "size" | "signature" }> = [];
  items.forEach((p, i) => {
    cells.push({ kind: "card", p, i });
    if (showTiles && i === 1) cells.push({ kind: "size" });
    if (showTiles && i === 8) cells.push({ kind: "signature" });
  });

  return (
    <>
      <div className="wrap">
        <p className="label">Shop</p>
        <h1 id="shop-title" className="display h2 mt-4">
          {heading}
        </h1>
      </div>

      {/* toolbar: stays under the header while the grid scrolls */}
      <div className="sticky top-[var(--header-h)] z-30 mt-10 border-y border-[var(--line)] bg-[rgb(11_11_11/0.9)] backdrop-blur-md">
        <div className="wrap flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <nav aria-label="Product lines" className="rail -mx-[var(--gutter)] min-w-0 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">
            <ul className="flex w-max gap-2">
              <li>
                <button type="button" className="chip" aria-pressed={!line} onClick={() => pickLine(undefined)}>
                  All
                </button>
              </li>
              {lines.map((l) => (
                <li key={l.id}>
                  <button type="button" className="chip" aria-pressed={line === l.id} onClick={() => pickLine(l.id)}>
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {sticksLine && (
              <button
                type="button"
                className="chip lg:!hidden"
                aria-expanded={refineOpen}
                aria-controls="refine"
                onClick={() => setRefineOpen((o) => !o)}
              >
                Refine{refining ? ` · ${refining}` : ""}
              </button>
            )}
            <label htmlFor="sort" className="sr-only">
              Sort
            </label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="select-sm flex-1 lg:w-[230px] lg:flex-none">
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sticksLine && (
          <div
            id="refine"
            className={`border-t border-[var(--line)] ${refineOpen ? "block" : "hidden"} lg:block`}
          >
            <div className="wrap flex flex-col gap-4 py-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-8">
              <Group label="Weight">
                {WEIGHTS.map((w) => (
                  <Toggle key={w.id} on={weights.includes(w.id)} onClick={() => setWeights(toggle(weights, w.id))}>
                    {w.label}
                  </Toggle>
                ))}
              </Group>
              <Group label="Tip">
                {TIPS.map((t) => (
                  <Toggle key={t} on={tips.includes(t)} onClick={() => setTips(toggle(tips, t))}>
                    <TipIcon tip={t} />
                    <span className="capitalize">{t}</span>
                  </Toggle>
                ))}
              </Group>
              <Group label="Wood">
                {WOODS.map((w) => (
                  <Toggle key={w} on={woods.includes(w)} onClick={() => setWoods(toggle(woods, w))}>
                    {w}
                  </Toggle>
                ))}
              </Group>
              {refining > 0 && (
                <button type="button" onClick={clearRefine} className="ul label min-h-11 self-start !text-[13px] !text-[var(--ink)] lg:ml-auto lg:self-center">
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="wrap mt-8">
        {items.length === 0 ? (
          <div className="rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-6 py-16 text-center">
            <p className="display text-[34px]">No sticks match those filters</p>
            <p className="mt-2 text-[var(--muted)]">Try another weight or tip, or clear the filters.</p>
            <button type="button" onClick={clearRefine} className="btn btn-primary mt-6">
              Clear filters
            </button>
          </div>
        ) : (
          <ul key={gridKey} className="grid grid-flow-dense grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {cells.map((c, n) =>
              c.kind === "card" ? (
                <li key={c.p.slug} className="deal" style={{ animationDelay: `${Math.min(n, 12) * 40}ms` }}>
                  <CollectionCard product={c.p} rank={ranked && c.i < popular.length ? c.i + 1 : undefined} />
                </li>
              ) : (
                <li key={c.kind} className="deal col-span-2" style={{ animationDelay: `${Math.min(n, 12) * 40}ms` }}>
                  {c.kind === "size" ? <SizeGuideTile /> : <SignatureTile onShop={() => pickLine("signature")} />}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </>
  );
}

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
      <span className="label !text-[12px]">{label}</span>
      <div className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">{children}</div>
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className="chip shrink-0 gap-2 !min-h-11 !px-3 !text-[14px]">
      {children}
    </button>
  );
}

function TipIcon({ tip }: { tip: Tip }) {
  const d =
    tip === "round"
      ? "M2 6h9 M11 6a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"
      : tip === "barrel"
        ? "M2 6h8 M10 3.2h7.5a1.5 1.5 0 0 1 1.5 1.5v2.6a1.5 1.5 0 0 1 -1.5 1.5H10z"
        : "M2 6h8 M10 6c0-2.6 2.6-3.4 5-3.4s5 1.4 5 3.4s-2.6 3.4-5 3.4s-5-.8-5-3.4z";
  return (
    <svg width="22" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState } from "react";
import type { ResolvedSection } from "@/lib/brands";
import { StickProfile } from "@/components/StickProfile";
import { AddToCart } from "@/components/cart/AddToCart";
import { peso } from "@/lib/money";
import { CollectionCard } from "./CollectionCard";

/**
 * The home page collection, in the client's categories (2026-12-05):
 * drum kit sticks light to heavy (+ the two kit tools), Psalm 100:1 special
 * print by size, then signature, marching and merch with no size comparison.
 * The sections come from data/brands.ts, the same list the Rimshot sizing page uses.
 */
type TabId = "kit" | "print" | "signature" | "marching" | "merch";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "kit", label: "Drum kit sticks" },
  { id: "print", label: "Special print" },
  { id: "signature", label: "Signature sticks" },
  { id: "marching", label: "Marching" },
  { id: "merch", label: "Merch" },
];

/** phones swipe a row; wider screens get a grid */
const ROW =
  "snap-rail -mx-[var(--gutter)] gap-3 px-[var(--gutter)] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0";

export function Collection({ sections, total }: { sections: ResolvedSection[]; total: number }) {
  const [tab, setTab] = useState<TabId>("kit");
  const section = (id: string) => {
    const s = sections.find((x) => x.id === id);
    if (!s) throw new Error(`collection is missing the ${id} section`);
    return s;
  };

  return (
    <div>
      <div role="tablist" aria-label="Collection" className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1">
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

      <div id="collection-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="mt-8">
        {tab === "kit" && <KitPanel kit={section("kit")} others={section("others")} />}
        {tab === "print" && <PrintPanel print={section("print")} />}
        {(tab === "signature" || tab === "marching" || tab === "merch") && <ListPanel section={section(tab)} />}
      </div>

      <div className="mt-10 flex flex-col items-start gap-4 border-t border-[var(--line)] pt-6 sm:flex-row sm:items-center sm:justify-between">
        {tab === "kit" || tab === "print" ? (
          <Link href="/lines/rimshot" className="ul text-[15px] text-[var(--ink-2)]">
            Compare every size drawn to scale
          </Link>
        ) : (
          <span />
        )}
        <Link href="/shop" className="btn btn-ghost">
          See all {total} products <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  );
}

/** drum kit sticks in the client's order, light to heavy, then the two kit tools */
function KitPanel({ kit, others }: { kit: ResolvedSection; others: ResolvedSection }) {
  const n = kit.steps.length;
  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
        <div className="min-w-0">
          <p className="label flex items-center gap-3 !text-[12px]">
            <span>Light</span>
            <span aria-hidden="true" className="relative h-px w-16 bg-gradient-to-r from-[var(--line-strong)] to-[var(--hickory)] sm:w-28">
              <span className="absolute -right-[3px] -top-[3px] h-[7px] w-[7px] rotate-45 border-r border-t border-[var(--hickory)]" />
            </span>
            <span className="!text-[var(--hickory)]">Heavy</span>
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-2)]">
            {kit.steps.map((s, i) => (
              <Fragment key={s.label}>
                {/* the spaces are the line-break points between sizes on a phone */}
                {i > 0 && (
                  <>
                    {" "}
                    <span aria-hidden="true" className="text-[var(--muted)]">
                      ›
                    </span>{" "}
                  </>
                )}
                <span className="whitespace-nowrap">{s.label}</span>
              </Fragment>
            ))}
          </p>
        </div>
        <p className="label shrink-0 !text-[11px] sm:hidden">Swipe for heavier sizes →</p>
      </div>

      <ul className={`${ROW} mt-6 lg:grid-cols-4`} aria-label="Drum kit sticks, light to heavy">
        {kit.steps.map((s, i) => (
          <li key={s.product.slug} className="deal w-[68%] sm:w-auto" style={{ animationDelay: `${i * 40}ms` }}>
            <CollectionCard product={s.product} badge={String(i + 1).padStart(2, "0")} scale={{ at: i + 1, of: n }} />
          </li>
        ))}
      </ul>

      <div className="mt-12 sm:mt-14">
        <div className="flex items-baseline justify-between gap-4 border-t border-[var(--line)] pt-6">
          <h3 className="display text-[28px] leading-none sm:text-[32px]">{others.title}</h3>
          {others.note && <p className="text-[15px] text-[var(--muted)]">{others.note}</p>}
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {others.products.map((p, i) => (
            <li key={p.slug} className="deal" style={{ animationDelay: `${(n + i) * 40}ms` }}>
              <CollectionCard product={p} kicker={others.kicker} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** Psalm 100:1: one stick in four sizes, drawn to scale from light to heavy */
function PrintPanel({ print }: { print: ResolvedSection }) {
  const steps = print.steps;
  const [at, setAt] = useState(Math.max(0, steps.findIndex((s) => s.label === "5A")));
  const step = steps[at];
  const mode = step.modes[0];
  const product = step.product;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8">
      <Link
        href={`/shop/${product.slug}`}
        aria-hidden="true"
        tabIndex={-1}
        className="ph relative block aspect-[4/3] overflow-hidden rounded-[var(--r)] lg:aspect-auto lg:min-h-[460px]"
      >
        <Image src={product.media[0].url} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
      </Link>

      <div className="card p-5 sm:p-7">
        <p className="label !text-[12px] !text-[var(--hickory)]">{print.title}</p>
        <h3 className="display mt-3 text-[44px] leading-none sm:text-[56px]">{print.itemLabel ?? product.name}</h3>
        <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-2)] sm:text-[16px]">{product.description}</p>

        <div className="mt-7 flex items-center justify-between gap-4">
          <p className="label !text-[11px]">Sizes, light to heavy</p>
          <p className="label !text-[11px]">Drawn to scale</p>
        </div>
        <div role="radiogroup" aria-label="Psalm 100:1 size" className="mt-3 grid gap-1.5">
          {steps.map((s, i) => {
            const spec = s.modes[0].spec;
            const on = i === at;
            return (
              <button
                key={s.label}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setAt(i)}
                className={`grid grid-cols-[48px_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-[var(--r-sm)] border px-3 py-2 text-left transition-colors sm:grid-cols-[52px_minmax(0,1fr)_150px] ${
                  on ? "border-[var(--hickory)] bg-[rgb(220_189_143/0.08)]" : "border-[var(--line)] [@media(hover:hover)]:hover:border-[var(--line-strong)]"
                }`}
              >
                <span className={`display text-[22px] leading-none ${on ? "text-[var(--ink)]" : "text-[var(--ink-2)]"}`}>{s.label}</span>
                {spec ? <StickProfile spec={spec} showRuler={false} className={on ? "" : "opacity-60"} /> : <span />}
                {spec && (
                  <span className="num col-start-2 text-[12.5px] text-[var(--muted)] sm:col-start-auto sm:text-right">
                    {spec.diameter.toFixed(3)}″ × {spec.length}″{spec.weight ? ` · ${spec.weight} g` : ""}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4 border-t border-[var(--line)] pt-5">
          <span className="display text-[38px] leading-none">{peso(mode.variant.price_cents)}</span>
          <AddToCart product={product} variant={mode.variant} className="btn btn-primary">
            Add Psalm {step.label}
          </AddToCart>
          <Link href={`/shop/${product.slug}`} className="ul label !text-[12px] !text-[var(--ink)]">
            See details
          </Link>
        </div>
      </div>
    </div>
  );
}

/** three items, no size comparison */
function ListPanel({ section }: { section: ResolvedSection }) {
  return (
    <ul className={`${ROW} lg:grid-cols-3`} aria-label={section.title}>
      {section.products.map((p, i) => (
        <li key={p.slug} className="deal w-[68%] sm:w-auto" style={{ animationDelay: `${i * 45}ms` }}>
          <CollectionCard product={p} kicker={section.kicker} />
        </li>
      ))}
    </ul>
  );
}

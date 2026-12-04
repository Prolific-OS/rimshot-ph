"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { Product } from "@/data/catalog";
import { AddToCart } from "@/components/cart/AddToCart";
import { StickProfile } from "@/components/StickProfile";
import { FREE_SHIPPING_CENTS, peso } from "@/lib/money";
import { MAX_QTY } from "@/lib/cart";
import { marketplaces, storeCount } from "@/data/site";

/** Store copy, one block per line. A line that starts with • is a bullet. */
export function descriptionBlocks(text: string): Array<{ type: "p"; text: string } | { type: "ul"; items: string[] }> {
  const blocks: Array<{ type: "p"; text: string } | { type: "ul"; items: string[] }> = [];
  let bullets: string[] = [];
  const flush = () => {
    if (bullets.length) {
      blocks.push({ type: "ul", items: bullets });
      bullets = [];
    }
  };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith("•")) {
      bullets.push(line.replace(/^•\s*/, ""));
      continue;
    }
    flush();
    blocks.push({ type: "p", text: line });
  }
  flush();
  return blocks;
}

function StoreDescription({ text }: { text: string }) {
  return (
    <div className="mt-8 max-w-[38em] space-y-3 text-[17px] leading-relaxed text-[var(--ink-2)]">
      {descriptionBlocks(text).map((block, i) =>
        block.type === "p" ? (
          <p key={i}>{block.text}</p>
        ) : (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {block.items.map((item, n) => (
              <li key={n}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

export function ProductBuy({ product: p }: { product: Product }) {
  const [vid, setVid] = useState(p.variants[0].id);
  const [qty, setQty] = useState(1);
  const variant = p.variants.find((v) => v.id === vid) ?? p.variants[0];

  // the gallery: the picked variant's photo first, then the product's other photos
  const gallery = useMemo(() => {
    const first = variant.image ? [{ url: variant.image, alt: `${p.name} ${variant.title}` }] : [];
    const rest = p.media.filter((m) => m.url !== variant.image);
    return [...first, ...rest];
  }, [p, variant]);
  const [shown, setShown] = useState(0);
  const main = gallery[Math.min(shown, gallery.length - 1)];

  const spec = p.spec ? { ...p.spec, ...(variant.spec ?? {}) } : null;
  const optionName = p.options[0]?.name ?? "Option";
  const short = p.artist ?? p.name.split(/[\s/]/)[0];

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
      <div>
        <div className="ph contain relative aspect-square overflow-hidden rounded-[var(--r)]">
          <Image key={main.url} src={main.url} alt={main.alt} fill priority sizes="(min-width: 1024px) 52vw, 92vw" />
        </div>
        {gallery.length > 1 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {gallery.map((m, i) => (
              <li key={m.url}>
                <button
                  type="button"
                  onClick={() => setShown(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={i === shown}
                  className={`ph relative block h-20 w-20 overflow-hidden rounded-[var(--r-sm)] border transition-colors ${
                    i === shown ? "border-[var(--ink)]" : "border-transparent hover:border-[var(--line-strong)]"
                  }`}
                >
                  <Image src={m.url} alt="" fill sizes="80px" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="lg:pt-2">
        {p.artist && <p className="label !text-[var(--hickory)]">Signature stick</p>}
        <h1 id="product-title" className="display mt-2 text-[clamp(34px,4vw,60px)] leading-[0.95]">
          {p.title}
        </h1>
        <p className="display mt-6 text-[44px]">{peso(variant.price_cents)}</p>
        <p className="text-[15px] text-[var(--muted)]">
          Free shipping when your order passes {peso(FREE_SHIPPING_CENTS)}.
        </p>

        {p.variants.length > 1 && (
          <fieldset className="mt-8">
            <legend className="label mb-3">
              {optionName}: <span className="text-[var(--ink)]">{variant.title}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {p.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  className="chip"
                  aria-pressed={v.id === vid}
                  disabled={!v.in_stock}
                  onClick={() => {
                    setVid(v.id);
                    setShown(0);
                  }}
                >
                  {v.title}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-[var(--r-sm)] border border-[var(--line-strong)]">
            <button className="h-[50px] w-12 text-lg" aria-label="One fewer" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span className="num w-8 text-center" aria-live="polite" aria-label={`Quantity ${qty}`}>
              {qty}
            </span>
            <button className="h-[50px] w-12 text-lg" aria-label="One more" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>
              +
            </button>
          </div>
          <AddToCart product={p} variant={variant} qty={qty} className="btn btn-primary flex-1 sm:flex-none">
            Add to cart · {peso(variant.price_cents * qty)}
          </AddToCart>
        </div>

        <StoreDescription text={p.description} />

        {spec && (
          <div className="mt-10 border-t border-[var(--line)] pt-8">
            <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <div>
                <dt className="label mb-1">Diameter</dt>
                <dd className="display text-[32px] leading-none">{spec.diameter.toFixed(3)}″</dd>
              </div>
              <div>
                <dt className="label mb-1">Length</dt>
                <dd className="display text-[32px] leading-none">{spec.length}″</dd>
              </div>
              <div>
                <dt className="label mb-1">Weight</dt>
                <dd className="display text-[32px] leading-none">{spec.weight ? `${spec.weight} g` : "—"}</dd>
              </div>
              <div>
                <dt className="label mb-1">Tip</dt>
                <dd className="display text-[32px] capitalize leading-none">{spec.tip}</dd>
              </div>
            </dl>
            <div className="mt-6 rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-2 py-4">
              <StickProfile spec={spec} engraving={`RIMSHOT  ${short.toUpperCase()}`} />
            </div>
            <p className="mt-3 text-[15px] text-[var(--muted)]">
              {p.wood} · {spec.taper === "short" ? "Short taper" : "Standard taper"} · drawn to scale
            </p>
          </div>
        )}

        {p.shopee && (
          <p className="mt-8 text-[15px] text-[var(--muted)]">
            Also sold on{" "}
            {marketplaces.map((m, i) => (
              <span key={m.name}>
                {i > 0 ? (i === marketplaces.length - 1 ? " and " : ", ") : null}
                <a href={m.href} target="_blank" rel="noreferrer" className="ul text-[var(--ink)]">
                  {m.name}
                </a>
              </span>
            ))}
            , and in {storeCount} music stores.
          </p>
        )}
      </div>
    </div>
  );
}

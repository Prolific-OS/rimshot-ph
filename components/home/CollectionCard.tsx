"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import type { Product } from "@/data/catalog";
import { useCart } from "@/components/cart/CartProvider";
import { toLine } from "@/components/cart/AddToCart";
import { peso } from "@/lib/money";

const LINE_LABEL: Record<Product["line"], string> = {
  hickory: "High grade hickory",
  signature: "Signature",
  marching: "Marching",
  budget: "Budget line",
  gear: "Gear",
  merch: "Merch",
};

/**
 * A shoppable card: the picked size or model swaps the photo when that
 * variant has its own, and the pair goes straight into the cart.
 */
export function CollectionCard({
  product: p,
  rank,
  badge,
  kicker,
  scale,
}: {
  product: Product;
  rank?: number;
  /** corner tag on the photo, e.g. a size's place on the scale */
  badge?: string;
  kicker?: string;
  /** this size's place on a light-to-heavy list */
  scale?: { at: number; of: number };
}) {
  const { add } = useCart();
  const selectId = useId();
  const [vid, setVid] = useState(p.variants[0].id);
  const [added, setAdded] = useState(false);
  const variant = p.variants.find((v) => v.id === vid) ?? p.variants[0];

  const photo = variant.image ?? p.media[0].url;
  const second = p.media.find((m) => m.url !== photo);
  const spec = p.spec ? { ...p.spec, ...(variant.spec ?? {}) } : null;
  const href = `/shop/${p.slug}`;

  function addToCart() {
    add(toLine(p, variant));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="card is-link group h-full">
      <Link href={href} className="ph relative block aspect-square" tabIndex={-1} aria-hidden="true">
        <Image
          src={photo}
          alt=""
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 46vw"
          className="transition-[opacity,transform] duration-500"
        />
        {second && (
          <Image
            src={second.url}
            alt=""
            fill
            sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 45vw"
            className="opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover:opacity-100"
          />
        )}
        {(rank !== undefined || badge) && (
          <span className="num absolute left-3 top-3 rounded-[var(--r-sm)] bg-black/70 px-2 py-1 text-[13px] tracking-[0.1em] backdrop-blur">
            {badge ?? `#${rank}`}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="label !text-[11px] !text-[var(--hickory)] sm:!text-[12px]">{kicker ?? LINE_LABEL[p.line]}</p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h3 className="display text-[22px] leading-none sm:text-[26px]">
            <Link href={href} className="ul">
              {p.name}
            </Link>
          </h3>
          <p className="num shrink-0 text-[17px] sm:text-[19px]">{peso(variant.price_cents)}</p>
        </div>
        <p className="mt-2 text-[14px] leading-snug text-[var(--muted)] sm:text-[15px]">
          {spec
            ? `${spec.diameter.toFixed(3)}″ × ${spec.length}″${spec.weight ? ` · ${spec.weight} g` : ""} · ${p.wood}`
            : p.wood
              ? `${p.wood} · ${p.options[0].values.length} ${p.options[0].name.toLowerCase()}s`
              : p.description.split(/[.!]/)[0]}
        </p>
        {scale && <WeightMeter at={scale.at} of={scale.of} />}

        <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
          {p.variants.length > 1 && (
            <>
              <label htmlFor={selectId} className="sr-only">
                {p.options[0].name} for {p.name}
              </label>
              <select
                id={selectId}
                value={vid}
                onChange={(e) => setVid(e.target.value)}
                className="select-sm min-w-0 flex-1"
              >
                {p.variants.map((v) => (
                  <option key={v.id} value={v.id} disabled={!v.in_stock}>
                    {v.title}
                  </option>
                ))}
              </select>
            </>
          )}
          <button
            type="button"
            onClick={addToCart}
            disabled={!variant.in_stock}
            aria-label={`Add ${p.name}, ${variant.title}, to cart`}
            className={`btn btn-primary !min-h-11 !px-4 !text-[16px] ${p.variants.length > 1 ? "" : "flex-1"}`}
          >
            {added ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}

/** rising bars, filled up to this size: reads as light → heavy at a glance */
function WeightMeter({ at, of }: { at: number; of: number }) {
  const word = at === 1 ? "Lightest" : at === of ? "Heaviest" : `${at} of ${of}`;
  return (
    <div className="mt-3 flex items-end gap-2" role="img" aria-label={`Size ${at} of ${of}, light to heavy`}>
      <span className="flex items-end gap-[3px]" aria-hidden="true">
        {Array.from({ length: of }, (_, k) => (
          <span
            key={k}
            className={`w-[5px] rounded-[1px] ${k < at ? "bg-[var(--hickory)]" : "bg-[var(--line-strong)]"}`}
            style={{ height: `${5 + k * 1.6}px` }}
          />
        ))}
      </span>
      <span className="label !text-[10.5px] leading-none" aria-hidden="true">
        {word}
      </span>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Artist } from "@/data/site";

/** One horizontal row of endorser portraits. Another person lengthens the row. */
export function ArtistRail({ artists }: { artists: Artist[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [stops, setStops] = useState(artists.length);

  const metrics = useCallback(() => {
    const el = rail.current;
    const card = el?.querySelector("li");
    if (!el || !card) return { step: 1, max: 0 };
    const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0;
    const step = card.offsetWidth + gap;
    const max = step > 0 ? Math.max(0, Math.round((el.scrollWidth - el.clientWidth) / step)) : 0;
    return { step, max };
  }, []);

  const sync = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const { step, max } = metrics();
    setStops(max + 1);
    setIndex(Math.min(max, Math.max(0, Math.round(el.scrollLeft / step))));
  }, [metrics]);

  useEffect(() => {
    sync();
    const el = rail.current;
    if (!el) return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sync, artists.length]);

  const go = (to: number) => {
    const el = rail.current;
    if (!el) return;
    const { step, max } = metrics();
    const next = Math.min(max, Math.max(0, to));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * step, behavior: reduce ? "auto" : "smooth" });
  };

  const onKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? index + 1 : index - 1);
  };

  return (
    <div className="mt-8 sm:mt-12">
      {/* phones swipe the row, so the arrows are for wider screens */}
      <div className="mb-4 hidden items-center justify-end gap-2 sm:flex">
        <button
          type="button"
          aria-label="Previous artists"
          disabled={index <= 0}
          onClick={() => go(index - 1)}
          className="grid h-11 w-11 place-items-center rounded-[var(--r-sm)] border border-[var(--line-strong)] text-[20px] disabled:opacity-40"
        >
          ←
        </button>
        <button
          type="button"
          aria-label="Next artists"
          disabled={index >= stops - 1}
          onClick={() => go(index + 1)}
          className="grid h-11 w-11 place-items-center rounded-[var(--r-sm)] border border-[var(--line-strong)] text-[20px] disabled:opacity-40"
        >
          →
        </button>
      </div>

      <ul
        ref={rail}
        tabIndex={0}
        aria-label="Artists"
        onScroll={sync}
        onKeyDown={onKey}
        className="snap-rail -mx-[var(--gutter)] gap-4 px-[var(--gutter)]"
      >
        {artists.map((a) => {
          const inner = (
            <>
              <div className="ph aspect-[4/5]">
                <Image
                  src={`/media/img/${a.photo}.webp`}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 270px, 72vw"
                  style={{ objectPosition: a.focus ?? "center 32%" }}
                />
              </div>
              <div className="p-4">
                <p className="display text-[22px] leading-none">{a.name}</p>
                {a.band ? <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-[var(--muted)]">{a.band}</p> : null}
                {a.product ? <span className="sr-only">See the stick</span> : null}
              </div>
            </>
          );
          return (
            <li key={a.photo} className="w-[72%] sm:w-[270px] lg:w-[300px]">
              {a.product ? (
                <Link href={`/shop/${a.product}`} className="card h-full">
                  {inner}
                </Link>
              ) : (
                <div className="card h-full">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>

      {stops > 1 ? (
        <div className="mt-4 flex flex-wrap justify-center gap-1.5" aria-hidden="true">
          {Array.from({ length: stops }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-6 bg-[var(--hickory)]" : "w-1.5 bg-[var(--line-strong)]"}`}
            />
          ))}
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        Artist {index + 1} of {stops}
      </p>
    </div>
  );
}

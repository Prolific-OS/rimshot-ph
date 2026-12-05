"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { contact, marketplaces } from "@/data/site";
import { directionsUrl, flagship, partners } from "@/lib/stores";

/** the Rimshot mark, drawn so it reads on any tile */
function Crosshair({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="3" />
      <path d="M32 4v18M32 42v18M4 32h18M42 32h18" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="3.5" fill="currentColor" />
    </svg>
  );
}

/**
 * Where to buy: the Diliman flagship first (directions and a call), the online
 * shops beside it, then every partner music store as a card that opens directions,
 * filtered by region.
 */
export function WhereToBuy() {
  const home = flagship();
  const list = useMemo(() => partners(), []);
  const regions = useMemo(() => [...new Set(list.map((s) => s.region))], [list]);
  const [region, setRegion] = useState("All");
  const [open, setOpen] = useState(false);

  const shown = region === "All" ? list : list.filter((s) => s.region === region);
  // phones: the full list is long, so it starts folded
  const FOLD = 5;
  const folded = region === "All" && !open && shown.length > FOLD;

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        {/* flagship */}
        <article
          aria-labelledby="flagship-title"
          className="relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden rounded-[var(--r)] border border-[var(--line)] p-5 sm:min-h-[480px] sm:p-8"
        >
          <Image
            src="/media/img/drumfest-sticks.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="-z-20 object-cover object-[50%_45%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0b0b0b_12%,rgb(11_11_11/0.82)_42%,rgb(11_11_11/0.25)_100%)] lg:bg-[linear-gradient(90deg,#0b0b0b_8%,rgb(11_11_11/0.78)_48%,rgb(11_11_11/0.15)_100%)]"
          />
          <div className="max-w-[440px]">
            <p className="label flex items-center gap-2 !text-[12px] !text-[var(--hickory)]">
              <Crosshair className="h-4 w-4" />
              Flagship store · {home.region}
            </p>
            <h3 id="flagship-title" className="display mt-4 text-[clamp(36px,3.6vw,56px)] leading-[0.95]">
              Rimshot Flagship Store
            </h3>
            <address className="mt-4 text-[16px] not-italic leading-relaxed text-[var(--ink-2)] sm:text-[17px]">{home.area}</address>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a href={directionsUrl(home)} target="_blank" rel="noreferrer" className="btn btn-primary">
                Get directions <span className="arrow">↗</span>
              </a>
              <a href={contact.phoneHref} className="btn btn-ghost">
                Call {contact.phone}
              </a>
            </div>
          </div>
        </article>

        {/* online */}
        <section aria-labelledby="online-title" className="card flex flex-col p-5 sm:p-7">
          <p className="label !text-[12px]">Online</p>
          <h3 id="online-title" className="display mt-3 text-[32px] leading-none sm:text-[38px]">
            Shop online
          </h3>
          <ul className="mt-5 flex flex-1 flex-col">
            <li>
              <Link href="/shop" className="group flex min-h-[72px] items-center gap-4 border-t border-[var(--line)] py-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--r-sm)] bg-[var(--bg)] text-[var(--ink)] ring-1 ring-[var(--line-strong)]">
                  <Crosshair className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="display block text-[22px] leading-none">rimshot.ph</span>
                  <span className="mt-1 block text-[14px] text-[var(--muted)]">Store prices · free shipping over ₱1,500</span>
                </span>
                <span aria-hidden="true" className="text-[18px] text-[var(--hickory)] transition-transform [@media(hover:hover)]:group-hover:translate-x-0.5">
                  →
                </span>
              </Link>
            </li>
            {marketplaces.map((m) => (
              <li key={m.name}>
                <a
                  href={m.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex min-h-[72px] items-center gap-4 border-t border-[var(--line)] py-3"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[var(--r-sm)] bg-[var(--ink)]">
                    <Image src={m.icon} alt="" width={22} height={22} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="display block text-[22px] leading-none">{m.name}</span>
                    <span className="mt-1 block truncate text-[14px] text-[var(--muted)]">{m.fact ?? m.handle}</span>
                  </span>
                  <span aria-hidden="true" className="text-[18px] text-[var(--hickory)]">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* partner music stores */}
      <div className="mt-14 sm:mt-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="label !text-[12px]">Partner music stores</p>
            <h3 className="display mt-3 text-[clamp(30px,2.8vw,44px)] leading-none">
              {list.length} stores in {regions.length} regions
            </h3>
          </div>
          <div role="tablist" aria-label="Region" className="rail -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-1 lg:mx-0 lg:px-0">
            {["All", ...regions].map((r) => {
              const n = r === "All" ? list.length : list.filter((s) => s.region === r).length;
              return (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={region === r}
                  onClick={() => setRegion(r)}
                  className="chip shrink-0 gap-2"
                >
                  {r}
                  <span className="num text-[12px] opacity-60">{n}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ul key={region} className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {shown.map((s, i) => (
            <li
              key={s.name + s.area}
              className={`deal ${folded && i >= FOLD ? "max-sm:hidden" : ""}`}
              style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
            >
              <a
                href={directionsUrl(s)}
                target="_blank"
                rel="noreferrer"
                className="card is-link group flex h-full flex-row items-center gap-3.5 px-4 py-3.5 sm:items-start sm:gap-4 sm:p-5"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[rgb(220_189_143/0.1)] text-[var(--hickory)] ring-1 ring-[rgb(220_189_143/0.35)] sm:mt-0.5 sm:h-9 sm:w-9">
                  <Crosshair className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="label block !text-[11px]">{s.region}</span>
                  <span className="mt-0.5 block text-[16px] font-medium leading-snug sm:mt-1 sm:text-[17px]">{s.name}</span>
                  <span className="mt-0.5 block text-[14px] leading-snug text-[var(--muted)]">{s.area}</span>
                  <span className="label mt-3 hidden items-center gap-1.5 !text-[11px] !text-[var(--ink-2)] sm:inline-flex">
                    Directions <span aria-hidden="true" className="text-[var(--hickory)]">↗</span>
                  </span>
                </span>
                {/* phones: the arrow is the directions cue */}
                <span aria-hidden="true" className="text-[18px] text-[var(--hickory)] sm:hidden">
                  ↗
                </span>
                <span className="sr-only">Directions</span>
              </a>
            </li>
          ))}
        </ul>

        {folded && (
          <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost mt-4 w-full sm:hidden">
            Show all {shown.length} stores
          </button>
        )}
      </div>
    </div>
  );
}

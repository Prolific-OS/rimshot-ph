"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { playRimshot } from "@/lib/rimshot-sound";

interface Ring {
  id: number;
  x: number;
  y: number;
}

export function Hero({ storeCount, sizeCount }: { storeCount: number; sizeCount: number }) {
  const area = useRef<HTMLDivElement>(null);
  const reticle = useRef<HTMLDivElement>(null);
  const [rings, setRings] = useState<Ring[]>([]);
  const [sound, setSound] = useState(true);
  const id = useRef(0);

  const move = useCallback((e: React.PointerEvent) => {
    const el = area.current;
    const r = reticle.current;
    if (!el || !r || e.pointerType !== "mouse") return;
    const b = el.getBoundingClientRect();
    r.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px) translate(-50%, -50%)`;
    r.style.opacity = "1";
  }, []);

  const hit = useCallback(
    (e: React.PointerEvent) => {
      const el = area.current;
      if (!el) return;
      if ((e.target as HTMLElement).closest("a,button")) return;
      const b = el.getBoundingClientRect();
      const ring = { id: ++id.current, x: e.clientX - b.left, y: e.clientY - b.top };
      setRings((rs) => [...rs.slice(-4), ring]);
      if (sound) playRimshot();
      window.setTimeout(() => setRings((rs) => rs.filter((x) => x.id !== ring.id)), 800);
    },
    [sound],
  );

  return (
    <section
      data-enter
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div
        ref={area}
        onPointerMove={move}
        onPointerLeave={() => reticle.current && (reticle.current.style.opacity = "0")}
        onPointerDown={hit}
        className="absolute inset-0 -z-10 md:cursor-none"
      >
        <div className="e-photo absolute inset-0 md:left-[28%]">
          <Image
            src="/media/img/hero-5ax-5bx.webp"
            alt="A pair of Rimshot 5AX hickory drumsticks on black slate"
            fill
            priority
            sizes="(min-width: 768px) 72vw, 100vw"
            className="object-cover object-[60%_50%]"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0b0b0b_0%,#0b0b0b_26%,rgb(11_11_11/0.55)_48%,rgb(11_11_11/0)_70%)] max-md:bg-[linear-gradient(180deg,rgb(11_11_11/0.35)_0%,rgb(11_11_11/0.2)_30%,#0b0b0b_74%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0b0b] to-transparent" />
        <div
          ref={reticle}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 hidden opacity-0 transition-opacity duration-200 md:block"
        >
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke="#f3f1ec" strokeWidth="1.3">
            <circle cx="32" cy="32" r="18" />
            <circle cx="32" cy="32" r="2.5" fill="#f3f1ec" />
            <path d="M32 2v16M32 46v16M2 32h16M46 32h16" />
          </svg>
        </div>
        {rings.map((r) => (
          <span key={r.id} aria-hidden="true">
            <span className="hit-ring" style={{ left: r.x, top: r.y }} />
            <span className="hit-ring inner" style={{ left: r.x, top: r.y }} />
          </span>
        ))}
      </div>

      <div className="wrap pointer-events-none flex flex-1 flex-col justify-end pb-14 pt-[calc(var(--header-h)+48px)] md:justify-center md:pb-24 [&_a]:pointer-events-auto">
        <div className="max-w-[780px]">
          <p className="label e1 !text-[var(--hickory)]">The Philippines&apos; No.1 drumstick brand</p>
          <h1 id="hero-title" className="display e2 mt-5 text-[clamp(50px,7.4vw,112px)]">
            Hickory drumsticks made in the Philippines
          </h1>
          <p className="lede e3 mt-6 !max-w-[36em]">
            Turned, laser engraved and lacquered in our own shop. {sizeCount} sizes from 7A to Battalion, including
            signature sticks for Chi Evora, Genson Viloria and Mar Dizon.
          </p>
          <div className="e4 mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/shop" className="btn btn-primary">
              Shop drumsticks <span className="arrow">→</span>
            </Link>
            <Link href="/#sizes" className="btn btn-ghost">
              Compare stick sizes
            </Link>
          </div>
          <ul className="e4 mt-9 flex max-w-[640px] flex-wrap gap-x-8 gap-y-3 border-t border-[var(--line)] pt-5">
            <li>
              <span className="display text-[30px]">₱650</span>
              <span className="label ml-2">a pair</span>
            </li>
            <li>
              <span className="display text-[30px]">₱1,500</span>
              <span className="label ml-2">free shipping over</span>
            </li>
            <li>
              <span className="display text-[30px]">{storeCount}</span>
              <span className="label ml-2">music stores</span>
            </li>
          </ul>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setSound((s) => !s)}
        aria-pressed={sound}
        className="chip absolute bottom-6 right-[var(--gutter)] hidden gap-2 !text-[13px] md:inline-flex"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
        </svg>
        Rimshot sound {sound ? "on" : "off"}
      </button>
    </section>
  );
}

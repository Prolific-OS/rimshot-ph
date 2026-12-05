"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { RimshotScene } from "./RimshotScene";
import { CHAPTER_COUNT, stage } from "@/lib/timeline";
import { getProduct } from "@/lib/commerce";
import { peso } from "@/lib/money";
import { AddToCart } from "@/components/cart/AddToCart";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const CHAPTERS = [
  {
    n: "",
    label: "Rimshot in 3D",
    title: "The Rimshot 5A, built in 3D",
    body: "Scroll to send a pair of hickory 5As back to a square blank, then watch one get turned, pad printed, lacquered and played. Every curve follows the real 0.580″ by 16″ spec.",
    still: "/media/img/hero-5ax-5bx.webp",
  },
  {
    n: "01",
    label: "Blank",
    title: "A square hickory blank",
    body: "Every stick starts as a square blank cut from hickory lumber, a little thicker than the stick it will become.",
    still: "/media/video/blanks.jpg",
  },
  {
    n: "02",
    label: "Lathe",
    title: "Turned to the 5A profile",
    body: "The lathe cuts the shaft down to 0.580″, then shapes the taper, the neck and the oval tip.",
    still: "/media/video/lathe.jpg",
  },
  {
    n: "03",
    label: "Pad print",
    title: "Logo printed by pad",
    body: "A silicone pad picks up the Rimshot mark and stamps it on the shaft, with the size.",
    still: "/media/video/laser.jpg",
  },
  {
    n: "04",
    label: "Finish",
    title: "Lacquered, or left natural",
    body: "A clear coat seals the grain. The 5A also comes in a natural finish with no lacquer, and in six colours.",
    still: "/media/img/5a-cover.webp",
  },
  {
    n: "05",
    label: "Rimshot",
    title: "Head and rim in one hit",
    body: "A rimshot is the tip striking the head while the shaft cracks the rim. Click or tap the drum to play one.",
    still: "/media/img/snare-sticks.webp",
  },
  {
    n: "06",
    label: "The mark",
    title: "Seen from above, a snare makes our mark",
    body: "Hoop, head and a crosshair on the spot where the stick lands. Look down on a snare and you'll see it too.",
    still: "/media/img/drumfest-kit.webp",
  },
];

/**
 * `still` renders one frame of the timeline with no text (used to make teaser images).
 * `embedded` is for a section of another page (the home page): three.js only loads
 * once the section is a screen or so away, and the first title is an h2, not the h1.
 */
export function Experience({ still, embedded = false, id }: { still?: number; embedded?: boolean; id?: string } = {}) {
  const wrap = useRef<HTMLElement>(null);
  const [near, setNear] = useState(!embedded);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<RimshotScene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [p, setP] = useState(0);
  const [sound, setSound] = useState(true);
  const [hits, setHits] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const [stamp, setStamp] = useState(0);
  const reticle = useRef<HTMLDivElement>(null);

  // embedded: start loading when the section is within about a screen and a half
  useEffect(() => {
    if (near) return;
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // build the scene once fonts are in (the mark is drawn with them)
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    (async () => {
      try {
        const step = <T,>(p: Promise<T>) => p.then((v) => (setLoaded((n) => n + 1), v));
        const [, mod, wood, backdrop] = await Promise.all([
          step(document.fonts.ready),
          step(import("./RimshotScene")),
          step(loadImage("/media/3d/hickory.jpg").catch(() => undefined)),
          step(loadImage("/media/3d/studio.jpg").catch(() => undefined)),
        ]);
        if (cancelled || !canvas.current) return;
        scene.current = new mod.RimshotScene(canvas.current, {
          reducedMotion: reduced,
          wood,
          backdrop,
          onReady: () => setReady(true),
          onImpact: () => setStamp((n) => n + 1),
        });
        if (still !== undefined) scene.current.jumpTo(still);
      } catch (e) {
        console.error(e);
        setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [near]);

  // scroll → timeline
  useEffect(() => {
    if (still !== undefined) return;
    const on = () => {
      const el = wrap.current;
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const next = Math.min(CHAPTER_COUNT - 1, Math.max(0, -top / window.innerHeight));
      scene.current?.setTarget(next);
      setP(next);
      setActive(Math.min(CHAPTER_COUNT - 1, Math.round(next)));
      // stop drawing once the section has scrolled away
      const b = el.getBoundingClientRect();
      scene.current?.setRunning(b.bottom > 0 && b.top < window.innerHeight);
    };
    const resize = () => {
      scene.current?.resize();
      on();
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", resize);
    };
  }, [ready, still]);

  const onPointer = useCallback((e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    if (reticle.current) {
      reticle.current.style.transform = `translate(${e.clientX - b.left}px, ${e.clientY - b.top}px)`;
      reticle.current.style.opacity = "1";
    }
    scene.current?.setPointer(((e.clientX - b.left) / b.width) * 2 - 1, ((e.clientY - b.top) / b.height) * -2 + 1);
  }, []);

  const goTo = (i: number) => {
    const el = wrap.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY + i * window.innerHeight;
    window.scrollTo({ top, behavior: "smooth" });
  };

  // the drum can be played while the sticks are on stage
  const drumLive = p >= 4.6 && p < 5.45;

  if (still !== undefined) {
    return (
      <div className="fixed inset-0 z-[60] bg-[#0b0b0b]">
        <canvas ref={canvas} className="h-full w-full" />
      </div>
    );
  }

  return (
    <section
      ref={wrap}
      id={id}
      aria-labelledby="ch-0"
      className={`relative ${embedded ? "border-t border-[var(--line)] bg-[#0b0b0b]" : ""}`}
      style={{ height: `${CHAPTER_COUNT * 100}svh` }}
    >
      {/* the pinned stage */}
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <canvas
          ref={canvas}
          onPointerMove={onPointer}
          onPointerLeave={() => reticle.current && (reticle.current.style.opacity = "0")}
          onClick={() => {
            if (drumLive && scene.current?.strike(sound)) {
              setHits((n) => n + 1);
              navigator.vibrate?.(18);
            }
          }}
          className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} lg:cursor-none`}
          aria-label="3D scene of a Rimshot 5A drumstick being made and played on a snare drum"
          role="img"
        />

        {/* cinematic grade: vignette and fine grain over the render */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,transparent_45%,rgb(0_0_0/0.55)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* live spec readout, follows the scroll */}
        {ready && <SpecReadout p={p} hits={hits} show={p > 0.5 && p < 5.45} />}
        {ready && <SpecStrip p={p} hits={hits} show={p > 0.5 && p < 5.45} />}

        {failed && (
          <div className="absolute inset-0">
            {CHAPTERS.map((c, i) => (
              <Image
                key={c.still}
                src={c.still}
                alt=""
                fill
                sizes="100vw"
                className={`object-cover transition-opacity duration-700 ${i === active ? "opacity-60" : "opacity-0"}`}
              />
            ))}
          </div>
        )}

        {/* crosshair cursor; says Play once the drum is on stage */}
        <div
          ref={reticle}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[5] hidden opacity-0 transition-opacity duration-200 lg:block"
        >
          <div className="-translate-x-1/2 -translate-y-1/2">
            <svg width="58" height="58" viewBox="0 0 64 64" fill="none" stroke="#f3f1ec" strokeWidth="1.2">
              <circle cx="32" cy="32" r="17" />
              <circle cx="32" cy="32" r="2.2" fill="#dcbd8f" stroke="none" />
              <path d="M32 3v15M32 46v15M3 32h15M46 32h15" />
            </svg>
          </div>
          <span
            className={`label absolute left-6 top-5 whitespace-nowrap !text-[11px] !text-[var(--ink)] transition-opacity ${drumLive ? "opacity-100" : "opacity-0"}`}
          >
            Play
          </span>
        </div>

        {/* the hit: a flash and the word, once per rimshot */}
        {stamp > 0 && (
          <div key={stamp} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6]">
            <div className="flash absolute inset-0 bg-[#fff4e0]" />
            <p className="stamp display left-1/2 top-[24%] text-[clamp(72px,13vw,210px)] text-transparent [-webkit-text-stroke:1.5px_#f3f1ec] lg:left-[64%] lg:top-[26%]">
              Rimshot
            </p>
          </div>
        )}

        {!failed && <Loader pct={Math.round((loaded / 4) * 92 + (ready ? 8 : 0))} done={ready} eager={!embedded} />}

        {/* chapter rail */}
        <nav aria-label="Chapters" className="absolute right-[var(--gutter)] top-1/2 z-10 hidden -translate-y-1/2 lg:block">
          <ol className="flex flex-col gap-1">
            {CHAPTERS.map((c, i) => (
              <li key={c.label}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex min-h-9 items-center justify-end gap-3"
                >
                  <span
                    className={`label !text-[12px] transition-opacity ${i === active ? "opacity-100 !text-[var(--ink)]" : "opacity-0 group-hover:opacity-100"}`}
                  >
                    {c.label}
                  </span>
                  <span
                    className={`block h-px transition-all duration-300 ${i === active ? "w-10 bg-[var(--hickory)]" : "w-5 bg-[var(--line-strong)] group-hover:w-8"}`}
                  />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* sound + hint for the playable drum */}
        <div className="absolute bottom-6 left-0 right-0 z-10">
          <div className="wrap flex items-center justify-end gap-3">
            <span
              className={`label rounded-full border border-[var(--line-strong)] bg-black/50 px-3 py-2 !text-[11px] !text-[var(--ink)] backdrop-blur transition-opacity duration-500 lg:border-0 lg:bg-transparent lg:p-0 lg:!text-[12px] lg:!text-[var(--ink-2)] ${drumLive && ready ? "opacity-100" : "opacity-0"}`}
            >
              <span className="lg:hidden">Tap the drum for a rimshot</span>
              <span className="hidden lg:inline">Click the drum for a rimshot</span>
            </span>
            <button
              type="button"
              onClick={() => setSound((s) => !s)}
              aria-pressed={sound}
              className="chip gap-2 !text-[13px] backdrop-blur max-lg:!w-11 max-lg:!rounded-full max-lg:!px-0"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4z" />
                {sound ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
              </svg>
              <span className="max-lg:sr-only">Sound {sound ? "on" : "off"}</span>
            </button>
          </div>
        </div>

        {/* phones: a soft fade under the chapter text instead of a box */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#0b0b0b] via-[rgb(11_11_11/0.8)] to-transparent lg:hidden"
        />

        {/* progress */}
        <div className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-[var(--line)]">
          <div className="h-full bg-[var(--hickory)]" style={{ width: `${(p / (CHAPTER_COUNT - 1)) * 100}%` }} />
        </div>
      </div>

      {/* chapter text, one screen each, scrolling over the pinned stage */}
      <div className="pointer-events-none relative z-10 -mt-[100svh]">
        {CHAPTERS.map((c, i) => (
          <article
            key={c.label}
            className="flex h-[100svh] items-end pb-[92px] lg:items-center lg:pb-0"
            aria-labelledby={`ch-${i}`}
          >
            <div className="wrap">
              <div
                className={`relative max-w-[460px] rounded-[var(--r)] transition-[opacity,transform] duration-700 ${
                  i === active ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                }`}
              >
                {c.n && (
                  <span
                    aria-hidden="true"
                    className="display pointer-events-none absolute -top-[0.55em] left-[-0.04em] hidden select-none text-[200px] leading-none text-transparent [-webkit-text-stroke:1px_rgb(243_241_236/0.14)] lg:block"
                  >
                    {c.n}
                  </span>
                )}
                <p className="label relative !text-[var(--hickory)]">
                  {c.n && <span className="num mr-3">{c.n}</span>}
                  {c.label}
                </p>
                {i === 0 && !embedded ? (
                  <h1 id={`ch-${i}`} className="display relative mt-3 text-[42px] lg:mt-4 lg:text-[clamp(46px,6.2vw,96px)]">
                    <Words text={c.title} on={i === active && ready} />
                  </h1>
                ) : i === 0 ? (
                  <h2 id={`ch-${i}`} className="display relative mt-3 text-[42px] lg:mt-4 lg:text-[clamp(46px,6.2vw,96px)]">
                    <Words text={c.title} on={i === active && ready} />
                  </h2>
                ) : (
                  <h2 id={`ch-${i}`} className="display relative mt-3 text-[34px] lg:mt-4 lg:text-[clamp(38px,4.4vw,68px)]">
                    <Words text={c.title} on={i === active} />
                  </h2>
                )}
                <p
                  className={`mt-3 text-[15.5px] leading-relaxed text-[var(--ink-2)] lg:mt-5 lg:text-[19px] ${i === CHAPTERS.length - 1 ? "max-lg:hidden" : ""}`}
                >
                  {c.body}
                </p>
                {i === 0 && (
                  <p className="label mt-8 flex items-center gap-3 !text-[12px]">
                    <span className="inline-block h-8 w-px animate-pulse bg-[var(--ink-2)]" />
                    Scroll
                  </p>
                )}
                {i === CHAPTERS.length - 1 && <BuyCard />}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** a small instrument panel: the stick's numbers change as you scroll */
function SpecReadout({ p, hits, show }: { p: number; hits: number; show: boolean }) {
  const s = stage(p);
  const diameter = 0.74 + (0.58 - 0.74) * s.turned;
  const rows: Array<[string, string]> = [
    ["Wood", "Hickory"],
    ["Diameter", `${diameter.toFixed(3)}″`],
    ["Length", "16.0″"],
    ["Print", `${Math.round(s.printed * 100)}%`],
    ["Finish", s.lacquer > 0.98 ? "Clear lacquer" : s.lacquer > 0.02 ? `Lacquer ${Math.round(s.lacquer * 100)}%` : "Raw wood"],
    ["Rimshots", p >= 4.6 ? String(hits + (p >= 5 ? 1 : 0)) : "—"],
  ];
  return (
    <div
      className={`pointer-events-none absolute bottom-10 left-[var(--gutter)] z-10 hidden w-[230px] rounded-[var(--r)] border border-[var(--line)] bg-black/35 p-4 backdrop-blur-md transition-opacity duration-500 lg:block ${show ? "opacity-100" : "opacity-0"}`}
    >
      <p className="label mb-3 flex items-center justify-between !text-[11px]">
        <span>Rimshot 5A</span>
        <span className="flex items-center gap-1.5 !text-[var(--hickory)]">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--hickory)]" />
          Live
        </span>
      </p>
      <dl className="grid gap-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-4 border-t border-[var(--line)] pt-1.5">
            <dt className="label !text-[11px]">{k}</dt>
            <dd className="num text-[14px] text-[var(--ink)]">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** title words rise into place one after another when their chapter arrives */
function Words({ text, on }: { text: string; on: boolean }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span
              className="inline-block transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)]"
              style={{
                transform: on ? "none" : "translateY(105%)",
                opacity: on ? 1 : 0,
                transitionDelay: on ? `${120 + i * 55}ms` : "0ms",
              }}
            >
              {w}
            </span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </>
  );
}

/** branded loading screen: the crosshair draws itself while the scene loads */
function Loader({ pct, done, eager }: { pct: number; done: boolean; eager: boolean }) {
  return (
    <div
      aria-live="polite"
      className={`absolute inset-0 z-20 grid place-items-center bg-[#0b0b0b] transition-opacity duration-700 ${done ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div className="flex flex-col items-center">
        <svg width="120" height="120" viewBox="0 0 64 64" fill="none" stroke="#f3f1ec" strokeWidth="1" aria-hidden="true">
          <circle cx="32" cy="32" r="20" pathLength={1} className="draw" />
          <circle cx="32" cy="32" r="13" pathLength={1} className="draw d2" stroke="#94918a" />
          <path d="M32 1v18M32 45v18M1 32h18M45 32h18" pathLength={1} className="draw d3" strokeWidth="1.6" />
          <circle cx="32" cy="32" r="2.2" fill="#dcbd8f" stroke="none" />
        </svg>
        <Image src="/brand/logo-wordmark.png" alt="Rimshot Drumsticks" width={1384} height={468} priority={eager} className="mt-8 h-9 w-auto" />
        <div className="mt-6 h-px w-48 overflow-hidden bg-[var(--line)]">
          <div className="h-full bg-[var(--hickory)] transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="label num mt-3 !text-[12px]">Loading the 3D scene · {pct}%</p>
      </div>
    </div>
  );
}

/** the story ends on the stick it built: the 5A, ready to buy */
function BuyCard() {
  const p = getProduct("5a-5ax-rimshot-drumsticks-hickory");
  if (!p) return null;
  const v = p.variants[0];
  return (
    <div className="pointer-events-auto mt-7 rounded-[var(--r)] border border-[var(--line-strong)] bg-black/45 p-4 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <span className="ph relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--r-sm)]">
          <Image src="/media/img/5a.webp" alt="" fill sizes="64px" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="display text-[24px] leading-none">Rimshot 5A</p>
          <p className="mt-1 text-[14px] text-[var(--muted)]">0.580″ × 16″ · 50 g · Hickory</p>
        </div>
        <p className="display text-[30px]">{peso(v.price_cents)}</p>
      </div>
      <div className="mt-4 flex gap-2">
        <AddToCart product={p} variant={v} className="btn btn-primary flex-1 max-sm:!px-3 max-sm:!text-[15px]">
          Add a pair to cart
        </AddToCart>
        <Link href="/shop" className="btn btn-ghost max-sm:!px-3 max-sm:!text-[15px]">
          Shop all sticks
        </Link>
      </div>
    </div>
  );
}

/** phones: the live numbers as one slim strip under the header */
function SpecStrip({ p, hits, show }: { p: number; hits: number; show: boolean }) {
  const s = stage(p);
  const diameter = 0.74 + (0.58 - 0.74) * s.turned;
  const items = [
    `Ø ${diameter.toFixed(3)}″`,
    `Printed ${Math.round(s.printed * 100)}%`,
    s.lacquer > 0.98 ? "Lacquered" : s.lacquer > 0.02 ? `Lacquer ${Math.round(s.lacquer * 100)}%` : "Raw wood",
    ...(p >= 4.6 ? [`Rimshots ${hits + (p >= 5 ? 1 : 0)}`] : []),
  ];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+10px)] z-10 transition-opacity duration-500 lg:hidden ${show ? "opacity-100" : "opacity-0"}`}
    >
      <div className="wrap flex flex-wrap gap-1.5">
        {items.map((t) => (
          <span key={t.split(" ")[0]} className="num rounded-full border border-[var(--line)] bg-black/45 px-2.5 py-1 text-[11px] text-[var(--ink-2)] backdrop-blur">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

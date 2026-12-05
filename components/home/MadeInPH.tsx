"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { madeCloser, process } from "@/data/site";

const countLabel = String(process.length).padStart(2, "0");

/** how long each step shows before the next one plays */
const STEP_MS = 7000;

/**
 * The three shop steps. The section scrolls with the page like any other (no
 * pinning). On wide screens the steps play in turn by themselves while the
 * section is on screen, about 7 seconds each; clicking a step jumps to it and
 * "Pause clips" stops both the clip and the advancing. Phones get a swiped row.
 */
export function MadeInPH() {
  const sec = useRef<HTMLElement>(null);
  const vids = useRef<Array<HTMLVideoElement | null>>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const shownStep = useRef(0);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [desk, setDesk] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [inView, setInView] = useState(false);
  const [mobileAt, setMobileAt] = useState(0);

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      setDesk(wide.matches);
      setReduce(calm.matches);
    };
    set();
    wide.addEventListener("change", set);
    calm.addEventListener("change", set);
    return () => {
      wide.removeEventListener("change", set);
      calm.removeEventListener("change", set);
    };
  }, []);

  // only run the clips while the section is on screen
  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // step through the clips on a timer; the bar shows how far along the three we are
  const running = desk && inView && !paused && !reduce;
  useEffect(() => {
    if (!desk) return;
    if (shownStep.current !== active) {
      shownStep.current = active;
      elapsed.current = 0;
    }
    const paint = (t: number) => {
      if (bar.current) bar.current.style.width = `${((active + t) / process.length) * 100}%`;
    };
    if (!running) {
      paint(reduce ? 1 : Math.min(1, elapsed.current / STEP_MS));
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - last;
      last = now;
      const t = Math.min(1, elapsed.current / STEP_MS);
      paint(t);
      if (t >= 1) {
        setActive((a) => (a + 1) % process.length);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [desk, running, active, reduce]);

  // only the active clip plays, and only while the section is on screen
  useEffect(() => {
    if (!desk) return;
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && inView && !paused) void v.play().catch(() => {});
      else v.pause();
    });
  }, [active, paused, desk, inView]);

  return (
    <section ref={sec} id="made" aria-labelledby="made-title" className="relative border-t border-[var(--line)] bg-[var(--bg-2)]">
      <div className="wrap grid grid-cols-[minmax(0,1fr)] gap-10 pb-[clamp(56px,6vw,96px)] pt-[var(--sec-y)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] lg:items-center lg:gap-16">
        <div>
          <p className="label">How they&apos;re made</p>
          <h2 id="made-title" className="display h2 mt-4">
            Here in the Philippines
          </h2>
          {desk ? (
            <ol className="mt-10 grid gap-1">
              {process.map((s, i) => (
                <li key={s.n}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={i === active ? "step" : undefined}
                    className={`grid w-full grid-cols-[48px_1fr] items-start gap-x-4 border-t border-[var(--line)] py-4 text-left transition-colors ${
                      i === active ? "text-[var(--ink)]" : "text-[var(--muted)] hover:text-[var(--ink-2)]"
                    }`}
                  >
                    <span className="num pt-1 text-[15px]">{s.n}</span>
                    <span className="block text-[17px] leading-snug">{s.caption}</span>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <MobileSteps paused={paused} onAt={setMobileAt} />
          )}
          <div className="mt-5 flex items-center gap-4 lg:mt-6">
            {desk ? (
              <span className="relative h-[2px] flex-1 overflow-hidden rounded bg-[var(--surface-2)]">
                <span ref={bar} className="absolute inset-y-0 left-0 w-0 bg-[var(--hickory)]" />
              </span>
            ) : (
              <span className="flex flex-1 gap-2" aria-hidden="true">
                {process.map((s, i) => (
                  <span
                    key={s.n}
                    className={`h-1.5 rounded-full transition-all duration-300 ${i === mobileAt ? "w-6 bg-[var(--hickory)]" : "w-1.5 bg-[var(--line-strong)]"}`}
                  />
                ))}
              </span>
            )}
            <button type="button" className="chip !min-h-11 !text-[13px]" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
              {paused ? "Play clips" : "Pause clips"}
            </button>
          </div>
        </div>

        {desk && (
          <div className="ph relative aspect-[16/11] overflow-hidden rounded-[var(--r)]">
            {process.map((s, i) => (
              <video
                key={s.video}
                ref={(el) => {
                  vids.current[i] = el;
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
                src={`/media/video/${s.video}.mp4`}
                poster={`/media/video/${s.video}.jpg`}
                muted
                loop
                playsInline
                preload={i < 2 ? "auto" : "metadata"}
                aria-label={s.caption}
              />
            ))}
            <span className="num absolute bottom-5 right-5 rounded-[var(--r-sm)] bg-black/55 px-3 py-1 text-[15px] backdrop-blur">
              {process[active].n} / {countLabel}
            </span>
          </div>
        )}
      </div>

      {/* the second half of the same story, mirrored: the photo left, the words right */}
      <div role="group" aria-labelledby="made-special" className="wrap pb-[var(--sec-y)]">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] lg:items-center lg:gap-16">
          <div className="lg:order-2">
            <p className="label">The feel</p>
            <h3 id="made-special" className="display mt-4 text-[clamp(36px,3.8vw,60px)] leading-[0.95]">
              {madeCloser.title}
            </h3>
            <p className="lede mt-5">{madeCloser.line}</p>
          </div>
          <TipPhoto />
        </div>
      </div>
    </section>
  );
}

function LazyVideo({ name, paused, label }: { name: string; paused: boolean; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        if (!paused) void v.play().catch(() => {});
      } else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [paused]);
  useEffect(() => {
    if (paused) ref.current?.pause();
  }, [paused]);
  return (
    <video
      ref={ref}
      src={seen ? `/media/video/${name}.mp4` : undefined}
      poster={`/media/video/${name}.jpg`}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
      className="h-full w-full object-cover"
    />
  );
}

/** phones: one step a card, swiped sideways, its clip playing when it is in view */
function MobileSteps({ paused, onAt }: { paused: boolean; onAt: (i: number) => void }) {
  return (
    <ol
      onScroll={(e) => {
        const el = e.currentTarget;
        const card = el.firstElementChild as HTMLElement | null;
        if (card) onAt(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
      }}
      className="snap-rail -mx-[var(--gutter)] mt-8 gap-3 px-[var(--gutter)]"
    >
      {process.map((s) => (
        <li key={s.n} className="w-[82%] max-w-[360px] overflow-hidden rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)]">
          <div className="ph relative aspect-[4/5]">
            <LazyVideo name={s.video} paused={paused} label={s.caption} />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 pt-20">
              <p className="num text-[13px] text-[var(--hickory)]">
                {s.n} / {countLabel}
              </p>
              <p className="mt-1.5 text-[16px] leading-snug text-[var(--ink)]">{s.caption}</p>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** where the lower stick's oval tip sits in the photo, in % of its width and height */
const TIP = { x: 91.5, y: 17.3 };
/** where the label hangs, in the dark space right of the sticks */
const TIP_LABEL_Y = 53;

/** the relit 5A pair with the brand's crosshair on the oval tip */
function TipPhoto() {
  return (
    <figure className="relative overflow-hidden rounded-[var(--r)] bg-[#0b0b0b] lg:order-1">
      <div className="relative aspect-[4/3]">
        <Image src={madeCloser.image} alt={madeCloser.alt} fill sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />

        {/* crosshair on the tip: the Rimshot mark, pointing at what changes the feel */}
        <div aria-hidden="true" className="pointer-events-none absolute" style={{ left: `${TIP.x}%`, top: `${TIP.y}%` }}>
          <div className="relative -translate-x-1/2 -translate-y-1/2">
            <span className="reticle-ping absolute inset-0 rounded-full border border-[var(--hickory)]" />
            <svg viewBox="0 0 64 64" fill="none" className="block h-[clamp(52px,6.2vw,84px)] w-[clamp(52px,6.2vw,84px)]">
              <circle cx="32" cy="32" r="21" stroke="#f3f1ec" strokeWidth="1.2" />
              <circle cx="32" cy="32" r="13" stroke="#dcbd8f" strokeWidth="1" strokeDasharray="2 3" />
              <path d="M32 2v14M32 48v14M2 32h14M48 32h14" stroke="#f3f1ec" strokeWidth="1.4" />
              <circle cx="32" cy="32" r="2.4" fill="#dcbd8f" />
            </svg>
          </div>
        </div>

        {/* a thin line down from the tip to its label */}
        <span
          aria-hidden="true"
          className="absolute w-px bg-gradient-to-b from-[var(--hickory)] to-[rgb(220_189_143/0.35)]"
          style={{ left: `${TIP.x}%`, top: `calc(${TIP.y}% + clamp(28px, 3.3vw, 44px))`, height: `calc(${TIP_LABEL_Y - TIP.y}% - clamp(28px, 3.3vw, 44px))` }}
        />
        <figcaption
          className="absolute -translate-x-full pr-3 text-right"
          style={{ left: `calc(${TIP.x}% + 1px)`, top: `${TIP_LABEL_Y}%` }}
        >
          <span className="label block !text-[11px] !text-[var(--hickory)] sm:!text-[12px]">Oval tip</span>
          <span className="mt-1 block whitespace-nowrap text-[12px] text-[var(--ink-2)] sm:text-[13px]">Turned on our lathe</span>
        </figcaption>
      </div>
    </figure>
  );
}

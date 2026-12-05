"use client";

import { useEffect, useRef, useState } from "react";
import { madeCloser, process } from "@/data/site";

const countLabel = String(process.length).padStart(2, "0");

/** scroll distance per clip while the steps are pinned, in viewport heights */
const PIN_STEP_VH = 60;

/**
 * Pinned chapters: on wide screens the steps and the clip hold still, centred
 * under the header, while the three shop clips play in turn. Only the content
 * is pinned (not a full-screen box), so the closer follows right after it with
 * no empty band. If the content is taller than the screen, nothing is pinned and
 * the steps become plain tabs. Phones get a swiped row of clips.
 */
export function MadeInPH() {
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const top = useRef(0);
  const vids = useRef<Array<HTMLVideoElement | null>>([]);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wide, setWide] = useState(false);
  const [pinTop, setPinTop] = useState<number | null>(null);
  const [mobileAt, setMobileAt] = useState(0);
  const pinned = wide && pinTop !== null;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // pin only when the content fits under the header; centre it in the space left
  useEffect(() => {
    if (!wide) return;
    const measure = () => {
      const el = stage.current;
      if (!el) return;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 68;
      const room = window.innerHeight - header;
      const h = el.offsetHeight;
      if (h > room - 16) {
        top.current = 0;
        setPinTop(null);
        return;
      }
      top.current = header + (room - h) / 2;
      setPinTop(top.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [wide]);

  useEffect(() => {
    if (!pinned) return;
    const on = () => {
      const el = pin.current;
      if (!el) return;
      const distance = (window.innerHeight * PIN_STEP_VH * process.length) / 100;
      const p = Math.min(1, Math.max(0, (top.current - el.getBoundingClientRect().top) / distance));
      setProgress(p);
      setActive(Math.min(process.length - 1, Math.floor(p * process.length)));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [pinned]);

  // only the active clip plays on wide screens
  useEffect(() => {
    if (!wide) return;
    vids.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && !paused) void v.play().catch(() => {});
      else v.pause();
    });
  }, [active, paused, wide]);

  const jump = (i: number) => {
    const el = pin.current;
    if (!pinned || !el) {
      setActive(i);
      return;
    }
    const distance = (window.innerHeight * PIN_STEP_VH * process.length) / 100;
    const start = el.getBoundingClientRect().top + window.scrollY - top.current;
    window.scrollTo({ top: start + distance * ((i + 0.5) / process.length), behavior: "smooth" });
  };

  const shown = pinned ? progress : (active + 1) / process.length;

  return (
    <section id="made" aria-labelledby="made-title" className="relative border-t border-[var(--line)] bg-[var(--bg-2)]">
      <div ref={pin}>
        <div ref={stage} className={pinned ? "sticky" : undefined} style={pinned ? { top: pinTop ?? 0 } : undefined}>
          <div className="wrap sec-y grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)] lg:items-center lg:gap-16 lg:!py-14">
            <div>
              <p className="label">How they&apos;re made</p>
              <h2 id="made-title" className="display h2 mt-4">
                Here in the Philippines
              </h2>
              {wide ? (
                <ol className="mt-10 grid gap-1">
                  {process.map((s, i) => (
                    <li key={s.n}>
                      <button
                        type="button"
                        onClick={() => jump(i)}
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
                {wide ? (
                  <span className="relative h-[2px] flex-1 overflow-hidden rounded bg-[var(--surface-2)]">
                    <span
                      className="absolute inset-y-0 left-0 bg-[var(--hickory)] transition-[width] duration-300"
                      style={{ width: `${shown * 100}%` }}
                    />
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

            {wide && (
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
        </div>
        {/* the scroll room the pinned steps play through */}
        {pinned && <div aria-hidden="true" style={{ height: `${PIN_STEP_VH * process.length}vh` }} />}
      </div>

      <div className="border-t border-[var(--line)]" aria-labelledby="made-special">
        <div className="wrap sec-y grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
          <div>
            <h3 id="made-special" className="display h2">
              {madeCloser.title}
            </h3>
            <p className="lede mt-5">{madeCloser.line}</p>
          </div>
          {/* Square 5A photo, framed on the oval tips in the upper right. */}
          <div
            role="img"
            aria-label={madeCloser.alt}
            className="aspect-[7/5] rounded-[var(--r)] bg-[#0d0d0d] bg-no-repeat"
            style={{
              backgroundImage: `url(${madeCloser.image})`,
              backgroundSize: "auto 280%",
              backgroundPosition: "100% 0%",
            }}
          />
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

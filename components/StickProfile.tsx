"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { lerpProfiles, pathFrom, profile, type StickSpec } from "@/lib/stick";

const S = 60; // px per inch in the viewBox
const PAD_X = 24;
const MAX_LEN = 17.2;

/**
 * A drumstick drawn to scale from its specs. Changing the spec morphs the
 * outline the way the lathe would cut it; `compare` draws a second stick as a
 * dashed outline so two sizes can be read against each other.
 */
export function StickProfile({
  spec,
  compare,
  engraving,
  showRuler = true,
  crop,
  className = "",
}: {
  spec: StickSpec;
  compare?: StickSpec | null;
  engraving?: string;
  showRuler?: boolean;
  /** draw only this span of the stick, in inches from the butt (a close-up) */
  crop?: [number, number];
  className?: string;
}) {
  const gid = useId().replace(/:/g, "");
  const target = useMemo(() => profile(spec), [spec]);
  const [pts, setPts] = useState(target);
  const current = useRef(target);
  const raf = useRef(0);

  useEffect(() => {
    const from = current.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      current.current = target;
      setPts(target);
      return;
    }
    const start = performance.now();
    const dur = 650;
    cancelAnimationFrame(raf.current);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const next = lerpProfiles(from, target, e);
      current.current = next;
      setPts(next);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target]);

  const width = MAX_LEN * S + PAD_X * 2;
  const stickY = 44;
  const height = showRuler ? 132 : 90;
  const len = pts[pts.length - 1][0];
  const comparePath = compare ? pathFrom(profile(compare), S) : null;

  return (
    <svg
      viewBox={crop ? `${PAD_X + crop[0] * S} ${stickY - 32} ${(crop[1] - crop[0]) * S} 64` : `0 0 ${width} ${height}`}
      className={`block h-auto w-full ${className}`}
      role="img"
      aria-label={`Side view to scale: ${spec.length} inches long, ${spec.diameter.toFixed(3)} inch diameter, ${spec.tip} tip`}
    >
      <defs>
        <linearGradient id={`wood-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d6534" />
          <stop offset="0.22" stopColor="#d9b783" />
          <stop offset="0.45" stopColor="#f4ddb2" />
          <stop offset="0.7" stopColor="#d5ae76" />
          <stop offset="1" stopColor="#7a552a" />
        </linearGradient>
        <pattern id={`grain-${gid}`} width="160" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 3 Q40 1.5 80 3.2 T160 3" stroke="#7a552a" strokeOpacity="0.16" fill="none" strokeWidth="0.8" />
          <path d="M0 8 Q50 9.6 90 7.6 T160 8.4" stroke="#7a552a" strokeOpacity="0.12" fill="none" strokeWidth="0.7" />
        </pattern>
      </defs>

      <g transform={`translate(${PAD_X} ${stickY})`}>
        <path d={pathFrom(pts, S)} fill={`url(#wood-${gid})`} />
        <path d={pathFrom(pts, S)} fill={`url(#grain-${gid})`} />
        {comparePath && (
          <path d={comparePath} fill="none" stroke="#f3f1ec" strokeWidth="1.4" strokeDasharray="6 5" opacity="0.85" style={{ mixBlendMode: "difference" }} />
        )}
        {engraving && (
          <text
            x={4.2 * S}
            y={6}
            fontFamily="var(--font-face), sans-serif"
            fontSize="17"
            letterSpacing="3"
            fill="#2a1d10"
            opacity="0.82"
          >
            {engraving}
          </text>
        )}
      </g>

      {showRuler && !crop && (
        <g transform={`translate(${PAD_X} ${stickY + 40})`} fill="var(--muted)" stroke="var(--muted)">
          <line x1="0" x2={17 * S} y1="0" y2="0" strokeOpacity="0.5" />
          {Array.from({ length: 18 }, (_, i) => (
            <g key={i} transform={`translate(${i * S} 0)`}>
              <line y1="0" y2={i % 4 === 0 ? 12 : 6} strokeOpacity="0.7" />
              {i % 4 === 0 && Math.abs(i - len) > 1.4 && (
                <text y="30" fontSize="15" stroke="none" textAnchor="middle" fontFamily="var(--font-face), sans-serif">
                  {i}″
                </text>
              )}
            </g>
          ))}
          <g transform={`translate(${len * S} 0)`} stroke="none">
            <line y1={-30} y2="14" stroke="var(--hickory)" strokeWidth="1.5" />
            <text
              y="30"
              x="0"
              fontSize="16"
              textAnchor="middle"
              fill="var(--hickory)"
              fontFamily="var(--font-face), sans-serif"
            >
              {len.toFixed(1)}″
            </text>
          </g>
        </g>
      )}
    </svg>
  );
}

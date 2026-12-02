/**
 * Draws a drumstick's side profile from its published specs, the way a lathe
 * would turn it: a straight shaft, a taper down to the neck, then the tip.
 * Every profile has the same number of points so two sticks can morph.
 */
export type TipShape = "oval" | "barrel" | "round";
export type Taper = "short" | "medium";

export interface StickSpec {
  /** inches */
  diameter: number;
  /** inches */
  length: number;
  tip: TipShape;
  taper: Taper;
}

export const PROFILE_POINTS = 96;

const NECK_RADIUS = 0.115;

function smooth(t: number) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

const BUTT = 0.08;

function geom(spec: StickSpec) {
  const L = spec.length;
  const tipLen = spec.tip === "barrel" ? 0.5 : spec.tip === "round" ? 0.36 : 0.58;
  const tipR = spec.tip === "barrel" ? 0.17 : spec.tip === "round" ? 0.18 : 0.165;
  const neckLen = 0.12;
  const taperLen = spec.taper === "short" ? 2.2 : 3.1;
  const tipStart = L - tipLen;
  const neckStart = tipStart - neckLen;
  const taperStart = neckStart - taperLen;
  return { L, tipLen, tipR, taperLen, tipStart, neckStart, taperStart };
}

/** Radius (inches) at distance x (inches) from the butt end. */
export function radiusAt(spec: StickSpec, x: number): number {
  const r = spec.diameter / 2;
  const { L, tipLen, tipR, taperLen, tipStart, neckStart, taperStart } = geom(spec);
  const butt = BUTT;

  if (x <= 0 || x >= L) return 0;
  if (x < butt) {
    // softly rounded butt end
    const t = x / butt;
    return r * (0.78 + 0.22 * Math.sqrt(1 - (1 - t) * (1 - t)));
  }
  if (x < taperStart) return r;
  if (x < neckStart) {
    const t = (x - taperStart) / taperLen;
    return r + (NECK_RADIUS - r) * smooth(t);
  }
  if (x < tipStart) return NECK_RADIUS;

  const u = (x - tipStart) / tipLen; // 0 → 1 along the tip
  if (spec.tip === "round") {
    // a ball sitting on the neck
    const c = 2 * u - 1;
    return Math.max(NECK_RADIUS * (1 - u), tipR * Math.sqrt(Math.max(0, 1 - c * c)));
  }
  if (spec.tip === "barrel") {
    // straight-sided barrel, rounded front edge
    if (u < 0.18) return NECK_RADIUS + (tipR - NECK_RADIUS) * smooth(u / 0.18);
    if (u < 0.78) return tipR;
    const t = (u - 0.78) / 0.22;
    return tipR * Math.sqrt(Math.max(0, 1 - t * t));
  }
  // oval: an egg, widest a little past its middle
  const c = (u - 0.55) / (u < 0.55 ? 0.55 : 0.45);
  return Math.max(NECK_RADIUS * (1 - u * 1.6), tipR * Math.sqrt(Math.max(0, 1 - c * c)));
}

/**
 * Points along the top edge, butt → tip, in inches. Each part of the stick
 * gets a fixed share of the points (most go to the taper and tip, where the
 * shape changes), so every size has the same count and two sizes can morph.
 */
export function profile(spec: StickSpec): Array<[number, number]> {
  const { L, taperStart, tipStart } = geom(spec);
  const parts: Array<[number, number, number]> = [
    [0, BUTT, 8],
    [BUTT, taperStart, 10],
    [taperStart, tipStart, 30],
    [tipStart, L, PROFILE_POINTS - 48],
  ];
  const pts: Array<[number, number]> = [];
  for (const [a, b, n] of parts) {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      // ease inside the tip so its rounded end is drawn finely
      const x = b === L ? a + (b - a) * Math.sin((t * Math.PI) / 2) : a + (b - a) * t;
      pts.push([x, radiusAt(spec, x)]);
    }
  }
  pts.push([L, 0]);
  return pts;
}

export function lerpProfiles(a: Array<[number, number]>, b: Array<[number, number]>, t: number) {
  return a.map(([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t] as [number, number]);
}

/** Closed SVG path (top edge then mirrored bottom edge) centred on y = 0. */
export function pathFrom(points: Array<[number, number]>, scale: number): string {
  const top = points.map(([x, y]) => `${(x * scale).toFixed(2)},${(-y * scale).toFixed(2)}`);
  const bottom = [...points].reverse().map(([x, y]) => `${(x * scale).toFixed(2)},${(y * scale).toFixed(2)}`);
  return `M${top.join(" L")} L${bottom.join(" L")} Z`;
}

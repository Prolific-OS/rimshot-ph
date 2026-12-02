/**
 * The 3D page's scroll timeline. p runs from 0 (first chapter) to 6 (last);
 * chapter k is on screen around p = k, and its action plays while you scroll
 * into it. Pure functions so the scene and the tests read the same numbers.
 */
export const CHAPTER_COUNT = 7;
export const IMPACT_P = 5.0;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);

export interface Stage {
  /** 0 = square blank, 1 = turned 5A */
  turned: number;
  /** 0 = plain wood, 1 = engraving fully burned in */
  engraved: number;
  /** 0 = raw wood, 1 = clear coat */
  lacquer: number;
  /** laser beam on */
  laser: boolean;
  /** 0 = drum below the floor, 1 = in place */
  drum: number;
  /** stick lift for the strike, radians above the hit pose */
  lift: number;
  /** 0 = sticks in the scene, 1 = flown out for the logo */
  sticksAway: number;
  /** logo rings fading in */
  logo: number;
  /** each crosshair spike, 0 = far out, 1 = in place */
  spikes: [number, number, number, number];
  /** second stick (the pair) shown */
  pair: number;
}

export function stage(p: number): Stage {
  const turned = p < 1.5 ? 1 - smooth(ramp(p, 0.3, 1.0)) : smooth(ramp(p, 1.5, 2.3));
  const engraved = p < 2.4 ? 1 - smooth(ramp(p, 0.2, 0.7)) : ramp(p, 2.5, 3.3);
  const lacquer = p < 3.4 ? 1 - smooth(ramp(p, 0.1, 0.6)) : smooth(ramp(p, 3.5, 4.2));

  let lift: number;
  if (p < 4.6) lift = 0.75;
  else if (p < IMPACT_P) lift = 0.75 * (1 - Math.pow(ramp(p, 4.6, IMPACT_P), 2));
  else lift = 0.32 * smooth(ramp(p, IMPACT_P, 5.25));

  const spike = (i: number) => smooth(ramp(p, 5.55 + i * 0.05, 5.8 + i * 0.05));

  return {
    turned,
    engraved,
    lacquer,
    laser: p > 2.4 && p < 3.45 && engraved > 0.001 && engraved < 0.999,
    drum: smooth(ramp(p, 4.15, 4.85)),
    lift,
    sticksAway: smooth(ramp(p, 5.25, 5.7)),
    logo: smooth(ramp(p, 5.4, 5.85)),
    spikes: [spike(0), spike(1), spike(2), spike(3)],
    pair: Math.max(1 - smooth(ramp(p, 0.05, 0.45)), smooth(ramp(p, 3.7, 4.3))),
  };
}

/** Which pose pair to blend between, and how far: holds still near whole numbers. */
export function poseBlend(p: number): { k: number; t: number } {
  const q = Math.min(CHAPTER_COUNT - 1, Math.max(0, p));
  const k = Math.min(CHAPTER_COUNT - 2, Math.floor(q));
  return { k, t: smooth(ramp(q - k, 0.12, 0.88)) };
}

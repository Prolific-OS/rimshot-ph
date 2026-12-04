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
  /** 0 = plain wood, 1 = the mark fully printed */
  printed: number;
  /** 0 = raw wood, 1 = clear coat */
  lacquer: number;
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
  const printed = p < 2.4 ? 1 - smooth(ramp(p, 0.2, 0.7)) : ramp(p, 2.5, 3.3);
  const lacquer = p < 3.4 ? 1 - smooth(ramp(p, 0.1, 0.6)) : smooth(ramp(p, 3.5, 4.2));

  let lift: number;
  if (p < 4.6) lift = 0.75;
  else if (p < IMPACT_P) lift = 0.75 * (1 - Math.pow(ramp(p, 4.6, IMPACT_P), 2));
  else lift = 0.32 * smooth(ramp(p, IMPACT_P, 5.25));

  const spike = (i: number) => smooth(ramp(p, 5.55 + i * 0.05, 5.8 + i * 0.05));

  return {
    turned,
    printed,
    lacquer,
    drum: smooth(ramp(p, 4.15, 4.85)),
    lift,
    sticksAway: smooth(ramp(p, 5.25, 5.7)),
    logo: smooth(ramp(p, 5.4, 5.85)),
    spikes: [spike(0), spike(1), spike(2), spike(3)],
    pair: Math.max(1 - smooth(ramp(p, 0.05, 0.45)), smooth(ramp(p, 3.7, 4.3))),
  };
}

/**
 * One pad-print cycle, driven by `printed` (0 = about to print, 1 = done).
 * The cup wipes the plate, the pad picks the logo up, carries it to the
 * stick and stamps it on in one press.
 */
export interface PadPose {
  /** 0 = cup at the start of the plate, 1 = parked clear of the etching */
  cup: number;
  /** 0 = over the plate, 1 = over the stick */
  travel: number;
  /** 0 = raised, 1 = pressed on the plate */
  platePress: number;
  /** 0 = raised, 1 = pressed on the stick */
  stickPress: number;
  /** logo carried on the silicone */
  inkOnPad: number;
  /** logo left on the wood by this stamp */
  inkOnStick: number;
}

export function padPose(printed: number): PadPose {
  const t = clamp01(printed);
  return {
    cup: smooth(ramp(t, 0, 0.2)),
    travel: smooth(ramp(t, 0.34, 0.56)),
    platePress: smooth(ramp(t, 0.14, 0.28)) * (1 - smooth(ramp(t, 0.3, 0.42))),
    stickPress: smooth(ramp(t, 0.56, 0.68)) * (1 - smooth(ramp(t, 0.84, 0.96))),
    inkOnPad: smooth(ramp(t, 0.24, 0.34)) * (1 - smooth(ramp(t, 0.7, 0.8))),
    inkOnStick: smooth(ramp(t, 0.69, 0.78)),
  };
}

/**
 * Ink on the wood. Before the print chapter the mark simply fades with the
 * rewind; once that chapter starts, only the stamp lays it down.
 */
export function inkOnWood(p: number, printed: number) {
  if (p < 2.4) return printed;
  return padPose(printed).inkOnStick;
}

/** Which pose pair to blend between, and how far: holds still near whole numbers. */
export function poseBlend(p: number): { k: number; t: number } {
  const q = Math.min(CHAPTER_COUNT - 1, Math.max(0, p));
  const k = Math.min(CHAPTER_COUNT - 2, Math.floor(q));
  return { k, t: smooth(ramp(q - k, 0.12, 0.88)) };
}

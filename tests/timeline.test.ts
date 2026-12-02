import { describe, expect, it } from "vitest";
import { IMPACT_P, poseBlend, stage } from "@/lib/timeline";

describe("3D timeline", () => {
  it("opens on the finished pair, rewinds to a blank, then rebuilds it", () => {
    expect(stage(0)).toMatchObject({ turned: 1, engraved: 1, lacquer: 1, pair: 1 });
    expect(stage(1)).toMatchObject({ turned: 0, engraved: 0, lacquer: 0, pair: 0 });
    expect(stage(2.3).turned).toBe(1);
    expect(stage(3.3).engraved).toBe(1);
    expect(stage(4.2).lacquer).toBe(1);
  });

  it("only fires the laser while the engraving is part-way", () => {
    expect(stage(2.2).laser).toBe(false);
    expect(stage(2.9).laser).toBe(true);
    expect(stage(3.4).laser).toBe(false);
  });

  it("brings the stick down to the head exactly at the impact point", () => {
    expect(stage(4.5).lift).toBeCloseTo(0.75);
    expect(stage(IMPACT_P).lift).toBe(0);
    expect(stage(4.9).lift).toBeGreaterThan(0);
  });

  it("assembles the crosshair at the end", () => {
    expect(stage(5.2).spikes.every((s) => s === 0)).toBe(true);
    expect(stage(6).spikes.every((s) => s === 1)).toBe(true);
    expect(stage(6).logo).toBe(1);
  });

  it("holds each pose near whole numbers", () => {
    expect(poseBlend(2)).toEqual({ k: 2, t: 0 });
    expect(poseBlend(2.95).t).toBe(1);
    expect(poseBlend(6)).toEqual({ k: 5, t: 1 });
  });
});

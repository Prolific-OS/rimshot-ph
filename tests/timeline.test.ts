import { describe, expect, it } from "vitest";
import { IMPACT_P, inkOnWood, padPose, poseBlend, stage } from "@/lib/timeline";

describe("3D timeline", () => {
  it("opens on the finished pair, rewinds to a blank, then rebuilds it", () => {
    expect(stage(0)).toMatchObject({ turned: 1, printed: 1, lacquer: 1, pair: 1 });
    expect(stage(1)).toMatchObject({ turned: 0, printed: 0, lacquer: 0, pair: 0 });
    expect(stage(2.3).turned).toBe(1);
    expect(stage(3.3).printed).toBe(1);
    expect(stage(4.2).lacquer).toBe(1);
  });

  it("pads the logo on in one press, after the cup and the carry", () => {
    expect(padPose(0)).toEqual({ cup: 0, travel: 0, platePress: 0, stickPress: 0, inkOnPad: 0, inkOnStick: 0 });
    expect(padPose(1)).toEqual({ cup: 1, travel: 1, platePress: 0, stickPress: 0, inkOnPad: 0, inkOnStick: 1 });

    const onPlate = padPose(0.22);
    expect(onPlate.platePress).toBeGreaterThan(0.5);
    expect(onPlate.travel).toBe(0);
    expect(onPlate.inkOnStick).toBe(0);

    const carrying = padPose(0.48);
    expect(carrying.travel).toBeGreaterThan(0.5);
    expect(carrying.inkOnPad).toBeGreaterThan(0.5);
    expect(carrying.stickPress).toBe(0);
    expect(carrying.inkOnStick).toBe(0);

    const stamping = padPose(0.74);
    expect(stamping.stickPress).toBeGreaterThan(0.5);
    expect(stamping.inkOnStick).toBeGreaterThan(0.5);
  });

  it("keeps the wood bare until the stamp, including on the way into the chapter", () => {
    expect(stage(2.2).printed).toBe(0);
    expect(inkOnWood(0, stage(0).printed)).toBe(1);
    expect(inkOnWood(1, stage(1).printed)).toBe(0);
    expect(inkOnWood(2.9, stage(2.9).printed)).toBe(0);
    expect(inkOnWood(3.2, stage(3.2).printed)).toBe(1);
    expect(inkOnWood(4.2, stage(4.2).printed)).toBe(1);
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

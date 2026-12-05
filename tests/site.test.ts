import { existsSync } from "node:fs";
import { join } from "node:path";
import { cwd } from "node:process";
import { describe, expect, it } from "vitest";
import { madeCloser, process } from "@/data/site";

describe("how they're made", () => {
  it("keeps the first three factory clips, each with one caption", () => {
    expect(process.map((s) => s.video)).toEqual(["lumber", "saw", "lathe"]);
    expect(process.map((s) => s.n)).toEqual(["01", "02", "03"]);
    expect(process.map((s) => s.caption)).toEqual([
      "High grade wood only",
      "We just love what we do",
      "Our goal is to provide drumsticks that feel good, and that can take a lot of rimshots",
    ]);
  });

  it("closes on the tip without claiming every model shares one taper", () => {
    expect(madeCloser.title).toBe("What makes our sticks special?");
    // the real 5A photo, relit in studio light (client request 2026-12-05)
    expect(madeCloser.image).toBe("/media/img/5a-tips-studio.webp");
    expect(existsSync(join(cwd(), "public", madeCloser.image))).toBe(true);
    expect(madeCloser.alt).toMatch(/oval wood tips/i);
    expect(madeCloser.line).toBe(
      "The taper and the tip are what change the feel. This is why our Rimshot sticks feel different compared to other brands. It just feels so good to throw while adding superior durability.",
    );
    expect(madeCloser.line.toLowerCase()).not.toContain("all of our models");
  });
});

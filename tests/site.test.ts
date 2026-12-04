import { describe, expect, it } from "vitest";
import { storeCount, storeRegions } from "@/data/site";

describe("physical stores", () => {
  it("keeps the twelve shops in the same four regions", () => {
    expect(storeCount).toBe(12);
    expect(storeRegions.map((r) => [r.region, r.stores.length])).toEqual([
      ["Metro Manila", 7],
      ["Luzon", 3],
      ["Visayas", 1],
      ["Mindanao", 1],
    ]);
  });

  it("uses the street numbers from the live Physical Stores page", () => {
    const area = (name: string) => storeRegions.flatMap((r) => r.stores).find((s) => s.name === name)?.area;
    expect(area("Rimshot Flagship Store")).toBe("Joint Venture, 2 Sct. Rallos, Diliman, Quezon City");
    expect(area("AA Music Studio")).toBe("50 Bodoni St, Area 3, 4th Estate, Parañaque");
    expect(area("Balarak Music Shop")).toBe("852 San Jose, Daniel Fajardo, Las Piñas");
    expect(area("CJ Musical Instruments")).toBe("Brgy 22, Salazar Corner P. Burgos, Tacloban");
    expect(area("Techno Core Davao")).toBe("479 General Luna, Poblacion, Davao City");
  });
});

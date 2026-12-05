import { describe, expect, it } from "vitest";
import { storeCount } from "@/data/site";
import { directionsUrl, flagship, partners } from "@/lib/stores";

describe("where to buy", () => {
  it("leads with the Diliman flagship, at its rimshot.ph street address", () => {
    const f = flagship();
    expect(f.name).toBe("Rimshot Flagship Store");
    expect(f.region).toBe("Metro Manila");
    expect(f.area).toBe("Joint Venture, 2 Sct. Rallos, Diliman, Quezon City");
  });

  it("lists the other 11 stores as partners, each with its region", () => {
    const list = partners();
    expect(list).toHaveLength(storeCount - 1);
    expect(list).toHaveLength(11);
    expect(list.some((s) => s.name === "Rimshot Flagship Store")).toBe(false);
    expect(new Set(list.map((s) => s.region))).toEqual(new Set(["Metro Manila", "Luzon", "Visayas", "Mindanao"]));
  });

  it("opens directions as a Google Maps search for the store's name and address", () => {
    const url = new URL(directionsUrl({ name: "Guitar Player", area: "SM North EDSA, Quezon City" }));
    expect(url.origin + url.pathname).toBe("https://www.google.com/maps/search/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("query")).toBe("Guitar Player, SM North EDSA, Quezon City");
  });
});

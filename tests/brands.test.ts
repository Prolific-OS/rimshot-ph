import { describe, expect, it } from "vitest";
import { products } from "@/data/catalog";
import { brands, type BrandId } from "@/data/brands";
import { resolveBrand, type ResolvedBrand } from "@/lib/brands";

function page(id: BrandId): ResolvedBrand {
  const resolved = resolveBrand(id);
  expect(resolved).toBeTruthy();
  return resolved!;
}

function slugs(resolved: ResolvedBrand) {
  return [
    ...resolved.sections.flatMap((s) => s.steps.map((step) => step.product.slug)),
    ...resolved.sections.flatMap((s) => s.products.map((p) => p.slug)),
  ];
}

describe("brand sizing pages", () => {
  it("opens with Rimshot, Jaguar and Volksticks at the headline pair prices", () => {
    expect(brands.map((b) => b.id)).toEqual(["rimshot", "jaguar", "volksticks"]);
    expect(brands.map((b) => b.pairCents)).toEqual([65000, 35000, 15000]);
    expect(brands.map((b) => b.wood)).toEqual(["High grade hickory", "Hickory", "Maple"]);
  });

  it("orders the Rimshot kit scale as listed, with 5AB Fusion as one size", () => {
    const kit = page("rimshot").sections.find((s) => s.id === "kit")!;
    expect(kit.kind).toBe("scale");
    expect(kit.steps.map((s) => s.label)).toEqual(["7A/7AX", "3A", "5A/5AX", "5AB Fusion", "5B/5BX", "1A", "2B", "ROCK/2BX"]);
    const fusion = kit.steps.find((s) => s.label === "5AB Fusion")!;
    expect(fusion.modes).toHaveLength(1);
    expect(fusion.product.slug).toBe("5ab-fusion-rimshot-drumsticks-hickory");
  });

  it("draws the extended kit models from their variant specs", () => {
    const kit = page("rimshot").sections.find((s) => s.id === "kit")!;
    const ax = kit.steps.find((s) => s.label === "5A/5AX")!;
    expect(ax.modes.map((m) => m.label)).toEqual(["5A", "5AX"]);
    expect(ax.modes[0].spec).toMatchObject({ length: 16, weight: 50 });
    expect(ax.modes[1].spec).toMatchObject({ length: 16.5, weight: 58 });
    expect(ax.modes[1].borrowed).toBe(false);

    const seven = kit.steps.find((s) => s.label === "7A/7AX")!;
    expect(seven.modes.map((m) => m.label)).toEqual(["7A", "7AX"]);
    expect(seven.modes[1].variant.title).toBe("7AX");
    expect(seven.modes[1].variant.spec).toBeUndefined();
    expect(seven.modes[1].spec).toMatchObject({ length: 15.5, weight: 45, diameter: 0.56 });
    expect(kit.steps.find((s) => s.label === "5B/5BX")!.modes[1].spec?.length).toBe(16.5);
  });

  it("orders Psalm sizes and borrows the matching kit spec", () => {
    const print = page("rimshot").sections.find((s) => s.id === "print")!;
    expect(print.kind).toBe("scale");
    expect(print.itemLabel).toBe("Psalm 100:1");
    expect(print.steps.map((s) => s.label)).toEqual(["7A", "5A", "5AX", "5B"]);
    expect(new Set(print.steps.map((s) => s.product.slug))).toEqual(new Set(["psalm"]));
    expect(print.steps.every((s) => s.modes[0].borrowed && s.modes[0].variant.price_cents === 65000)).toBe(true);
    expect(print.steps[0].modes[0].spec).toMatchObject({ diameter: 0.56, length: 15.5, weight: 45 });
    expect(print.steps[2].modes[0].spec).toMatchObject({ length: 16.5, weight: 58 });
    expect(print.steps[1].modes[0].spec).toEqual(page("rimshot").reference);
  });

  it("lists signature, marching, merch and the two kit tools with no size scale", () => {
    const rimshot = page("rimshot");
    const lists = rimshot.sections.filter((s) => s.kind === "list");
    expect(lists.map((s) => s.id)).toEqual(["others", "signature", "marching", "merch"]);
    expect(lists.every((s) => s.steps.length === 0)).toBe(true);

    expect(rimshot.sections.find((s) => s.id === "others")!.products.map((p) => p.name)).toEqual([
      "Cymbal Mallet",
      "Wire Brushes",
    ]);
    expect(rimshot.sections.find((s) => s.id === "signature")!.products.map((p) => p.name)).toEqual([
      "Mar Dizon",
      "Chi Evora",
      "Genson Viloria",
    ]);
    expect(rimshot.sections.find((s) => s.id === "marching")!.products.map((p) => p.name)).toEqual([
      "Battalion",
      "Tenor",
      "Bass Drum Mallet",
    ]);
    expect(rimshot.sections.find((s) => s.id === "merch")!.products.map((p) => p.slug)).toEqual([
      "practice-pad-snare-drum",
      "drumstick-bag",
      "drums-cymbal-cleaner",
    ]);
  });

  it("orders Jaguar and Volksticks 7A, 5A, 5B, 2B with no invented spec", () => {
    for (const [id, slug, cents] of [
      ["jaguar", "jaguar", 35000],
      ["volksticks", "volksticks-maple-drumsticks", 15000],
    ] as const) {
      const sizes = page(id).sections;
      expect(sizes).toHaveLength(1);
      expect(sizes[0].kind).toBe("scale");
      expect(sizes[0].steps.map((s) => s.label)).toEqual(["7A", "5A", "5B", "2B"]);
      for (const step of sizes[0].steps) {
        expect(step.product.slug).toBe(slug);
        expect(step.modes[0].spec).toBeNull();
        expect(step.modes[0].borrowed).toBe(false);
        expect(step.modes[0].variant.price_cents).toBe(cents);
        expect(step.modes[0].variant.title).toBe(step.label);
      }
      expect(page(id).reference).toBeNull();
    }
  });

  it("ends the kit scale on ROCK/2BX, the heaviest, drawn from its own spec", () => {
    const kit = page("rimshot").sections.find((s) => s.id === "kit")!;
    const rock = kit.steps[kit.steps.length - 1];
    expect(rock.product.slug).toBe("rock-2bx-rimshot-drumsticks-hickory");
    expect(rock.modes[0].variant.title).toBe("ROCK");
    expect(rock.modes[0].borrowed).toBe(false);
    expect(rock.modes[0].spec?.weight).toBe(70);
  });

  it("leaves the New Era shirt in the catalog and off the brand pages", () => {
    const shown = (["rimshot", "jaguar", "volksticks"] as const).flatMap((id) => slugs(page(id)));
    expect(shown).not.toContain("new-era-shirt");
    expect(products.some((p) => p.slug === "new-era-shirt" && p.line === "merch")).toBe(true);
  });

  it("returns nothing for an unknown line", () => {
    expect(resolveBrand("rock")).toBeUndefined();
  });
});

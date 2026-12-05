import { describe, expect, it } from "vitest";
import { cartReducer, itemCount, subtotalCents, type CartLine } from "@/lib/cart";
import { peso } from "@/lib/money";
import { profile, radiusAt, PROFILE_POINTS } from "@/lib/stick";
import { products } from "@/data/catalog";
import { marketplaces, socials } from "@/data/site";

const line: Omit<CartLine, "qty"> = {
  variantId: "5a--5a-wood-tip",
  slug: "5a",
  title: "5A",
  variantTitle: "5A Wood Tip",
  priceCents: 65000,
  image: "/x.webp",
};

describe("cart", () => {
  it("adds, merges and totals in centavos", () => {
    let c = cartReducer([], { type: "add", line });
    c = cartReducer(c, { type: "add", line, qty: 2 });
    expect(c).toHaveLength(1);
    expect(itemCount(c)).toBe(3);
    expect(subtotalCents(c)).toBe(195000);
  });
  it("removes a line when qty is set to 0", () => {
    const c = cartReducer([{ ...line, qty: 2 }], { type: "set", variantId: line.variantId, qty: 0 });
    expect(c).toEqual([]);
  });
});

describe("money", () => {
  it("formats whole pesos without decimals", () => {
    expect(peso(65000)).toBe("₱650");
    expect(peso(110000)).toBe("₱1,100");
    expect(peso(12550)).toBe("₱125.50");
  });
});

describe("stick profile", () => {
  const spec = { diameter: 0.58, length: 16, tip: "oval" as const, taper: "medium" as const };
  it("is as wide as the diameter on the shaft and closed at both ends", () => {
    expect(radiusAt(spec, 6)).toBeCloseTo(0.29);
    expect(radiusAt(spec, 0)).toBe(0);
    expect(radiusAt(spec, 16)).toBe(0);
  });
  it("always has the same number of points so sizes can morph", () => {
    expect(profile(spec)).toHaveLength(PROFILE_POINTS + 1);
    expect(profile({ ...spec, length: 17, tip: "barrel" })).toHaveLength(PROFILE_POINTS + 1);
  });
});

describe("third party stores", () => {
  it("lists Shopee, TikTok Shop and Lazada as shops, with socials kept separate", () => {
    expect(marketplaces.map((m) => m.name)).toEqual(["Shopee", "Lazada", "TikTok Shop"]);
    expect(marketplaces.every((m) => m.href.startsWith("https://") && m.icon.startsWith("/brand/"))).toBe(true);
    expect(socials.map((s) => s.label)).toEqual(["Facebook", "Instagram", "TikTok", "YouTube"]);
  });
});

describe("catalog", () => {
  it("has unique slugs and variant ids", () => {
    const slugs = products.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const ids = products.flatMap((p) => p.variants.map((v) => v.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});

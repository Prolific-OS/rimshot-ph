import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { cartReducer, itemCount, subtotalCents, type CartLine } from "@/lib/cart";
import { peso } from "@/lib/money";
import { profile, radiusAt, PROFILE_POINTS } from "@/lib/stick";
import { products } from "@/data/catalog";
import { marketplaces, socials } from "@/data/site";
import { descriptionBlocks, splitStoreCopy } from "@/components/product/ProductBuy";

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
    expect(marketplaces.map((m) => m.name)).toEqual(["Shopee", "TikTok Shop", "Lazada"]);
    expect(marketplaces.every((m) => m.href.startsWith("https://") && m.icon.startsWith("/brand/"))).toBe(true);
    expect(socials.map((s) => s.label)).toEqual(["Facebook", "Instagram", "TikTok", "YouTube"]);
  });
});

const GALLERY_COUNT: Record<string, number> = {
  "5ab-fusion-rimshot-drumsticks-hickory": 2,
  "drums-cymbal-cleaner": 3,
  "rimshot-wire-drum-brushes": 2,
  "cymbal-mallet-drumstick": 3,
  "genson-viloria-signature-sticks": 4,
  "mar-dizon-signature-sticks": 5,
  psalm: 2,
  "1a-rimshot-drumsticks-hickory": 2,
  "drumstick-bag": 4,
  "tenor-marching": 2,
  "practice-pad-snare-drum": 3,
  "bass-drum-mallet-marching": 2,
  "volksticks-maple-drumsticks": 3,
  "rimshot-shirt": 3,
  "new-era-shirt": 6,
  "rock-2bx-rimshot-drumsticks-hickory": 2,
  jaguar: 5,
  "chi-evora-signature-rimshot-drumsticks-hickory": 6,
  "battalion-marching-rimshot-drumsticks-hickory": 4,
  "7a-rimshot-drumsticks-hickory": 5,
  "5b-rimshot-drumsticks-hickory": 6,
  "5a-5ax-rimshot-drumsticks-hickory": 14,
  "3a-rimshot-drumsticks-hickory": 2,
  "2b-rimshot-drumsticks-hickory": 2,
};

describe("catalog", () => {
  it("has unique slugs and variant ids", () => {
    const slugs = products.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    const ids = products.flatMap((p) => p.variants.map((v) => v.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("matches the live store gallery, one photo file per slot", () => {
    expect(products).toHaveLength(Object.keys(GALLERY_COUNT).length);
    for (const p of products) {
      expect(p.media, p.slug).toHaveLength(GALLERY_COUNT[p.slug]);
      for (const m of p.media) {
        expect(m.url.startsWith(`/media/img/store/${p.slug}/`)).toBe(true);
        const file = path.join(process.cwd(), "public", m.url);
        expect(fs.existsSync(file), m.url).toBe(true);
        expect(fs.statSync(file).size).toBeGreaterThan(1000);
      }
      for (const v of p.variants) {
        if (!v.image) continue;
        expect(fs.existsSync(path.join(process.cwd(), "public", v.image)), v.image).toBe(true);
      }
    }
  });

  it("keeps 5B black off the 5A photo and the extended sizes the store prints", () => {
    const fiveB = products.find((p) => p.slug === "5b-rimshot-drumsticks-hickory")!;
    const fiveA = products.find((p) => p.slug === "5a-5ax-rimshot-drumsticks-hickory")!;
    const black = fiveB.variants.find((v) => v.title === "5B Black")!;
    const aBlack = fiveA.variants.find((v) => v.title === "5A Black")!;
    expect(black.image).toContain("/5b-rimshot-drumsticks-hickory/");
    expect(black.image).not.toBe(aBlack.image);
    expect(fiveB.variants.find((v) => v.title === "5BX")!.spec).toMatchObject({ length: 16.5, weight: 66 });
    const seven = products.find((p) => p.slug === "7a-rimshot-drumsticks-hickory")!;
    expect(seven.variants.find((v) => v.title === "7AX")!.spec).toMatchObject({ length: 16 });
  });

  it("keeps the colour names the homepage swatches look up", () => {
    const fiveA = products.find((p) => p.slug === "5a-5ax-rimshot-drumsticks-hickory")!;
    for (const title of ["5A Wood Tip", "5A Black", "5A White", "5A Red", "5A Blue", "5A Green", "5A Purple Pink"]) {
      const v = fiveA.variants.find((x) => x.title === title);
      expect(v?.image, title).toBeTruthy();
    }
  });

  it("uses the store's own words for psalm, the shirts, and the missing shirt", () => {
    const psalm = products.find((p) => p.slug === "psalm")!;
    expect(psalm.description).toContain('Psalm 100:1');
    expect(psalm.description).toContain('"Make a joyful noise unto the Lord."');
    expect(psalm.description).not.toContain("Engraved");
    const era = products.find((p) => p.slug === "new-era-shirt")!;
    expect(era.description).toContain("Limited to a total of 100 shirts only.");
    const shirt = products.find((p) => p.slug === "rimshot-shirt")!;
    expect(shirt.variants.map((v) => v.title)).toEqual(["Small", "Medium", "Large", "XL"]);
    expect(shirt.price_range).toEqual({ min_cents: 45000, max_cents: 45000 });
    expect(shirt.description.startsWith("You get it.")).toBe(true);
  });

  it("splits store copy into paragraphs and bullet lists", () => {
    const blocks = descriptionBlocks(products.find((p) => p.slug === "5ab-fusion-rimshot-drumsticks-hickory")!.description);
    expect(blocks[0]).toEqual({ type: "p", text: "What's between 5A and 5B? Well here's our answer." });
    const list = blocks.find((b) => b.type === "ul");
    expect(list).toEqual({
      type: "ul",
      items: ["Short taper", "Barrel tip", 'Diameter - 0.595" | Length - 16" | Weight - 55g'],
    });
  });

  it("keeps each product's selling lines open and folds the repeated lineup and shipping note", () => {
    const fiveB = products.find((p) => p.slug === "5b-rimshot-drumsticks-hickory")!;
    const { open, tail } = splitStoreCopy(fiveB.description);
    const openText = open.flatMap((b) => (b.type === "p" ? [b.text] : b.items)).join("\n");
    const tailText = tail.flatMap((b) => (b.type === "p" ? [b.text] : b.items)).join("\n");
    expect(openText).toContain("Moderately heavy and mostly used on loud genres.");
    expect(openText).toContain("All-around Oval tips");
    expect(openText).not.toContain("bubble wrap");
    expect(tailText).toContain("complete line-up");
    expect(tailText).toContain("7A - 3A - 5A - 5B");
    expect(tailText).toContain("do not use bubble wrap");
    const psalm = splitStoreCopy(products.find((p) => p.slug === "psalm")!.description);
    expect(psalm.tail).toEqual([]);
    expect(psalm.open.map((b) => (b.type === "p" ? b.text : ""))).toContain('Psalm 100:1');
  });
});

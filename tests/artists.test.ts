import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { products } from "@/data/catalog";
import { artists } from "@/data/site";

const STAFF_PHOTOS = [
  "artist-chi-poster",
  "artist-genson-poster",
  "artist-mar-dizon",
  "artist-aldreen-alcantara",
  "artist-pat-sarabia",
  "artist-tobi",
  "artist-karmi-santiago",
  "artist-tim-dadivas",
  "artist-tubero",
  "artist-bea-lao",
  "artist-patrick-anchinges",
  "artist-franklin-benitez",
  "artist-marc-lester-faraon",
  "artist-bobby-padilla",
  "artist-hannah-jabla",
  "artist-allen-calixto",
  "artist-otep-concepcion",
  "artist-reyrey-perez-jr",
  "artist-live-green",
];

describe("artists", () => {
  it("keeps a photo on disk for every person, including the staff posters", () => {
    const photos = artists.map((a) => a.photo);
    expect(new Set(photos).size).toBe(photos.length);
    expect(new Set(artists.map((a) => a.name)).size).toBe(artists.length);
    for (const photo of [...photos, ...STAFF_PHOTOS]) {
      const file = path.join(process.cwd(), "public/media/img", `${photo}.webp`);
      expect(existsSync(file), photo).toBe(true);
    }
    for (const photo of STAFF_PHOTOS) expect(photos).toContain(photo);
  });

  it("only opens a card onto a real product", () => {
    const slugs = new Set(products.map((p) => p.slug));
    const linked = Object.fromEntries(
      artists.flatMap((a) => (a.product ? [[a.name, a.product] as const] : [])),
    );
    expect(linked["Chi Evora"]).toBe("chi-evora-signature-rimshot-drumsticks-hickory");
    expect(linked["Genson Viloria"]).toBe("genson-viloria-signature-sticks");
    expect(linked["Mar Dizon"]).toBe("mar-dizon-signature-sticks");
    expect(linked["Karmi Santiago"]).toBe("5a-5ax-rimshot-drumsticks-hickory");
    expect(linked["Tim Dadivas"]).toBe("3a-rimshot-drumsticks-hickory");
    expect(linked["Bea Lao"]).toBe("5b-rimshot-drumsticks-hickory");
    for (const slug of Object.values(linked)) expect(slugs.has(slug)).toBe(true);
  });
});

/**
 * Rimshot catalog. Prices, option names, descriptions, and photos match
 * rimshot.ph as published on 2026-12-05. Descriptions keep the store's own
 * wording. Photos are the store gallery, in the store's order, saved as WebP.
 * Shaped like an open_carts Storefront API product (slug, title, price_range in
 * centavos, options, variants, media) so lib/commerce.ts can switch to
 * OpenCart.products.list() without touching the UI.
 */
import type { StickSpec } from "@/lib/stick";

export type Line = "hickory" | "signature" | "marching" | "budget" | "gear" | "merch";

export interface Variant {
  id: string;
  title: string;
  price_cents: number;
  in_stock: boolean;
  /** image shown when this variant is picked */
  image?: string;
  /** spec override, e.g. the longer X sizes */
  spec?: Partial<StickSpec> & { weight?: number };
}

export interface Product {
  slug: string;
  title: string;
  /** short name for cards and the size finder */
  name: string;
  line: Line;
  price_range: { min_cents: number; max_cents: number };
  in_stock: boolean;
  options: Array<{ name: string; values: string[] }>;
  variants: Variant[];
  media: Array<{ url: string; alt: string }>;
  /** the store's own description, one block per line; lines starting with • are bullets */
  description: string;
  wood?: "Hickory" | "Maple";
  spec?: StickSpec & { weight?: number };
  /** what the store says each size is for */
  uses?: string;
  artist?: string;
  shopee?: boolean;
}

function v(slug: string, title: string, price: number, extra: Partial<Variant> = {}): Variant {
  return {
    id: `${slug}--${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
    title,
    price_cents: price * 100,
    in_stock: true,
    ...extra,
  };
}

function product(p: Omit<Product, "price_range" | "in_stock">): Product {
  const prices = p.variants.map((x) => x.price_cents);
  return {
    ...p,
    price_range: { min_cents: Math.min(...prices), max_cents: Math.max(...prices) },
    in_stock: p.variants.some((x) => x.in_stock),
  };
}

export const products: Product[] = [
  product({
    slug: "5a-5ax-rimshot-drumsticks-hickory",
    title: "5A 5AX Rimshot Drumsticks Hickory",
    name: "5A / 5AX",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.58, length: 16, tip: "oval", taper: "medium", weight: 50 },
    uses: "The most used stick size. Moderately heavy, very balanced, played in almost any genre.",
    description: "The number one most used stick size! Used in almost any genre. Moderately heavy, very balanced feel.\n5A specs:\n• All-around oval tips\n• Diameter - 0.580\" | Length - 16\" | Weight - 50g\n5AX specs: (Extended version, half-inch longer)\n• All-around oval tips\n• Diameter - 0.580\" | Length - 16.5\" | Weight - 58g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Style", values: ["5A Wood Tip", "5A natural wood finish (no lacquer)", "5A Nylon Tip", "5AX", "5AX natural wood finish (no lacquer)", "5A Blue", "5A Green", "5A Red", "5A White", "5A Black", "5A Purple Pink"] }],
    variants: [
      v("5a", "5A Wood Tip", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/01.webp" }),
      v("5a", "5A natural wood finish (no lacquer)", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/13.webp" }),
      v("5a", "5A Nylon Tip", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/08.webp" }),
      v("5a", "5AX", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/09.webp", spec: { length: 16.5, weight: 58 } }),
      v("5a", "5AX natural wood finish (no lacquer)", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/14.webp", spec: { length: 16.5, weight: 58 } }),
      v("5a", "5A Blue", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/04.webp" }),
      v("5a", "5A Green", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/05.webp" }),
      v("5a", "5A Red", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/06.webp" }),
      v("5a", "5A White", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/07.webp" }),
      v("5a", "5A Black", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/10.webp" }),
      v("5a", "5A Purple Pink", 650, { image: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/12.webp" }),
    ],
    media: [
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/01.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/02.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 2" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/03.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 3" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/04.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 4" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/05.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 5" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/06.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 6" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/07.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 7" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/08.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 8" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/09.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 9" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/10.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 10" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/11.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 11" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/12.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 12" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/13.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 13" },
      { url: "/media/img/store/5a-5ax-rimshot-drumsticks-hickory/14.webp", alt: "5A 5AX Rimshot Drumsticks Hickory photo 14" },
    ],
    shopee: true,
  }),
  product({
    slug: "7a-rimshot-drumsticks-hickory",
    title: "7A 7AX Rimshot Drumsticks Hickory",
    name: "7A / 7AX",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.56, length: 15.5, tip: "oval", taper: "medium", weight: 45 },
    uses: "For low volume and dynamics: jazz, church, and kids. The go-to if you like light sticks.",
    description: "Ideal for music that require low volume or dynamics such as Jazz or church use. Also perfect for kids! If you prefer light sticks, this is your go-to.\n• All-around oval tips\n• Diameter - 0.560\" | Length - 15.5\" | Weight - 45g\n7AX also available - Extended version, half inch longer\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 1A - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Style", values: ["7A", "7A natural wood finish (no lacquer)", "7AX", "7AX natural wood finish (no lacquer)", "7A nylon tip"] }],
    variants: [
      v("7a", "7A", 650, { image: "/media/img/store/7a-rimshot-drumsticks-hickory/01.webp" }),
      v("7a", "7A natural wood finish (no lacquer)", 650, { image: "/media/img/store/7a-rimshot-drumsticks-hickory/04.webp" }),
      v("7a", "7AX", 650, { image: "/media/img/store/7a-rimshot-drumsticks-hickory/02.webp", spec: { length: 16 } }),
      v("7a", "7AX natural wood finish (no lacquer)", 650, { image: "/media/img/store/7a-rimshot-drumsticks-hickory/05.webp", spec: { length: 16 } }),
      v("7a", "7A nylon tip", 650, { image: "/media/img/store/7a-rimshot-drumsticks-hickory/03.webp" }),
    ],
    media: [
      { url: "/media/img/store/7a-rimshot-drumsticks-hickory/01.webp", alt: "7A 7AX Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/7a-rimshot-drumsticks-hickory/02.webp", alt: "7A 7AX Rimshot Drumsticks Hickory photo 2" },
      { url: "/media/img/store/7a-rimshot-drumsticks-hickory/03.webp", alt: "7A 7AX Rimshot Drumsticks Hickory photo 3" },
      { url: "/media/img/store/7a-rimshot-drumsticks-hickory/04.webp", alt: "7A 7AX Rimshot Drumsticks Hickory photo 4" },
      { url: "/media/img/store/7a-rimshot-drumsticks-hickory/05.webp", alt: "7A 7AX Rimshot Drumsticks Hickory photo 5" },
    ],
    shopee: true,
  }),
  product({
    slug: "5b-rimshot-drumsticks-hickory",
    title: "5B 5BX Rimshot Drumsticks Hickory",
    name: "5B / 5BX",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.605, length: 16, tip: "oval", taper: "medium", weight: 60 },
    uses: "Moderately heavy, made for loud genres. Can take a lot of rimshots.",
    description: "Moderately heavy and mostly used on loud genres. One of the most commonly used drumsticks. Can totally take a lot of rimshots!\n5B specs:\n• All-around Oval tips\n• Diameter - 0.605\" | Length - 16\" | Weight - 60g\n5BX specs: (Extended version, half-inch longer)\n• All-around Oval tips\n• Length - 16.5\" | Weight - 66g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Style", values: ["5B Wood Tip", "5B natural wood finish (no lacquer)", "5B Nylon Tip", "5BX", "5B Black"] }],
    variants: [
      v("5b", "5B Wood Tip", 650, { image: "/media/img/store/5b-rimshot-drumsticks-hickory/02.webp" }),
      v("5b", "5B natural wood finish (no lacquer)", 650, { image: "/media/img/store/5b-rimshot-drumsticks-hickory/05.webp" }),
      v("5b", "5B Nylon Tip", 650, { image: "/media/img/store/5b-rimshot-drumsticks-hickory/03.webp" }),
      v("5b", "5BX", 650, { image: "/media/img/store/5b-rimshot-drumsticks-hickory/04.webp", spec: { length: 16.5, weight: 66 } }),
      v("5b", "5B Black", 650, { image: "/media/img/store/5b-rimshot-drumsticks-hickory/06.webp" }),
    ],
    media: [
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/01.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/02.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 2" },
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/03.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 3" },
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/04.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 4" },
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/05.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 5" },
      { url: "/media/img/store/5b-rimshot-drumsticks-hickory/06.webp", alt: "5B 5BX Rimshot Drumsticks Hickory photo 6" },
    ],
    shopee: true,
  }),
  product({
    slug: "5ab-fusion-rimshot-drumsticks-hickory",
    title: "5AB Fusion Rimshot Drumsticks Hickory",
    name: "5AB Fusion",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.595, length: 16, tip: "barrel", taper: "short", weight: 55 },
    uses: "Between a 5A and a 5B. Made to be the all-around size.",
    description: "What's between 5A and 5B? Well here's our answer.\nIntroducing the 5AB Fusion drumsticks.\nPrecisely made to be the ultimate all-around stick size.\n• Short taper\n• Barrel tip\n• Diameter - 0.595\" | Length - 16\" | Weight - 55g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["5AB"] }],
    variants: [
      v("5ab", "5AB", 650),
    ],
    media: [
      { url: "/media/img/store/5ab-fusion-rimshot-drumsticks-hickory/01.webp", alt: "5AB Fusion Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/5ab-fusion-rimshot-drumsticks-hickory/02.webp", alt: "5AB Fusion Rimshot Drumsticks Hickory photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "3a-rimshot-drumsticks-hickory",
    title: "3A Rimshot Drumsticks Hickory",
    name: "3A",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.58, length: 16, tip: "round", taper: "medium", weight: 50 },
    uses: "Light to medium volume. The round tips suit e-drums.",
    description: "In between of being light and heavy. Sometimes named \"Fusion\" sticks by others. Suitable for light to medium volume music. Those round tips are also ideal for e-drums!\n• Round tips\n• Diameter - 0.580\" | Length - 16\" | Weight - 50g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["3A"] }],
    variants: [
      v("3a", "3A", 650),
    ],
    media: [
      { url: "/media/img/store/3a-rimshot-drumsticks-hickory/01.webp", alt: "3A Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/3a-rimshot-drumsticks-hickory/02.webp", alt: "3A Rimshot Drumsticks Hickory photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "1a-rimshot-drumsticks-hickory",
    title: "1A Rimshot Drumsticks Hickory",
    name: "1A",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.61, length: 16.5, tip: "oval", taper: "medium", weight: 55 },
    uses: "The next size after 5B, extra long. All-around use.",
    description: "The next size after 5B but not a 2B, moderately heavy and extra long sticks. All around use!\n• All-around oval tips\n• Diameter - 0.610\" | Length - 16.5\" | Weight - 55g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 1A - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "1A", values: ["Lacquer finish", "Natural wood finish (no lacquer)"] }],
    variants: [
      v("1a", "Lacquer finish", 650, { image: "/media/img/store/1a-rimshot-drumsticks-hickory/01.webp" }),
      v("1a", "Natural wood finish (no lacquer)", 650, { image: "/media/img/store/1a-rimshot-drumsticks-hickory/02.webp" }),
    ],
    media: [
      { url: "/media/img/store/1a-rimshot-drumsticks-hickory/01.webp", alt: "1A Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/1a-rimshot-drumsticks-hickory/02.webp", alt: "1A Rimshot Drumsticks Hickory photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "2b-rimshot-drumsticks-hickory",
    title: "2B Rimshot Drumsticks Hickory",
    name: "2B",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.63, length: 16.3, tip: "oval", taper: "medium", weight: 65 },
    uses: "Heavy, but not so heavy that playing gets tiring. Heavy hitters' pick.",
    description: "Heavy sticks, but not too heavy for your playing to be tiring. A lot of heavy hitters rejoice for this!\n• All-around Oval tips\n• Diameter - 0.630\" | Length - 16.3\" | Weight - 65g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["2B"] }],
    variants: [
      v("2b", "2B", 650),
    ],
    media: [
      { url: "/media/img/store/2b-rimshot-drumsticks-hickory/01.webp", alt: "2B Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/2b-rimshot-drumsticks-hickory/02.webp", alt: "2B Rimshot Drumsticks Hickory photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "rock-2bx-rimshot-drumsticks-hickory",
    title: "ROCK (2BX) Rimshot Drumsticks Hickory",
    name: "ROCK 2BX",
    line: "hickory",
    wood: "Hickory",
    spec: { diameter: 0.63, length: 16.5, tip: "oval", taper: "medium", weight: 70 },
    uses: "For power: rock, metal, field and marching. A longer 2B.",
    description: "The ultimate drumsticks for power, mostly used by Rock/Metal/Field/Marching drummers. Based on the 2B, made just a bit longer. This will handle a lot of rimshots for sure!\n• All-around oval tips\n• Diameter - 0.630\" | Length - 16.5\" | Weight - 70g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["ROCK"] }],
    variants: [
      v("rock", "ROCK", 650),
    ],
    media: [
      { url: "/media/img/store/rock-2bx-rimshot-drumsticks-hickory/01.webp", alt: "ROCK (2BX) Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/rock-2bx-rimshot-drumsticks-hickory/02.webp", alt: "ROCK (2BX) Rimshot Drumsticks Hickory photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "psalm",
    title: "Psalm 7A 5A 5B Rimshot Drumsticks",
    name: "Psalm",
    line: "hickory",
    wood: "Hickory",
    description: "Psalm 100:1\n\"Make a joyful noise unto the Lord.\"\nLimited stocks 1,001 pairs only.\nMade with high grade Hickory",
    options: [{ name: "Size", values: ["7A", "5A", "5AX", "5B"] }],
    variants: [
      v("psalm", "7A", 650),
      v("psalm", "5A", 650),
      v("psalm", "5AX", 650),
      v("psalm", "5B", 650),
    ],
    media: [
      { url: "/media/img/store/psalm/01.webp", alt: "Psalm 7A 5A 5B Rimshot Drumsticks photo 1" },
      { url: "/media/img/store/psalm/02.webp", alt: "Psalm 7A 5A 5B Rimshot Drumsticks photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "chi-evora-signature-rimshot-drumsticks-hickory",
    title: "Chi Evora Signature Sticks",
    name: "Chi Evora",
    line: "signature",
    wood: "Hickory",
    artist: "Chi Evora",
    spec: { diameter: 0.65, length: 16.5, tip: "oval", taper: "medium", weight: 75 },
    uses: "Heavy: like a beefed-up 2B, but longer.",
    description: "Heavy sticks! It's like a beefed-up 2B, but way longer.\nRenowned drummer Chi Evora (former Slapshock) currently plays as a church drummer.\n• Oval tip\n• Diameter - 0.650\" | Length - 16.5\" | Weight - 75g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [
      v("chi", "Signature", 650),
    ],
    media: [
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/01.webp", alt: "Chi Evora Signature Sticks photo 1" },
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/02.webp", alt: "Chi Evora Signature Sticks photo 2" },
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/03.webp", alt: "Chi Evora Signature Sticks photo 3" },
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/04.webp", alt: "Chi Evora Signature Sticks photo 4" },
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/05.webp", alt: "Chi Evora Signature Sticks photo 5" },
      { url: "/media/img/store/chi-evora-signature-rimshot-drumsticks-hickory/06.webp", alt: "Chi Evora Signature Sticks photo 6" },
    ],
    shopee: true,
  }),
  product({
    slug: "genson-viloria-signature-sticks",
    title: "Genson Viloria \"Ghost Stixx\" Signature Sticks",
    name: "Genson Viloria",
    line: "signature",
    wood: "Hickory",
    artist: "Genson Viloria",
    spec: { diameter: 0.59, length: 16.5, tip: "oval", taper: "short", weight: 55 },
    uses: "Based on the 5A, made way longer.",
    description: "Based on the 5A but made way longer. Designed by Sunkissed Lola's Genson Viloria AKA \"Ghost Stixx\"\n• Short taper\n• All-around oval tips\n• Diameter - 0.590\" | Length - 16.5\" | Weight - 55g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [
      v("genson", "Signature", 650),
    ],
    media: [
      { url: "/media/img/store/genson-viloria-signature-sticks/01.webp", alt: "Genson Viloria \"Ghost Stixx\" Signature Sticks photo 1" },
      { url: "/media/img/store/genson-viloria-signature-sticks/02.webp", alt: "Genson Viloria \"Ghost Stixx\" Signature Sticks photo 2" },
      { url: "/media/img/store/genson-viloria-signature-sticks/03.webp", alt: "Genson Viloria \"Ghost Stixx\" Signature Sticks photo 3" },
      { url: "/media/img/store/genson-viloria-signature-sticks/04.webp", alt: "Genson Viloria \"Ghost Stixx\" Signature Sticks photo 4" },
    ],
    shopee: true,
  }),
  product({
    slug: "mar-dizon-signature-sticks",
    title: "Mar Dizon Signature Sticks",
    name: "Mar Dizon",
    line: "signature",
    wood: "Hickory",
    artist: "Mar Dizon",
    spec: { diameter: 0.59, length: 16.3, tip: "barrel", taper: "short", weight: 55 },
    uses: "Between a 5A and a 5B. Very versatile.",
    description: "Between the feeling of a 5A and a 5B—very versatile, truly an all-around stick. Designed by the legendary Mar Dizon.\n• Barrel tip\n• Short taper\n• Diameter - 0.590\" | Length - 16.3\" | Weight - 55g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - Mar Dizon - 5B - 1A - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [
      v("mar", "Signature", 650),
    ],
    media: [
      { url: "/media/img/store/mar-dizon-signature-sticks/01.webp", alt: "Mar Dizon Signature Sticks photo 1" },
      { url: "/media/img/store/mar-dizon-signature-sticks/02.webp", alt: "Mar Dizon Signature Sticks photo 2" },
      { url: "/media/img/store/mar-dizon-signature-sticks/03.webp", alt: "Mar Dizon Signature Sticks photo 3" },
      { url: "/media/img/store/mar-dizon-signature-sticks/04.webp", alt: "Mar Dizon Signature Sticks photo 4" },
      { url: "/media/img/store/mar-dizon-signature-sticks/05.webp", alt: "Mar Dizon Signature Sticks photo 5" },
    ],
    shopee: true,
  }),
  product({
    slug: "battalion-marching-rimshot-drumsticks-hickory",
    title: "Battalion Marching Rimshot Drumsticks Hickory",
    name: "Battalion",
    line: "marching",
    wood: "Hickory",
    spec: { diameter: 0.7, length: 17, tip: "barrel", taper: "medium", weight: 85 },
    uses: "Field and marching snare. Loved by colleges, universities and snare soloists.",
    description: "Long, thick, and heavy. We made this for Field/Marching Drummers in mind for the ultimate power and volume they need. Loved by colleges & universities.\nAlso loved by snare soloists, and by drum kit drummers for practice pad.\n• Barrel tips\n• Diameter - 0.700\" | Length - 17\" | Weight - 85g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Color", values: ["White coated", "Natural wood"] }],
    variants: [
      v("battalion", "White coated", 1100, { image: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/03.webp" }),
      v("battalion", "Natural wood", 1100, { image: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/04.webp" }),
    ],
    media: [
      { url: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/01.webp", alt: "Battalion Marching Rimshot Drumsticks Hickory photo 1" },
      { url: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/02.webp", alt: "Battalion Marching Rimshot Drumsticks Hickory photo 2" },
      { url: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/03.webp", alt: "Battalion Marching Rimshot Drumsticks Hickory photo 3" },
      { url: "/media/img/store/battalion-marching-rimshot-drumsticks-hickory/04.webp", alt: "Battalion Marching Rimshot Drumsticks Hickory photo 4" },
    ],
    shopee: true,
  }),
  product({
    slug: "tenor-marching",
    title: "Tenor Multi Tom Field Marching",
    name: "Tenor",
    line: "marching",
    wood: "Hickory",
    spec: { diameter: 0.655, length: 17, tip: "barrel", taper: "medium", weight: 79 },
    uses: "Long and heavy, for multi tom (tenor) players and field snare.",
    description: "Long & heavy, made for percussionists who play the multi tom (tenor) drums!\nAlso loved by field/marching snare drummers (colleges & universities).\n• Barrel tip\n• Diameter - 0.655\" | Length - 17\" | Weight - 79g\nMade from high grade Hickory\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nFor your reference, our complete line-up from Light to Heavy:\n7A - 3A - 5A - 5B - 2B - ROCK - Chi Evora - TENOR - Battalion Marching\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Tenor"] }],
    variants: [
      v("tenor", "Tenor", 790),
    ],
    media: [
      { url: "/media/img/store/tenor-marching/01.webp", alt: "Tenor Multi Tom Field Marching photo 1" },
      { url: "/media/img/store/tenor-marching/02.webp", alt: "Tenor Multi Tom Field Marching photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "bass-drum-mallet-marching",
    title: "Bass Drum Mallet Marching",
    name: "Bass Drum Mallet",
    line: "marching",
    wood: "Maple",
    description: "Long, thick, and heavy. We made this for Marching Bass Drummers in mind for the ultimate power and volume they need.\n• Diameter - 0.800\" | Length - 16\"\nMade from Maple.\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Mallet"] }],
    variants: [
      v("bassmallet", "Mallet", 160),
    ],
    media: [
      { url: "/media/img/store/bass-drum-mallet-marching/01.webp", alt: "Bass Drum Mallet Marching photo 1" },
      { url: "/media/img/store/bass-drum-mallet-marching/02.webp", alt: "Bass Drum Mallet Marching photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "volksticks-maple-drumsticks",
    title: "Volksticks Maple Drumsticks",
    name: "Volksticks",
    line: "budget",
    wood: "Maple",
    description: "Introducing Volksticks\n\"Drumsticks for the people.\"\nBalanced and budget-friendly sticks made from Maple wood.\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand.",
    options: [{ name: "Style", values: ["7A", "5A", "5B", "2B"] }],
    variants: [
      v("volk", "7A", 150),
      v("volk", "5A", 150),
      v("volk", "5B", 150),
      v("volk", "2B", 150),
    ],
    media: [
      { url: "/media/img/store/volksticks-maple-drumsticks/01.webp", alt: "Volksticks Maple Drumsticks photo 1" },
      { url: "/media/img/store/volksticks-maple-drumsticks/02.webp", alt: "Volksticks Maple Drumsticks photo 2" },
      { url: "/media/img/store/volksticks-maple-drumsticks/03.webp", alt: "Volksticks Maple Drumsticks photo 3" },
    ],
    shopee: true,
  }),
  product({
    slug: "jaguar",
    title: "Jaguar Hickory Drumsticks",
    name: "Jaguar",
    line: "budget",
    wood: "Hickory",
    description: "Balanced and budget-friendly sticks made from Hickory for the value minded drummer.\nDon't mind the price, these sticks can still be used for professional applications.\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand.",
    options: [{ name: "Style", values: ["7A", "5A", "5B", "2B"] }],
    variants: [
      v("jaguar", "7A", 350, { image: "/media/img/store/jaguar/04.webp" }),
      v("jaguar", "5A", 350, { image: "/media/img/store/jaguar/02.webp" }),
      v("jaguar", "5B", 350, { image: "/media/img/store/jaguar/03.webp" }),
      v("jaguar", "2B", 350, { image: "/media/img/store/jaguar/05.webp" }),
    ],
    media: [
      { url: "/media/img/store/jaguar/01.webp", alt: "Jaguar Hickory Drumsticks photo 1" },
      { url: "/media/img/store/jaguar/02.webp", alt: "Jaguar Hickory Drumsticks photo 2" },
      { url: "/media/img/store/jaguar/03.webp", alt: "Jaguar Hickory Drumsticks photo 3" },
      { url: "/media/img/store/jaguar/04.webp", alt: "Jaguar Hickory Drumsticks photo 4" },
      { url: "/media/img/store/jaguar/05.webp", alt: "Jaguar Hickory Drumsticks photo 5" },
    ],
    shopee: true,
  }),
  product({
    slug: "practice-pad-snare-drum",
    title: "Practice Pad Snare Drum",
    name: "Practice Pad",
    line: "gear",
    description: "The ultimate practice pad is here!\n• Top pad is real feel (snare-like)\n• 10\" diameter\nHeavy and premium feels.\nManufactured by Rimshot Drumsticks\nThe Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["10 inch"] }],
    variants: [
      v("pad", "10 inch", 950),
    ],
    media: [
      { url: "/media/img/store/practice-pad-snare-drum/01.webp", alt: "Practice Pad Snare Drum photo 1" },
      { url: "/media/img/store/practice-pad-snare-drum/02.webp", alt: "Practice Pad Snare Drum photo 2" },
      { url: "/media/img/store/practice-pad-snare-drum/03.webp", alt: "Practice Pad Snare Drum photo 3" },
    ],
    shopee: true,
  }),
  product({
    slug: "drumstick-bag",
    title: "Rimshot Drumstick Bag",
    name: "Drumstick Bag",
    line: "gear",
    description: "• Padded all around\n• Water resistant\n• Premium feels\nComfortably fits 12 pairs of drumsticks\nWith enough pockets inside AND outside for your drum keys, in-ears, and more.\nManufactured by Rimshot Drumsticks\nThe Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Bag"] }],
    variants: [
      v("bag", "Bag", 850),
    ],
    media: [
      { url: "/media/img/store/drumstick-bag/01.webp", alt: "Rimshot Drumstick Bag photo 1" },
      { url: "/media/img/store/drumstick-bag/02.webp", alt: "Rimshot Drumstick Bag photo 2" },
      { url: "/media/img/store/drumstick-bag/03.webp", alt: "Rimshot Drumstick Bag photo 3" },
      { url: "/media/img/store/drumstick-bag/04.webp", alt: "Rimshot Drumstick Bag photo 4" },
    ],
    shopee: true,
  }),
  product({
    slug: "rimshot-wire-drum-brushes",
    title: "Rimshot Wire Drum Brushes",
    name: "Wire Brushes",
    line: "gear",
    description: "A standard steel wire brushes for the drum kit—wood grips and light gauge wires for that ideal swish sound.\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Brushes"] }],
    variants: [
      v("brushes", "Brushes", 750),
    ],
    media: [
      { url: "/media/img/store/rimshot-wire-drum-brushes/01.webp", alt: "Rimshot Wire Drum Brushes photo 1" },
      { url: "/media/img/store/rimshot-wire-drum-brushes/02.webp", alt: "Rimshot Wire Drum Brushes photo 2" },
    ],
    shopee: true,
  }),
  product({
    slug: "cymbal-mallet-drumstick",
    title: "Mallet Drumstick",
    name: "Cymbal Mallet",
    line: "gear",
    description: "Based on the 5A. A multi-purpose mallet, can be used on cymbals and timpani.\nManufactured by Rimshot Drumsticks—the Philippines' NO.1 drumstick brand\nNOTE: To help save the environment, we do not use bubble wrap. Our drumsticks are not fragile items. If any problem arise due to shipping, don't hesitate to contact us.",
    options: [{ name: "Model", values: ["Mallet"] }],
    variants: [
      v("mallet", "Mallet", 650),
    ],
    media: [
      { url: "/media/img/store/cymbal-mallet-drumstick/01.webp", alt: "Mallet Drumstick photo 1" },
      { url: "/media/img/store/cymbal-mallet-drumstick/02.webp", alt: "Mallet Drumstick photo 2" },
      { url: "/media/img/store/cymbal-mallet-drumstick/03.webp", alt: "Mallet Drumstick photo 3" },
    ],
    shopee: true,
  }),
  product({
    slug: "drums-cymbal-cleaner",
    title: "Drums & Cymbal Cleaner",
    name: "Drum & Cymbal Cleaner",
    line: "gear",
    description: "An oil based solution made to clean your drums, hardware, cymbals, and to lubricate your pedals\nYou can apply it to your whole drum kit, including drum heads to remove stick marks\nRemoves dirt, and tries to restore your whole drum set to look as new\nMade by the Philippines' NO.1 drumstick brand—RIMSHOT\n100 ml spray bottle",
    options: [{ name: "Model", values: ["Cleaner"] }],
    variants: [
      v("cleaner", "Cleaner", 400),
    ],
    media: [
      { url: "/media/img/store/drums-cymbal-cleaner/01.webp", alt: "Drums & Cymbal Cleaner photo 1" },
      { url: "/media/img/store/drums-cymbal-cleaner/02.webp", alt: "Drums & Cymbal Cleaner photo 2" },
      { url: "/media/img/store/drums-cymbal-cleaner/03.webp", alt: "Drums & Cymbal Cleaner photo 3" },
    ],
    shopee: true,
  }),
  product({
    slug: "new-era-shirt",
    title: "Rimshot Lifestyle NEW ERA Shirt",
    name: "New Era Shirt",
    line: "merch",
    description: "The Rimshot Lifestyle collection is a clothing brand that captures the spirit of streetwear by merging bold designs with comfort and versatility in mind.\nNEW ERA SHIRT\n• Unisex\n• Oversized fit\n• Cool to wear\n• Smooth fabric with the look of cotton\nLimited to a total of 100 shirts only.",
    options: [{ name: "Size", values: ["Small", "Medium", "Large", "XL"] }],
    variants: [
      v("newera", "Small", 450),
      v("newera", "Medium", 450),
      v("newera", "Large", 450),
      v("newera", "XL", 450),
    ],
    media: [
      { url: "/media/img/store/new-era-shirt/01.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 1" },
      { url: "/media/img/store/new-era-shirt/02.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 2" },
      { url: "/media/img/store/new-era-shirt/03.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 3" },
      { url: "/media/img/store/new-era-shirt/04.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 4" },
      { url: "/media/img/store/new-era-shirt/05.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 5" },
      { url: "/media/img/store/new-era-shirt/06.webp", alt: "Rimshot Lifestyle NEW ERA Shirt photo 6" },
    ],
  }),
  product({
    slug: "rimshot-shirt",
    title: "Rimshot Shirt",
    name: "Rimshot Shirt",
    line: "merch",
    description: "You get it. Plain and simple, yet most effective.\n• Unisex\n• Oversized fit\n• Cool to wear\n• Smooth fabric with the look of cotton",
    options: [{ name: "Size", values: ["Small", "Medium", "Large", "XL"] }],
    variants: [
      v("shirt", "Small", 450),
      v("shirt", "Medium", 450),
      v("shirt", "Large", 450),
      v("shirt", "XL", 450),
    ],
    media: [
      { url: "/media/img/store/rimshot-shirt/01.webp", alt: "Rimshot Shirt photo 1" },
      { url: "/media/img/store/rimshot-shirt/02.webp", alt: "Rimshot Shirt photo 2" },
      { url: "/media/img/store/rimshot-shirt/03.webp", alt: "Rimshot Shirt photo 3" },
    ],
  }),
];

/**
 * Most popular first: Shopee's "Top products" for rimshotph (Volksticks, Jaguar,
 * 5A, Psalm, 5B, 7A), then the two leading "Recommended" items. Read 2026-12-02.
 */
export const popular = [
  "volksticks-maple-drumsticks",
  "jaguar",
  "5a-5ax-rimshot-drumsticks-hickory",
  "psalm",
  "5b-rimshot-drumsticks-hickory",
  "7a-rimshot-drumsticks-hickory",
  "battalion-marching-rimshot-drumsticks-hickory",
  "practice-pad-snare-drum",
];

export const lines: Array<{ id: Line; label: string }> = [
  { id: "hickory", label: "High grade hickory" },
  { id: "signature", label: "Signature sticks" },
  { id: "marching", label: "Marching" },
  { id: "budget", label: "Volksticks & Jaguar" },
  { id: "gear", label: "Gear" },
  { id: "merch", label: "Merch" },
];

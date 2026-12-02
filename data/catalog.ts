/**
 * Rimshot catalog, copied from rimshot.ph (prices, specs, product copy) on 2026-12-02.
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
  /** the store's own description */
  description: string;
  wood?: "Hickory" | "Maple";
  spec?: StickSpec & { weight?: number };
  /** what the store says each size is for */
  uses?: string;
  artist?: string;
  shopee?: boolean;
}

const img = (name: string) => `/media/img/${name}.webp`;

function v(slug: string, title: string, price: number, extra: Partial<Variant> = {}): Variant {
  return {
    id: `${slug}--${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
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
    description:
      "The number one most used stick size! Used in almost any genre. Moderately heavy, very balanced feel. 5AX is the extended version, half an inch longer.",
    options: [{ name: "Model", values: ["5A Wood Tip", "5A Natural", "5A Nylon Tip", "5AX", "5AX Natural", "5A Blue", "5A Green", "5A Red", "5A White", "5A Black", "5A Purple Pink"] }],
    variants: [
      v("5a", "5A Wood Tip", 650, { image: img("5a") }),
      v("5a", "5A Natural", 650, { image: img("5a-cover") }),
      v("5a", "5A Nylon Tip", 650, { image: img("5a-nylon") }),
      v("5a", "5AX", 650, { image: img("5a"), spec: { length: 16.5, weight: 58 } }),
      v("5a", "5AX Natural", 650, { image: img("5a-cover"), spec: { length: 16.5, weight: 58 } }),
      v("5a", "5A Blue", 650, { image: img("5a-blue") }),
      v("5a", "5A Green", 650, { image: img("5a-green") }),
      v("5a", "5A Red", 650, { image: img("5a-red") }),
      v("5a", "5A White", 650, { image: img("5a-white") }),
      v("5a", "5A Black", 650, { image: img("5a-black") }),
      v("5a", "5A Purple Pink", 650, { image: img("5a-pink") }),
    ],
    media: [
      { url: img("5a"), alt: "Pair of Rimshot 5A hickory drumsticks on black" },
      { url: img("5a-colors"), alt: "Rimshot 5A sticks in green, blue, red and white" },
      { url: img("5a-nylon"), alt: "Rimshot 5A nylon tip drumsticks" },
      { url: img("5a-cover"), alt: "Rimshot 5A sticks with the black sleeve" },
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
    description:
      "Ideal for music that requires low volume or dynamics such as jazz or church use. Also perfect for kids! If you prefer light sticks, this is your go-to. 7AX is the extended version.",
    options: [{ name: "Model", values: ["7A", "7A Natural", "7AX", "7AX Natural", "7A Nylon Tip"] }],
    variants: [
      v("7a", "7A", 650, { image: img("7a") }),
      v("7a", "7A Natural", 650, { image: img("7a") }),
      v("7a", "7AX", 650, { image: img("7ax") }),
      v("7a", "7AX Natural", 650, { image: img("7ax") }),
      v("7a", "7A Nylon Tip", 650, { image: img("7a-nylon") }),
    ],
    media: [
      { url: img("7a"), alt: "Pair of Rimshot 7A hickory drumsticks" },
      { url: img("7a-nylon"), alt: "Rimshot 7A nylon tip drumsticks" },
      { url: img("7ax"), alt: "Rimshot 7AX drumsticks" },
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
    description:
      "Moderately heavy and mostly used on loud genres. One of the most commonly used drumsticks. Can totally take a lot of rimshots! 5BX is the extended version, half an inch longer.",
    options: [{ name: "Model", values: ["5B Wood Tip", "5B Natural", "5B Nylon Tip", "5BX", "5B Black"] }],
    variants: [
      v("5b", "5B Wood Tip", 650, { image: img("5b") }),
      v("5b", "5B Natural", 650, { image: img("5b") }),
      v("5b", "5B Nylon Tip", 650, { image: img("5b-nylon") }),
      v("5b", "5BX", 650, { image: img("5bx"), spec: { length: 16.5 } }),
      v("5b", "5B Black", 650, { image: img("5a-black") }),
    ],
    media: [
      { url: img("5b"), alt: "Pair of Rimshot 5B hickory drumsticks" },
      { url: img("5b-nylon"), alt: "Rimshot 5B nylon tip drumsticks" },
      { url: img("5bx"), alt: "Rimshot 5BX drumsticks" },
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
    description:
      "What's between 5A and 5B? Here's our answer: the 5AB Fusion, precisely made to be the ultimate all-around stick size. Short taper, barrel tip.",
    options: [{ name: "Model", values: ["5AB"] }],
    variants: [v("5ab", "5AB", 650)],
    media: [{ url: img("5ab"), alt: "Rimshot 5AB Fusion hickory drumsticks" }],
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
    description:
      "In between light and heavy, sometimes named Fusion sticks by others. Suitable for light to medium volume music. Those round tips are also ideal for e-drums!",
    options: [{ name: "Model", values: ["3A"] }],
    variants: [v("3a", "3A", 650)],
    media: [{ url: img("3a"), alt: "Close view of Rimshot 3A round tip drumsticks" }],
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
    description:
      "The next size after 5B but not a 2B: moderately heavy and extra long sticks. All-around use!",
    options: [{ name: "Finish", values: ["Lacquer", "Natural"] }],
    variants: [v("1a", "Lacquer", 650), v("1a", "Natural", 650)],
    media: [{ url: img("1a"), alt: "Rimshot 1A hickory drumsticks" }],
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
    description: "Heavy sticks, but not too heavy for your playing to be tiring. A lot of heavy hitters rejoice for this!",
    options: [{ name: "Model", values: ["2B"] }],
    variants: [v("2b", "2B", 650)],
    media: [{ url: img("2b"), alt: "Rimshot 2B hickory drumsticks" }],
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
    description:
      "The ultimate drumsticks for power, mostly used by rock, metal, field and marching drummers. Based on the 2B, made just a bit longer. This will handle a lot of rimshots for sure!",
    options: [{ name: "Model", values: ["ROCK"] }],
    variants: [v("rock", "ROCK", 650)],
    media: [{ url: img("rock"), alt: "Rimshot ROCK 2BX hickory drumsticks" }],
    shopee: true,
  }),
  product({
    slug: "psalm",
    title: "Psalm 7A 5A 5B Rimshot Drumsticks",
    name: "Psalm",
    line: "hickory",
    wood: "Hickory",
    description:
      "Engraved with a verse from the Psalms: make a joyful noise. A limited run of 1,001 pairs in high grade hickory.",
    options: [{ name: "Size", values: ["7A", "5A", "5AX", "5B"] }],
    variants: [v("psalm", "7A", 650), v("psalm", "5A", 650), v("psalm", "5AX", 650), v("psalm", "5B", 650)],
    media: [{ url: img("psalm"), alt: "Rimshot Psalm drumsticks with verse engraving" }],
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
    description:
      "Heavy sticks! Like a beefed-up 2B, but way longer. Renowned drummer Chi Evora, formerly of Slapshock, now plays as a church drummer.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [v("chi", "Signature", 650)],
    media: [
      { url: img("chi-sticks"), alt: "Chi Evora signature drumsticks with the Rimshot sleeve" },
      { url: img("chi-sticks-2"), alt: "Chi Evora signature drumsticks" },
      { url: img("artist-chi-evora"), alt: "Chi Evora holding his signature sticks" },
    ],
    shopee: true,
  }),
  product({
    slug: "genson-viloria-signature-sticks",
    title: "Genson Viloria “Ghost Stixx” Signature Sticks",
    name: "Genson Viloria",
    line: "signature",
    wood: "Hickory",
    artist: "Genson Viloria",
    spec: { diameter: 0.59, length: 16.5, tip: "oval", taper: "short", weight: 55 },
    uses: "Based on the 5A, made way longer.",
    description:
      "Based on the 5A but made way longer. Designed by Sunkissed Lola's Genson Viloria, aka Ghost Stixx. Short taper, all-around oval tips.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [v("genson", "Signature", 650)],
    media: [
      { url: img("genson-sticks"), alt: "Genson Viloria Ghost Stixx signature drumsticks" },
      { url: img("artist-genson-viloria"), alt: "Genson Viloria playing live" },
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
    description:
      "Between the feeling of a 5A and a 5B: very versatile, truly an all-around stick. Designed by the legendary Mar Dizon. Barrel tip, short taper.",
    options: [{ name: "Model", values: ["Signature"] }],
    variants: [v("mar", "Signature", 650)],
    media: [{ url: img("mar-dizon-sticks"), alt: "Mar Dizon signature drumsticks" }],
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
    description:
      "Long, thick, and heavy. Made for field and marching drummers who need power and volume. Loved by colleges and universities, by snare soloists, and by kit drummers on the practice pad.",
    options: [{ name: "Finish", values: ["White coated", "Natural wood"] }],
    variants: [
      v("battalion", "White coated", 1100, { image: img("marching") }),
      v("battalion", "Natural wood", 1100, { image: img("battalion") }),
    ],
    media: [
      { url: img("battalion"), alt: "Rimshot Battalion marching drumsticks" },
      { url: img("marching"), alt: "Battalion sticks in white coat and natural wood" },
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
    description:
      "Long and heavy, made for percussionists who play the multi tom (tenor) drums. Also loved by field and marching snare drummers.",
    options: [{ name: "Model", values: ["Tenor"] }],
    variants: [v("tenor", "Tenor", 790)],
    media: [{ url: img("tenor"), alt: "Rimshot tenor marching sticks" }],
    shopee: true,
  }),
  product({
    slug: "bass-drum-mallet-marching",
    title: "Bass Drum Mallet Marching",
    name: "Bass Drum Mallet",
    line: "marching",
    wood: "Maple",
    description:
      "Long, thick, and heavy, made with marching bass drummers in mind for power and volume. 0.800″ diameter, 16″ long, maple.",
    options: [{ name: "Model", values: ["Mallet"] }],
    variants: [v("bassmallet", "Mallet", 160)],
    media: [{ url: img("bass-mallet"), alt: "Rimshot marching bass drum mallet" }],
    shopee: true,
  }),
  product({
    slug: "volksticks-maple-drumsticks",
    title: "Volksticks Maple Drumsticks",
    name: "Volksticks",
    line: "budget",
    wood: "Maple",
    description:
      "Drumsticks for the people. Balanced and budget-friendly sticks made from maple, by Rimshot.",
    options: [{ name: "Size", values: ["7A", "5A", "5B", "2B"] }],
    variants: [v("volk", "7A", 150), v("volk", "5A", 150), v("volk", "5B", 150), v("volk", "2B", 150)],
    media: [
      { url: img("volksticks"), alt: "Volksticks maple drumsticks with the blue band" },
      { url: img("volksticks-set"), alt: "Volksticks in 7A, 5A and 5B" },
    ],
    shopee: true,
  }),
  product({
    slug: "jaguar",
    title: "Jaguar Hickory Drumsticks",
    name: "Jaguar",
    line: "budget",
    wood: "Hickory",
    description:
      "Balanced and budget-friendly hickory sticks for the value-minded drummer. Don't mind the price: these still hold up in professional use.",
    options: [{ name: "Size", values: ["7A", "5A", "5B", "2B"] }],
    variants: [v("jaguar", "7A", 350), v("jaguar", "5A", 350), v("jaguar", "5B", 350), v("jaguar", "2B", 350)],
    media: [{ url: img("jaguar"), alt: "Jaguar hickory drumsticks by Rimshot" }],
    shopee: true,
  }),
  product({
    slug: "practice-pad-snare-drum",
    title: "Practice Pad Snare Drum",
    name: "Practice Pad",
    line: "gear",
    description: "The practice pad: a 10″ real-feel, snare-like top pad. Heavy and premium.",
    options: [{ name: "Model", values: ["10 inch"] }],
    variants: [v("pad", "10 inch", 950)],
    media: [{ url: img("practice-pad"), alt: "Rimshot 10 inch practice pad" }],
    shopee: true,
  }),
  product({
    slug: "drumstick-bag",
    title: "Rimshot Drumstick Bag",
    name: "Drumstick Bag",
    line: "gear",
    description:
      "Padded all around and water resistant. Fits 12 pairs of drumsticks, with pockets inside and out for drum keys, in-ears and more.",
    options: [{ name: "Model", values: ["Bag"] }],
    variants: [v("bag", "Bag", 850)],
    media: [{ url: img("bag"), alt: "Rimshot padded drumstick bag" }],
    shopee: true,
  }),
  product({
    slug: "rimshot-wire-drum-brushes",
    title: "Rimshot Wire Drum Brushes",
    name: "Wire Brushes",
    line: "gear",
    description: "Steel wire brushes for the drum kit, with wood grips and light gauge wires for that swish.",
    options: [{ name: "Model", values: ["Brushes"] }],
    variants: [v("brushes", "Brushes", 750)],
    media: [{ url: img("brushes"), alt: "Rimshot wire drum brushes" }],
    shopee: true,
  }),
  product({
    slug: "cymbal-mallet-drumstick",
    title: "Mallet Drumstick",
    name: "Cymbal Mallet",
    line: "gear",
    description: "Based on the 5A. A multi-purpose mallet for cymbals and timpani.",
    options: [{ name: "Model", values: ["Mallet"] }],
    variants: [v("mallet", "Mallet", 650)],
    media: [{ url: img("mallet-stick"), alt: "Rimshot cymbal mallet drumstick" }],
    shopee: true,
  }),
  product({
    slug: "drums-cymbal-cleaner",
    title: "Drums & Cymbal Cleaner",
    name: "Drum & Cymbal Cleaner",
    line: "gear",
    description:
      "An oil-based solution for your drums, hardware and cymbals that also lubricates pedals. Works on drum heads to lift stick marks.",
    options: [{ name: "Model", values: ["Cleaner"] }],
    variants: [v("cleaner", "Cleaner", 400)],
    media: [{ url: img("cleaner"), alt: "Rimshot drums and cymbal cleaner bottle" }],
    shopee: true,
  }),
  product({
    slug: "new-era-shirt",
    title: "Rimshot Lifestyle NEW ERA Shirt",
    name: "New Era Shirt",
    line: "merch",
    description: "Unisex, oversized fit, cool to wear. Smooth fabric with the look of cotton.",
    options: [{ name: "Size", values: ["Small", "Medium", "Large", "XL"] }],
    variants: [v("newera", "Small", 450), v("newera", "Medium", 450), v("newera", "Large", 450), v("newera", "XL", 450)],
    media: [
      { url: img("shirt"), alt: "Rimshot black shirt with the crosshair logo, worn" },
      { url: img("shirt-folded"), alt: "Rimshot black shirt folded" },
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

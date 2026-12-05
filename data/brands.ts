/**
 * The three drumstick lines and the sizing pages they open.
 * A curated view over the catalog. Shop filters still use `line`.
 *
 * The Rimshot categories follow the client's list (2026-12-05): drum kit sticks
 * light to heavy ending on ROCK/2BX, the two kit tools, Psalm 100:1, signature,
 * marching and merch. The home page collection reads these same sections.
 * The New Era shirt stays under Shop → Merch and off this page.
 * Psalm sizes are drawn from the matching kit spec.
 * Jaguar and Volksticks have no published specs, so those pages are size pickers.
 */

export type BrandId = "rimshot" | "jaguar" | "volksticks";

/** Published spec to copy when this product has none of its own. */
export interface SpecSource {
  slug: string;
  /** variant title whose spec override to merge; omit for the product spec */
  variant?: string;
}

export interface BrandMode {
  label: string;
  /** variant title on this step's product */
  variant: string;
  specFrom?: SpecSource;
}

export interface BrandStep {
  /** chip on the light-to-heavy scale */
  label: string;
  slug: string;
  modes: BrandMode[];
}

export interface BrandSection {
  id: string;
  title: string;
  note?: string;
  /** card eyebrow when the catalog line name would disagree */
  kicker?: string;
  kind: "scale" | "list";
  /** name shown above a one-product scale, e.g. Psalm 100:1 */
  itemLabel?: string;
  steps?: BrandStep[];
  slugs?: string[];
}

export interface BrandDef {
  id: BrandId;
  title: string;
  wood: string;
  /** headline pair price in centavos, for the card and the page header */
  pairCents: number;
  image: string;
  alt: string;
  lede: string;
  sections: BrandSection[];
}

const step = (label: string, slug: string, modes: BrandMode[]): BrandStep => ({ label, slug, modes });

const mode = (label: string, variant: string, specFrom?: SpecSource): BrandMode =>
  specFrom ? { label, variant, specFrom } : { label, variant };

const SIZES = ["7A", "5A", "5B", "2B"] as const;

function sizeSteps(slug: string): BrandStep[] {
  return SIZES.map((size) => step(size, slug, [mode(size, size)]));
}

const KIT: BrandStep[] = [
  step("7A/7AX", "7a-rimshot-drumsticks-hickory", [mode("7A", "7A"), mode("7AX", "7AX")]),
  step("3A", "3a-rimshot-drumsticks-hickory", [mode("3A", "3A")]),
  step("5A/5AX", "5a-5ax-rimshot-drumsticks-hickory", [mode("5A", "5A Wood Tip"), mode("5AX", "5AX")]),
  step("5AB Fusion", "5ab-fusion-rimshot-drumsticks-hickory", [mode("5AB Fusion", "5AB")]),
  step("5B/5BX", "5b-rimshot-drumsticks-hickory", [mode("5B", "5B Wood Tip"), mode("5BX", "5BX")]),
  step("1A", "1a-rimshot-drumsticks-hickory", [mode("1A", "Lacquer")]),
  step("2B", "2b-rimshot-drumsticks-hickory", [mode("2B", "2B")]),
  step("ROCK/2BX", "rock-2bx-rimshot-drumsticks-hickory", [mode("ROCK 2BX", "ROCK")]),
];

const PSALM: BrandStep[] = [
  step("7A", "psalm", [mode("7A", "7A", { slug: "7a-rimshot-drumsticks-hickory" })]),
  step("5A", "psalm", [mode("5A", "5A", { slug: "5a-5ax-rimshot-drumsticks-hickory" })]),
  step("5AX", "psalm", [mode("5AX", "5AX", { slug: "5a-5ax-rimshot-drumsticks-hickory", variant: "5AX" })]),
  step("5B", "psalm", [mode("5B", "5B", { slug: "5b-rimshot-drumsticks-hickory" })]),
];

export const brands: BrandDef[] = [
  {
    id: "rimshot",
    title: "Rimshot",
    wood: "High grade hickory",
    pairCents: 65000,
    image: "/media/img/pile.webp",
    alt: "A pile of Rimshot hickory drumsticks in their black sleeves",
    lede: "Compare the kit sizes from light to heavy. Signature sticks, marching sticks and the other shop items sit on this page at their own prices.",
    sections: [
      {
        id: "kit",
        kind: "scale",
        title: "Drum kit sticks",
        note: "Drawn to scale. The dashed outline is a 5A.",
        steps: KIT,
      },
      {
        id: "others",
        kind: "list",
        title: "Others",
        note: "Cymbal mallet and wire brushes.",
        kicker: "Drum kit",
        slugs: ["cymbal-mallet-drumstick", "rimshot-wire-drum-brushes"],
      },
      {
        id: "print",
        kind: "scale",
        title: "Special print",
        note: "Psalm 100:1, engraved. Each size is drawn from the matching kit stick.",
        itemLabel: "Psalm 100:1",
        steps: PSALM,
      },
      {
        id: "signature",
        kind: "list",
        title: "Signature sticks",
        note: "Mar Dizon, Chi Evora and Genson Viloria.",
        slugs: [
          "mar-dizon-signature-sticks",
          "chi-evora-signature-rimshot-drumsticks-hickory",
          "genson-viloria-signature-sticks",
        ],
      },
      {
        id: "marching",
        kind: "list",
        title: "Marching",
        note: "Battalion, Tenor and the bass drum mallet.",
        slugs: ["battalion-marching-rimshot-drumsticks-hickory", "tenor-marching", "bass-drum-mallet-marching"],
      },
      {
        id: "merch",
        kind: "list",
        title: "Merch",
        note: "Practice pad, drumstick bag and drum and cymbal cleaner.",
        kicker: "Merch",
        slugs: ["practice-pad-snare-drum", "drumstick-bag", "drums-cymbal-cleaner"],
      },
    ],
  },
  {
    id: "jaguar",
    title: "Jaguar",
    wood: "Hickory",
    pairCents: 35000,
    image: "/media/img/jaguar.webp",
    alt: "Jaguar hickory drumsticks by Rimshot",
    lede: "Four hickory sizes, from light to heavy, at one pair price.",
    sections: [
      {
        id: "sizes",
        kind: "scale",
        title: "Sizes",
        note: "7A, 5A, 5B and 2B.",
        steps: sizeSteps("jaguar"),
      },
    ],
  },
  {
    id: "volksticks",
    title: "Volksticks",
    wood: "Maple",
    pairCents: 15000,
    image: "/media/img/volksticks.webp",
    alt: "Volksticks maple drumsticks with the blue band",
    lede: "Four maple sizes, from light to heavy, at one pair price.",
    sections: [
      {
        id: "sizes",
        kind: "scale",
        title: "Sizes",
        note: "7A, 5A, 5B and 2B.",
        steps: sizeSteps("volksticks-maple-drumsticks"),
      },
    ],
  },
];

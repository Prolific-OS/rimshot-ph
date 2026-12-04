/**
 * Joins the brand-page curation to the catalog. Pages read products through here
 * (and lib/commerce.ts), so the brand pages follow the same catalog the shop uses.
 */
import type { Product, Variant } from "@/data/catalog";
import { brands, type BrandDef, type BrandMode, type BrandSection, type SpecSource } from "@/data/brands";
import { getProduct } from "@/lib/commerce";
import type { StickSpec } from "@/lib/stick";

export type DrawnSpec = StickSpec & { weight?: number };

export interface ResolvedMode {
  label: string;
  variant: Variant;
  spec: DrawnSpec | null;
  /** true when the drawing uses another product's published spec */
  borrowed: boolean;
}

export interface ResolvedStep {
  label: string;
  product: Product;
  modes: ResolvedMode[];
}

export interface ResolvedSection {
  id: string;
  title: string;
  note?: string;
  kicker?: string;
  kind: "scale" | "list";
  itemLabel?: string;
  steps: ResolvedStep[];
  products: Product[];
}

export interface ResolvedBrand {
  id: BrandDef["id"];
  title: string;
  wood: string;
  pairCents: number;
  image: string;
  alt: string;
  lede: string;
  /** 5A spec, used as the dashed comparison on the Rimshot page */
  reference: DrawnSpec | null;
  sections: ResolvedSection[];
}

function mustProduct(slug: string): Product {
  const product = getProduct(slug);
  if (!product) throw new Error(`brand page references missing product ${slug}`);
  return product;
}

function mustVariant(product: Product, title: string): Variant {
  const variant = product.variants.find((v) => v.title === title);
  if (!variant) throw new Error(`brand page references missing variant ${product.slug} / ${title}`);
  return variant;
}

function drawnSpec(product: Product, variant: Variant, from?: SpecSource): { spec: DrawnSpec | null; borrowed: boolean } {
  if (from) {
    const source = mustProduct(from.slug);
    if (!source.spec) return { spec: null, borrowed: true };
    const extra = from.variant ? mustVariant(source, from.variant).spec : undefined;
    return { spec: { ...source.spec, ...extra }, borrowed: true };
  }
  if (!product.spec) return { spec: null, borrowed: false };
  return { spec: { ...product.spec, ...variant.spec }, borrowed: false };
}

function resolveMode(product: Product, mode: BrandMode): ResolvedMode {
  const variant = mustVariant(product, mode.variant);
  const drawn = drawnSpec(product, variant, mode.specFrom);
  return { label: mode.label, variant, spec: drawn.spec, borrowed: drawn.borrowed };
}

function resolveSection(section: BrandSection): ResolvedSection {
  if (section.kind === "scale") {
    if (!section.steps?.length) throw new Error(`scale section ${section.id} has no steps`);
    return {
      id: section.id,
      title: section.title,
      note: section.note,
      kicker: section.kicker,
      kind: "scale",
      itemLabel: section.itemLabel,
      products: [],
      steps: section.steps.map((step) => {
        const product = mustProduct(step.slug);
        return { label: step.label, product, modes: step.modes.map((mode) => resolveMode(product, mode)) };
      }),
    };
  }
  if (!section.slugs?.length) throw new Error(`list section ${section.id} has no products`);
  return {
    id: section.id,
    title: section.title,
    note: section.note,
    kicker: section.kicker,
    kind: "list",
    itemLabel: section.itemLabel,
    steps: [],
    products: section.slugs.map(mustProduct),
  };
}

export function resolveBrand(id: string): ResolvedBrand | undefined {
  const brand = brands.find((b) => b.id === id);
  if (!brand) return undefined;

  let reference: DrawnSpec | null = null;
  if (brand.id === "rimshot") {
    const five = mustProduct("5a-5ax-rimshot-drumsticks-hickory");
    if (!five.spec) throw new Error("5A has no published spec");
    reference = five.spec;
  }

  return {
    id: brand.id,
    title: brand.title,
    wood: brand.wood,
    pairCents: brand.pairCents,
    image: brand.image,
    alt: brand.alt,
    lede: brand.lede,
    reference,
    sections: brand.sections.map(resolveSection),
  };
}

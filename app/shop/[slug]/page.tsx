import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "@/data/catalog";
import { getProduct, related } from "@/lib/commerce";
import { ProductCard } from "@/components/ProductCard";
import { ProductBuy } from "@/components/product/ProductBuy";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.description.replace(/\s*\n\s*/g, " ").trim(),
    openGraph: { images: [p.media[0].url] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const more = related(p);

  return (
    <>
      <section aria-labelledby="product-title" className="pb-20 pt-[calc(var(--header-h)+32px)]">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="label mb-8 flex gap-2 !text-[13px]">
            <Link href="/shop" className="ul">
              Shop
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--ink-2)]">{p.name}</span>
          </nav>
          <ProductBuy product={p} />
        </div>
      </section>

      <section aria-labelledby="more-title" className="border-t border-[var(--line)] py-24">
        <div className="wrap">
          <h2 id="more-title" className="display text-[clamp(34px,4vw,56px)]">
            More from Rimshot
          </h2>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {more.map((x) => (
              <li key={x.slug}>
                <ProductCard product={x} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

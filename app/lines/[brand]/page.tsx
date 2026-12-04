import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brands } from "@/data/brands";
import { BrandView } from "@/components/lines/BrandView";
import { resolveBrand } from "@/lib/brands";
import { peso } from "@/lib/money";

export function generateStaticParams() {
  return brands.map((b) => ({ brand: b.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ brand: string }> }): Promise<Metadata> {
  const { brand } = await params;
  const page = resolveBrand(brand);
  if (!page) return {};
  return {
    title: `${page.title} sizes`,
    description: page.lede,
    openGraph: { images: [page.image] },
  };
}

export default async function BrandPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  const page = resolveBrand(brand);
  if (!page) notFound();

  return (
    <section aria-labelledby="line-title" className="pb-28 pt-[calc(var(--header-h)+56px)]">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="label mb-8 flex flex-wrap gap-2 !text-[13px]">
          <Link href="/#lines" className="ul">
            Drumstick lines
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--ink-2)]">{page.title}</span>
        </nav>
        <p className="label">Sizing</p>
        <h1 id="line-title" className="display h2 mt-4">
          {page.title}
        </h1>
        <p className="mt-4 text-[18px] text-[var(--muted)]">
          {page.wood} · <span className="text-[var(--ink)]">{peso(page.pairCents)}</span> a pair
        </p>
        <p className="lede mt-5">{page.lede}</p>
        <Link href="/shop" className="btn btn-ghost mt-8">
          Shop online here <span className="arrow">→</span>
        </Link>
      </div>
      <BrandView brand={page} />
    </section>
  );
}

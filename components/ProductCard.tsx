import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/catalog";
import { peso } from "@/lib/money";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { min_cents, max_cents } = product.price_range;
  const sizes = product.options[0]?.values.length ?? 0;
  return (
    <Link href={`/shop/${product.slug}`} className="card group h-full">
      <div className="ph aspect-square">
        <Image
          src={product.media[0].url}
          alt={product.media[0].alt}
          fill
          priority={priority}
          sizes="(min-width: 1100px) 25vw, (min-width: 640px) 45vw, 92vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-5">
        <p className="display text-[26px] leading-none">{product.name}</p>
        <p className="text-[15px] text-[var(--muted)]">
          {product.wood ? `${product.wood}` : "Rimshot gear"}
          {sizes > 1 ? ` · ${sizes} options` : ""}
        </p>
        <p className="num mt-auto pt-3 text-[18px]">
          {min_cents === max_cents ? peso(min_cents) : `${peso(min_cents)} – ${peso(max_cents)}`}
        </p>
      </div>
    </Link>
  );
}

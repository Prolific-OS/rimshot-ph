import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { StickFinder } from "@/components/home/StickFinder";
import { MadeInPH } from "@/components/home/MadeInPH";
import { Colours } from "@/components/home/Colours";
import { ResellerForm } from "@/components/home/ResellerForm";
import { Collection } from "@/components/home/Collection";
import { StoreList } from "@/components/home/StoreList";
import { MobileBar } from "@/components/home/MobileBar";
import { ArtistRail } from "@/components/home/ArtistRail";
import { SectionHead } from "@/components/SectionHead";
import { Experience } from "@/components/three/Experience";
import { brands } from "@/data/brands";
import { getProduct, listProducts, sticksWithSpecs } from "@/lib/commerce";
import { resolveBrand } from "@/lib/brands";
import { peso } from "@/lib/money";
import { artists, marketplaces, storeCount, storeRegions } from "@/data/site";

export default function Home() {
  const sticks = sticksWithSpecs();
  const allProducts = listProducts();
  const rimshot = resolveBrand("rimshot")!;
  const fiveA = getProduct("5a-5ax-rimshot-drumsticks-hickory")!;

  return (
    <>
      <Hero />

      {/* the three lines. Each card opens that brand's sizing page. */}
      <section id="lines" aria-labelledby="lines-title" className="sec">
        <div className="wrap">
          <SectionHead id="lines-title" label="Drumsticks" title="Three lines of drumsticks">
            Rimshot, Jaguar and Volksticks.{" "}
            <Link href="/shop" className="ul whitespace-nowrap text-[var(--ink)]">
              Shop online here
            </Link>
          </SectionHead>
          <ul className="sec-body snap-rail -mx-[var(--gutter)] gap-3 px-[var(--gutter)] sm:mx-0 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:grid-cols-3">
            {brands.map((b) => (
              <li key={b.id} className="w-[78%] sm:w-auto">
                <Link href={`/lines/${b.id}`} className="card h-full">
                  <div className="ph aspect-[4/3]">
                    <Image src={b.image} alt={b.alt} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw" />
                  </div>
                  <div className="flex items-end justify-between gap-4 p-5">
                    <div>
                      <p className="display text-[28px] leading-none">{b.title}</p>
                      <p className="mt-2 text-[15px] text-[var(--muted)]">
                        {b.wood} · {peso(b.pairCents)}
                      </p>
                    </div>
                    <span aria-hidden="true" className="text-[22px] text-[var(--hickory)]">
                      →
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* shoppable collection */}
      <section id="collection" aria-labelledby="collection-title" className="sec border-t border-[var(--line)] bg-[var(--bg-2)]">
        <div className="wrap">
          <SectionHead id="collection-title" label="Shop" title="The Rimshot collection">
            Pick a size or model on any card and add it straight to your cart. Orders over ₱1,500 ship free.
          </SectionHead>
          <div className="sec-body">
            <Collection sections={rimshot.sections} total={allProducts.length} />
          </div>
        </div>
      </section>

      {/* size finder */}
      <section id="sizes" aria-labelledby="sizes-title" className="sec border-t border-[var(--line)]">
        <div className="wrap">
          <SectionHead id="sizes-title" label="Size guide" title={`${sticks.length} stick sizes, drawn to scale`}>
            Pick a size to see its length, diameter and weight next to the 5A, the size most drummers start with.
          </SectionHead>
          <div className="sec-body">
            <StickFinder sticks={sticks} />
          </div>
        </div>
      </section>

      <MadeInPH />

      {/* colours */}
      <section id="colours" aria-label="5A colours" className="sec">
        <div className="wrap">
          <Colours product={fiveA} />
        </div>
      </section>

      {/* artists: one sideways row, because the roster is long */}
      <section id="artists" aria-labelledby="artists-title" className="sec border-t border-[var(--line)] bg-[var(--bg-2)]">
        <div className="wrap">
          <SectionHead id="artists-title" label="Artists" title="Played by OPM drummers">
            Three of them designed their own Rimshot stick. Each sells at ₱650 a pair.
          </SectionHead>
          <ul className="sec-body grid border-b border-[var(--line)] md:grid-cols-3 md:gap-x-10">
            {["chi-evora-signature-rimshot-drumsticks-hickory", "genson-viloria-signature-sticks", "mar-dizon-signature-sticks"].map(
              (slug) => {
                const p = getProduct(slug)!;
                return (
                  <li key={slug}>
                    <Link href={`/shop/${slug}`} className="group flex min-h-[76px] items-center gap-5 border-t border-[var(--line)] py-3">
                      <span className="ph relative h-14 w-14 shrink-0 overflow-hidden rounded-[var(--r-sm)]">
                        <Image src={p.media[0].url} alt="" fill sizes="56px" className="group-hover:scale-[1.03]" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="display block text-[26px] leading-none">{p.artist}</span>
                        <span className="mt-1 block text-[15px] text-[var(--muted)]">
                          {p.spec!.diameter.toFixed(3)}″ · {p.spec!.length}″ · {p.spec!.weight} g
                        </span>
                      </span>
                      <span className="ul label !text-[13px] !text-[var(--ink)] max-sm:hidden">See the stick</span>
                      <span aria-hidden="true" className="text-[20px] text-[var(--hickory)] sm:hidden">
                        →
                      </span>
                    </Link>
                  </li>
                );
              },
            )}
          </ul>
          <ArtistRail artists={artists} />
        </div>
      </section>

      {/* type moment over a DrumFest photograph */}
      <section aria-labelledby="fresh-title" className="relative isolate flex min-h-[78svh] items-end overflow-hidden lg:min-h-[100svh]">
        <Image
          src="/media/img/drumfest-sticks-2.webp"
          alt="Rimshot sticks laid out on blue cloth at DrumFest"
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0b0b] via-[rgb(11_11_11/0.35)] to-[rgb(11_11_11/0.15)]" />
        <div className="wrap sec-y !pt-40">
          <h2 id="fresh-title" className="display text-[clamp(64px,13vw,220px)] leading-[0.86]">
            Freshly made
            <br />
            in the Philippines
          </h2>
          <p className="lede mt-8">
            Seen at DrumFest and on OPM stages, and stocked in {storeCount} music stores from Quezon City to Davao.
          </p>
        </div>
      </section>

      {/* where to buy */}
      <section id="stores" aria-labelledby="stores-title" className="sec">
        <div className="wrap">
          <SectionHead id="stores-title" label="Stores" title="Where to buy Rimshot sticks">
            Try them in person at the flagship store in Diliman or at {storeCount - 1} partner music stores, or order
            online.
          </SectionHead>
          <div className="sec-body grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <StoreList regions={storeRegions} />
            <div className="flex flex-col gap-4">
              <p className="label">Online</p>
              <Link href="/shop" className="card is-link p-6">
                <p className="display text-[28px] leading-none">rimshot.ph</p>
                <p className="mt-2 text-[15px] text-[var(--muted)]">Store prices, free shipping over ₱1,500</p>
                <span className="btn btn-primary mt-5 self-start">Shop drumsticks</span>
              </Link>
            </div>
          </div>
          <div className="mt-12">
            <p className="label">3rd party stores</p>
            <ul className="mt-4 grid gap-4 md:grid-cols-3">
              {marketplaces.map((m) => (
                <li key={m.name}>
                  <a href={m.href} target="_blank" rel="noreferrer" className="card is-link h-full flex-row items-center gap-5 p-6">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[var(--r-sm)] bg-[var(--ink)]">
                      <Image src={m.icon} alt="" width={24} height={24} />
                    </span>
                    <span className="flex-1">
                      <span className="display block text-[24px] leading-none">
                        {m.name}
                        {m.handle ? <span className="text-[var(--muted)]"> {m.handle}</span> : null}
                      </span>
                      {m.fact ? <span className="mt-1 block text-[15px] text-[var(--muted)]">{m.fact}</span> : null}
                    </span>
                    <span aria-hidden="true" className="text-[var(--hickory)]">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* reseller band */}
      <section id="resell" aria-labelledby="resell-title" className="bg-[var(--signal)] text-[#0b0b0b]">
        <div className="wrap sec-y grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16">
          <div>
            <p className="label !text-black/60">Sell our sticks</p>
            <h2 id="resell-title" className="display h2 mt-4">
              Stock Rimshot in your music store
            </h2>
            <p className="mt-5 max-w-[32em] text-[19px] leading-relaxed text-black/75">
              Music stores, band suppliers and drum teachers can become authorized Rimshot retailers. Tell us about your
              shop and we&apos;ll send the reseller prices.
            </p>
            <div className="ph relative mt-10 hidden aspect-[16/10] overflow-hidden rounded-[var(--r)] lg:block">
              <Image src="/media/img/snare-sticks.webp" alt="Rimshot sticks laid across a snare drum" fill sizes="45vw" className="object-cover" />
            </div>
          </div>
          <ResellerForm />
        </div>
      </section>

      {/* the full 3D story closes the page: blank → lathe → pad print → lacquer → rimshot → the mark */}
      <Experience embedded id="experience" />

      <MobileBar />
    </>
  );
}

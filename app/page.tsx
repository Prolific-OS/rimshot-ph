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
import { brands } from "@/data/brands";
import { getProduct, listProducts, sticksWithSpecs } from "@/lib/commerce";
import { peso } from "@/lib/money";
import { artists, marketplaces, storeCount, storeRegions } from "@/data/site";

export default function Home() {
  const sticks = sticksWithSpecs();
  const allProducts = listProducts();
  const fiveA = getProduct("5a-5ax-rimshot-drumsticks-hickory")!;
  const flagship = storeRegions.flatMap((r) => r.stores).find((s) => s.name === "Rimshot Flagship Store")!;

  return (
    <>
      <Hero />

      {/* the three lines. Each card opens that brand's sizing page. */}
      <section id="lines" aria-labelledby="lines-title" className="sec screen">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="lines-title" className="display h2 max-w-[12ch]">
              Three lines of drumsticks
            </h2>
            <p className="lede md:max-w-[30em]">
              Rimshot, Jaguar and Volksticks.{" "}
              <Link href="/shop" className="ul whitespace-nowrap text-[var(--ink)]">
                Shop online here
              </Link>
            </p>
          </div>
          <ul className="snap-rail -mx-[var(--gutter)] mt-10 gap-3 px-[var(--gutter)] sm:mx-0 sm:mt-12 sm:grid sm:gap-5 sm:overflow-visible sm:px-0 sm:grid-cols-3">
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
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="label">Shop</p>
              <h2 id="collection-title" className="display h2 mt-4">
                The Rimshot collection
              </h2>
            </div>
            <p className="lede md:max-w-[30em]">
              Pick a size or model on any card and add it straight to your cart. Orders over ₱1,500 ship free.
            </p>
          </div>
          <div className="mt-10">
            <Collection products={allProducts} />
          </div>
        </div>
      </section>

      {/* size finder */}
      <section id="sizes" aria-labelledby="sizes-title" className="sec screen border-t border-[var(--line)]">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="label">Size guide</p>
              <h2 id="sizes-title" className="display h2 mt-4">
                {sticks.length} stick sizes, drawn to scale
              </h2>
            </div>
            <p className="lede md:max-w-[28em]">
              Pick a size to see its length, diameter and weight next to the 5A, the size most drummers start with.
            </p>
          </div>
          <div className="mt-12">
            <StickFinder sticks={sticks} />
          </div>
        </div>
      </section>

      <MadeInPH />

      {/* teaser for the 3D page (frame rendered from the 3D scene itself) */}
      <section aria-labelledby="in3d-title" className="relative isolate flex min-h-[100svh] items-center overflow-hidden border-t border-[var(--line)]">
        <Link href="/3d" aria-hidden="true" tabIndex={-1} className="ph group absolute inset-0 -z-10">
          <Image
            src="/media/img/3d-rimshot.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-[70%_50%] transition-transform duration-[1.2s] group-hover:scale-[1.03]"
          />
        </Link>
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0b0b_0%,rgb(11_11_11/0.85)_30%,rgb(11_11_11/0)_62%)] max-md:bg-[linear-gradient(0deg,#0b0b0b_8%,rgb(11_11_11/0.75)_45%,rgb(11_11_11/0)_75%)]" />
        <div className="wrap max-md:mt-auto max-md:pb-16">
          <div className="max-w-[520px]">
            <p className="label !text-[var(--hickory)]">Rimshot in 3D</p>
            <h2 id="in3d-title" className="display h2 mt-4">
              The 5A, built and played in 3D
            </h2>
            <p className="lede mt-5">
              Scroll a hickory blank through the lathe, the laser and the lacquer, then play a rimshot on the snare.
              Built from the real 0.580″ by 16″ spec.
            </p>
            <Link href="/3d" className="btn btn-primary mt-8">
              Watch the 5A in 3D <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* colours */}
      <section id="colours" aria-label="5A colours" className="sec screen">
        <div className="wrap">
          <Colours product={fiveA} />
        </div>
      </section>

      {/* artists */}
      <section id="artists" aria-labelledby="artists-title" className="sec screen border-t border-[var(--line)] bg-[var(--bg-2)]">
        <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)] lg:gap-16">
          <div className="flex flex-col">
            <p className="label">Artists</p>
            <h2 id="artists-title" className="display h2 mt-4">
              Played by OPM drummers
            </h2>
            <p className="lede mt-5">Three of them designed their own Rimshot stick. Each sells at ₱650 a pair.</p>
            <ul className="mt-10 border-b border-[var(--line)]">
              {["chi-evora-signature-rimshot-drumsticks-hickory", "genson-viloria-signature-sticks", "mar-dizon-signature-sticks"].map(
                (slug) => {
                  const p = getProduct(slug)!;
                  return (
                    <li key={slug}>
                      <Link
                        href={`/shop/${slug}`}
                        className="group flex min-h-[76px] items-center gap-5 border-t border-[var(--line)] py-3"
                      >
                        <span className="ph relative h-14 w-14 shrink-0 overflow-hidden rounded-[var(--r-sm)]">
                          <Image src={p.media[0].url} alt="" fill sizes="56px" className="group-hover:scale-[1.03]" />
                        </span>
                        <span className="flex-1">
                          <span className="display block text-[26px] leading-none">{p.artist}</span>
                          <span className="mt-1 block text-[15px] text-[var(--muted)]">
                            {p.spec!.diameter.toFixed(3)}″ · {p.spec!.length}″ · {p.spec!.weight} g
                          </span>
                        </span>
                        <span className="ul label !text-[13px] !text-[var(--ink)]">See the stick</span>
                      </Link>
                    </li>
                  );
                },
              )}
            </ul>
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {artists.map((a) => {
              const inner = (
                <>
                  <div className="ph aspect-square">
                    <Image
                      src={`/media/img/${a.photo}.webp`}
                      alt={`${a.name} with Rimshot drumsticks`}
                      fill
                      sizes="(min-width: 1024px) 18vw, (min-width: 640px) 30vw, 46vw"
                      className="object-top"
                    />
                  </div>
                  <div className="p-4">
                    <p className="display text-[22px] leading-none">{a.name}</p>
                    <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-[var(--muted)]">{a.band}</p>
                  </div>
                </>
              );
              return (
                <li key={a.name}>
                  {a.signature ? (
                    <Link href={`/shop/${a.signature}`} className="card h-full">
                      {inner}
                    </Link>
                  ) : (
                    <div className="card h-full">{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* type moment over a DrumFest photograph */}
      <section aria-labelledby="fresh-title" className="relative isolate flex min-h-[100svh] items-end overflow-hidden">
        <Image
          src="/media/img/drumfest-sticks-2.webp"
          alt="Rimshot sticks laid out on blue cloth at DrumFest"
          fill
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0b0b] via-[rgb(11_11_11/0.35)] to-[rgb(11_11_11/0.15)]" />
        <div className="wrap pb-20 pt-40">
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
      <section id="stores" aria-labelledby="stores-title" className="sec screen">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="stores-title" className="display h2 max-w-[14ch]">
              Where to buy Rimshot sticks
            </h2>
            <p className="lede md:max-w-[28em]">
              Try them in person at the flagship store in Diliman or at {storeCount - 1} partner music stores, or order
              online.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-14">
            <StoreList regions={storeRegions} />
            <div className="flex flex-col gap-4">
              <p className="label">Online</p>
              <Link href="/shop" className="card is-link p-6">
                <p className="display text-[28px] leading-none">rimshot.ph</p>
                <p className="mt-2 text-[15px] text-[var(--muted)]">Store prices, free shipping over ₱1,500</p>
                <span className="btn btn-primary mt-5 self-start">Shop drumsticks</span>
              </Link>
              {marketplaces.map((m) => (
                <a key={m.name} href={m.href} target="_blank" rel="noreferrer" className="card is-link flex-row items-center gap-5 p-6">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-[var(--r-sm)] bg-[var(--ink)]">
                    <Image src={m.icon} alt="" width={24} height={24} />
                  </span>
                  <span className="flex-1">
                    <span className="display block text-[24px] leading-none">
                      {m.name} <span className="text-[var(--muted)]">{m.handle}</span>
                    </span>
                    <span className="mt-1 block text-[15px] text-[var(--muted)]">{m.fact}</span>
                  </span>
                  <span aria-hidden="true" className="text-[var(--hickory)]">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* reseller band */}
      <section id="resell" aria-labelledby="resell-title" className="bg-[var(--signal)] text-[#0b0b0b]">
        <div className="wrap grid gap-12 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center lg:gap-16 lg:py-32">
          <div>
            <p className="label !text-black/60">Sell our sticks</p>
            <h2 id="resell-title" className="display h2 mt-4">
              Stock Rimshot in your music store
            </h2>
            <p className="mt-5 max-w-[32em] text-[19px] leading-relaxed text-black/75">
              Music stores, band suppliers and drum teachers can become authorized Rimshot retailers. Tell us about your
              shop and we&apos;ll send the reseller prices.
            </p>
            <figure className="relative mt-8 aspect-[16/10] overflow-hidden rounded-[var(--r)] bg-[#0b0b0b] lg:mt-10">
              <Image
                src="/brand/logo-crosshair.png"
                alt=""
                width={1824}
                height={1790}
                className="pointer-events-none absolute -right-[18%] -top-[28%] h-auto w-[78%] opacity-25"
              />
              <figcaption className="absolute inset-0 flex flex-col justify-between p-6 sm:p-8">
                <Image src="/brand/logo-wordmark.png" alt="" width={1384} height={468} className="h-8 w-auto sm:h-10" />
                <div>
                  <p className="label !text-[var(--hickory)]">Flagship store</p>
                  <p className="display mt-3 text-[clamp(28px,3.2vw,46px)] leading-none text-[#f3f1ec]">{flagship.name}</p>
                  <p className="mt-3 max-w-[28ch] text-[15px] leading-snug text-white/75">{flagship.area}</p>
                </div>
              </figcaption>
            </figure>
          </div>
          <ResellerForm />
        </div>
      </section>

      <MobileBar />
    </>
  );
}

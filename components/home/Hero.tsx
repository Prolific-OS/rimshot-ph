import Image from "next/image";
import Link from "next/link";

/**
 * SECTION 1 hero: brand headline + store-directory CTA only.
 * Staff request: keep "THE PHILIPPINES' NO.1 DRUMSTICK BRAND";
 * change the stores button label to >>> store directory.
 */
export function Hero() {
  return (
    <section
      data-enter
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div className="absolute inset-0 -z-10">
        <div className="e-photo absolute inset-0">
          <Image
            src="/media/img/pile.webp"
            alt="A pile of Rimshot drumsticks and packaging"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(11_11_11/0.35)_0%,rgb(11_11_11/0.15)_40%,rgb(11_11_11/0.55)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#0b0b0b] to-transparent" />
      </div>

      <div className="wrap flex flex-1 flex-col justify-end pb-16 pt-[calc(var(--header-h)+48px)] md:pb-24">
        <div className="max-w-[720px]">
          <h1
            id="hero-title"
            className="display e2 text-[clamp(36px,6.2vw,72px)] leading-[0.95] uppercase"
          >
            The Philippines&apos; No.1
            <br />
            drumstick brand
          </h1>
          <p className="e3 mt-5 text-[18px] text-[var(--ink-2)]">Hickory pairs from ₱650</p>
          <div className="e4 mt-8 flex flex-wrap items-center gap-3">
            <Link href="/shop" className="btn btn-primary">
              Shop drumsticks
            </Link>
            <Link
              href="/#stores"
              className="btn btn-ghost !normal-case !tracking-normal !text-[17px] !font-medium"
            >
              {">>> store directory"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

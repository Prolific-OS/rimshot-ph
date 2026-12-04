import Image from "next/image";
import Link from "next/link";
import { contact, marketplaces, nav, socials } from "@/data/site";
import { lines } from "@/data/catalog";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--bg-2)]">
      <div className="wrap grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[1.3fr_1fr_1fr_1fr_1fr]">
        <div>
          <Image src="/brand/logo-wordmark.png" alt="Rimshot Drumsticks" width={1384} height={468} className="h-[46px] w-auto" />
          <p className="mt-6 max-w-[30ch] text-[var(--ink-2)]">
            Hickory drumsticks turned, engraved and finished in the Philippines.
          </p>
          <p className="label mt-6">Free shipping on orders over ₱1,500</p>
        </div>
        <div>
          <p className="label mb-4">Shop</p>
          <ul className="grid gap-2">
            {lines.map((l) => (
              <li key={l.id}>
                <Link href={`/shop?line=${l.id}`} className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-4">Rimshot</p>
          <ul className="grid gap-2">
            {nav.slice(1).map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/#resell" className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
                Sell our sticks
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="label mb-4">3rd party stores</p>
          <ul className="grid gap-2">
            {marketplaces.map((m) => (
              <li key={m.name}>
                <a
                  href={m.href}
                  target="_blank"
                  rel="noreferrer"
                  className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]"
                >
                  {m.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="label mb-4">Contact</p>
          <ul className="grid gap-2">
            <li>
              <a href={`mailto:${contact.email}`} className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
                {contact.email}
              </a>
            </li>
            <li>
              <a href={contact.phoneHref} className="ul inline-flex min-h-[32px] items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
                {contact.phone}
              </a>
            </li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Rimshot on ${s.label}`}
                  className="chip !h-11 !w-11 !p-0"
                >
                  <Image src={`/brand/${s.label.toLowerCase()}.svg`} alt="" width={18} height={18} className="invert" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-col gap-2 border-t border-[var(--line)] py-6 text-[14px] text-[var(--muted)] sm:flex-row sm:justify-between">
        <p>© 2026 Rimshot PH. The Philippines&apos; No.1 drumstick brand.</p>
        <p>Made in the Philippines</p>
      </div>
    </footer>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./cart/CartProvider";
import { nav } from "@/data/site";

export function Header() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menu]);

  return (
    <>
    <header
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color] duration-300 ${
        scrolled || menu
          ? "border-b border-[var(--line)] bg-[rgb(11_11_11/0.86)] backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" aria-label="Rimshot Drumsticks home" className="flex min-h-11 shrink-0 items-center">
          <Image
            src="/brand/logo-wordmark.png"
            alt="Rimshot Drumsticks"
            width={1384}
            height={468}
            priority
            className="h-[34px] w-auto"
          />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="label ul !text-[14px] !text-[var(--ink-2)] hover:!text-[var(--ink)]">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/#resell" className="label ul mr-3 hidden !text-[14px] !text-[var(--ink-2)] hover:!text-[var(--ink)] xl:inline">
            Sell our sticks
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="chip gap-2"
            aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <CartIcon />
            <span className="num">{count}</span>
          </button>
          <button
            className="chip lg:hidden"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>

    </header>

      {/* phone menu: outside the header, whose backdrop blur would otherwise trap a fixed panel inside it */}
      {menu && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 z-[35] overflow-y-auto overscroll-contain bg-[var(--bg)] lg:hidden"
          style={{ top: "calc(var(--header-h) + env(safe-area-inset-top, 0px))" }}
        >
          <nav aria-label="Mobile" className="wrap flex flex-col pb-10 pt-6">
            <Link
              href="/3d"
              onClick={() => setMenu(false)}
              className="menu-in group relative isolate mb-6 flex min-h-[148px] items-end overflow-hidden rounded-[var(--r)] border border-[var(--line-strong)] p-4"
            >
              <Image src="/media/img/3d-rimshot.webp" alt="" fill sizes="100vw" className="-z-10 object-cover object-[70%_50%]" />
              <span className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
              <span className="flex w-full items-end justify-between gap-3">
                <span>
                  <span className="label block !text-[11px] !text-[var(--hickory)]">New</span>
                  <span className="display mt-1 block text-[34px] leading-none">3D Experience</span>
                  <span className="mt-1 block text-[14px] text-[var(--ink-2)]">Watch the 5A get made and played</span>
                </span>
                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[#0b0b0b]">
                  →
                </span>
              </span>
            </Link>
            {[...nav.filter((n) => n.href !== "/3d"), { label: "Sell our sticks", href: "/#resell" }].map((n, i) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMenu(false)}
                className="menu-in display flex min-h-[60px] items-center justify-between border-b border-[var(--line)] text-[34px]"
                style={{ animationDelay: `${60 + i * 40}ms` }}
              >
                {n.label}
                <span aria-hidden="true" className="text-[20px] text-[var(--muted)]">
                  →
                </span>
              </Link>
            ))}
            <Link href="/shop" onClick={() => setMenu(false)} className="menu-in btn btn-primary mt-8 w-full" style={{ animationDelay: "320ms" }}>
              Shop drumsticks
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M3 4h2.2l2.1 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.1" />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

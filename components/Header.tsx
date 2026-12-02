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

      <div
        id="mobile-menu"
        hidden={!menu}
        className="fixed inset-x-0 bottom-0 top-[var(--header-h)] overflow-y-auto bg-[var(--bg)] lg:hidden"
      >
        <nav aria-label="Mobile" className="wrap flex flex-col py-8">
          {[...nav, { label: "Sell our sticks", href: "/#resell" }].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenu(false)}
              className="display flex min-h-[64px] items-center border-b border-[var(--line)] text-[40px]"
            >
              {n.label}
            </Link>
          ))}
          <Link href="/shop" onClick={() => setMenu(false)} className="btn btn-primary mt-8 w-full">
            Shop drumsticks
          </Link>
        </nav>
      </div>
    </header>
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

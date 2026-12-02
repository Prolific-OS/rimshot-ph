"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "./CartProvider";
import { FREE_SHIPPING_CENTS, peso } from "@/lib/money";
import { MAX_QTY } from "@/lib/cart";

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, dispatch, lastAdded } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, setOpen]);

  const left = Math.max(0, FREE_SHIPPING_CENTS - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_CENTS) * 100);

  return (
    <div
      className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col border-l border-[var(--line)] bg-[var(--bg-2)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-5">
          <h2 className="display text-[30px]">Your cart</h2>
          <button
            ref={closeRef}
            onClick={() => setOpen(false)}
            className="chip !min-h-[44px] !px-3"
            aria-label="Close cart"
          >
            Close
          </button>
        </div>

        <div className="px-6 pt-5">
          <p className="text-[15px] text-[var(--ink-2)]">
            {left > 0 ? (
              <>
                Add <strong className="text-[var(--ink)]">{peso(left)}</strong> more for free shipping.
              </>
            ) : (
              <>Free shipping unlocked on this order.</>
            )}
          </p>
          <div className="mt-3 h-[3px] w-full overflow-hidden rounded bg-[var(--surface-2)]">
            <div
              className="h-full bg-[var(--hickory)] transition-[width] duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto px-6">
          {lines.length === 0 ? (
            <div className="py-16">
              <p className="display text-[26px]">No sticks in here yet.</p>
              <p className="mt-2 text-[var(--muted)]">Pick a size and add a pair.</p>
              <Link href="/shop" className="btn btn-primary mt-6" onClick={() => setOpen(false)}>
                Shop drumsticks
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--line)]">
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-4 py-5">
                  <Link
                    href={`/shop/${l.slug}`}
                    onClick={() => setOpen(false)}
                    className="ph relative h-[88px] w-[88px] shrink-0 rounded-[var(--r-sm)]"
                  >
                    <Image src={l.image} alt="" fill sizes="88px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium leading-snug">{l.title}</p>
                        <p className="label mt-1 !text-[12px]">{l.variantTitle}</p>
                      </div>
                      <p className="num shrink-0">{peso(l.priceCents * l.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-[var(--r-sm)] border border-[var(--line-strong)]">
                        <button
                          className="h-11 w-11 text-lg"
                          aria-label={`One fewer ${l.variantTitle}`}
                          onClick={() => dispatch({ type: "set", variantId: l.variantId, qty: l.qty - 1 })}
                        >
                          −
                        </button>
                        <span className="num w-8 text-center" aria-live="polite">
                          {l.qty}
                        </span>
                        <button
                          className="h-11 w-11 text-lg disabled:opacity-30"
                          aria-label={`One more ${l.variantTitle}`}
                          disabled={l.qty >= MAX_QTY}
                          onClick={() => dispatch({ type: "set", variantId: l.variantId, qty: l.qty + 1 })}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="ul min-h-11 text-[14px] text-[var(--muted)] hover:text-[var(--ink)]"
                        onClick={() => dispatch({ type: "remove", variantId: l.variantId })}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-[var(--line)] px-6 py-5">
            {lastAdded && <p className="sr-only" aria-live="polite">Added {lastAdded}</p>}
            <div className="flex items-baseline justify-between">
              <span className="label">Subtotal</span>
              <span className="display text-[34px]">{peso(subtotal)}</span>
            </div>
            <p className="mt-1 text-[14px] text-[var(--muted)]">Shipping is worked out at checkout.</p>
            <Link href="/checkout" className="btn btn-primary mt-4 w-full" onClick={() => setOpen(false)}>
              Check out <span className="arrow">→</span>
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

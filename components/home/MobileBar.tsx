"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Phones: a slim shop bar pinned to the bottom once the hero has scrolled by.
 * It steps aside over the artist row, the reseller form and the footer so it never covers those controls.
 */
export function MobileBar() {
  const [past, setPast] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setBlocked(seen.size > 0);
    });
    document.querySelectorAll("#artists, #resell, #experience, footer").forEach((el) => io.observe(el));
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  const show = past && !blocked;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom, 0px))" }}
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[var(--line)] bg-[rgb(11_11_11/0.9)] pt-3 backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] sm:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <div className="wrap flex items-center justify-between gap-4">
        <p className="leading-tight">
          <span className="label block !text-[11px]">Hickory pairs</span>
          <span className="display text-[26px]">₱650</span>
        </p>
        <Link href="/shop" className="btn btn-primary flex-1 !min-h-12">
          Shop drumsticks <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  );
}

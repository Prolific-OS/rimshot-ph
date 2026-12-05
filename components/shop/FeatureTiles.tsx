"use client";

import Image from "next/image";
import Link from "next/link";
import { StickProfile } from "@/components/StickProfile";

const FIVE_A = { diameter: 0.58, length: 16, tip: "oval" as const, taper: "medium" as const };
const TWO_B = { diameter: 0.63, length: 16.3, tip: "oval" as const, taper: "medium" as const };

/** Wide grid tile that sends undecided drummers to the Rimshot sizing page (every kit size to scale). */
export function SizeGuideTile() {
  return (
    <Link
      href="/lines/rimshot"
      className="card group flex h-full min-h-[340px] flex-col justify-between bg-[linear-gradient(160deg,#1d1a15_0%,#141414_55%)] p-6 sm:p-8"
    >
      <div className="max-w-[30em]">
        <p className="label !text-[var(--hickory)]">Size guide</p>
        <p className="display mt-3 text-[clamp(32px,3vw,46px)] leading-[0.95]">Every kit size, light to heavy</p>
        <p className="mt-3 text-[16px] text-[var(--ink-2)]">
          Compare length, diameter and weight against the 5A before you pick a pair.
        </p>
      </div>
      <div className="mt-6">
        <StickProfile spec={TWO_B} compare={FIVE_A} engraving="RIMSHOT  2B" showRuler={false} />
        <span className="btn btn-ghost mt-4 group-hover:border-[var(--ink)]">
          Compare stick sizes <span className="arrow">→</span>
        </span>
      </div>
    </Link>
  );
}

/** Wide grid tile for the three signature sticks, set over two artist photos. */
export function SignatureTile({ onShop }: { onShop: () => void }) {
  return (
    <div className="card relative isolate h-full min-h-[420px] justify-end overflow-hidden">
      <div className="absolute inset-0 -z-10 grid grid-cols-2">
        <div className="ph relative">
          <Image src="/media/img/artist-chi-evora.webp" alt="Chi Evora with his signature sticks" fill sizes="(min-width: 1280px) 22vw, 46vw" className="object-cover object-top" />
        </div>
        <div className="ph relative">
          <Image src="/media/img/chi-sticks-2.webp" alt="Chi Evora signature sticks with the Rimshot sleeve" fill sizes="(min-width: 1280px) 22vw, 46vw" className="object-cover" />
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0b0b] via-[rgb(11_11_11/0.55)] to-transparent" />
      <div className="p-6 sm:p-8">
        <p className="label !text-[var(--hickory)]">Signature sticks</p>
        <p className="display mt-3 text-[clamp(32px,3vw,46px)] leading-[0.95]">Chi Evora, Genson Viloria, Mar Dizon</p>
        <p className="mt-3 max-w-[32em] text-[16px] text-[var(--ink-2)]">
          Three OPM drummers, three sticks built to their specs. ₱650 a pair.
        </p>
        <button type="button" onClick={onShop} className="btn btn-primary mt-5">
          Shop signature sticks <span className="arrow">→</span>
        </button>
      </div>
    </div>
  );
}

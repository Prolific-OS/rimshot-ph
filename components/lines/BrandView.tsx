"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { StickProfile } from "@/components/StickProfile";
import { CollectionCard } from "@/components/home/CollectionCard";
import { AddToCart } from "@/components/cart/AddToCart";
import type { DrawnSpec, ResolvedBrand, ResolvedMode, ResolvedSection, ResolvedStep } from "@/lib/brands";
import { peso } from "@/lib/money";

const MIN_G = 45;
const MAX_G = 85;

export function BrandView({ brand }: { brand: ResolvedBrand }) {
  const [pick, setPick] = useState<Record<string, { step: number; mode: number }>>({});

  function choose(sectionId: string, step: number, mode = 0) {
    setPick((prev) => ({ ...prev, [sectionId]: { step, mode } }));
  }

  return (
    <div className="mt-16">
      {brand.sections.map((section) => {
        const sel = pick[section.id] ?? { step: 0, mode: 0 };
        const heading = `${brand.id}-${section.id}`;
        return (
          <section key={section.id} aria-labelledby={heading} className="border-t border-[var(--line)] py-16">
            <div className="wrap">
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <p className="label">{section.kind === "scale" ? "From light to heavy" : "Category"}</p>
                  <h2 id={heading} className="display mt-3 text-[clamp(32px,4vw,56px)]">
                    {section.title}
                  </h2>
                </div>
                {section.note && <p className="lede md:max-w-[28em] md:text-right">{section.note}</p>}
              </div>

              {section.kind === "scale" ? (
                <>
                  <div role="group" aria-label={`${section.title} from light to heavy`} className="mt-8 flex flex-wrap gap-2">
                    {section.steps.map((step, i) => (
                      <button
                        key={step.label}
                        type="button"
                        className="chip"
                        aria-pressed={i === sel.step}
                        onClick={() => choose(section.id, i, 0)}
                      >
                        {step.label}
                      </button>
                    ))}
                  </div>
                  <ScaleDetail
                    section={section}
                    step={section.steps[sel.step] ?? section.steps[0]}
                    modeIndex={sel.mode}
                    onMode={(mode) => choose(section.id, sel.step, mode)}
                    reference={brand.reference}
                  />
                </>
              ) : (
                <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
                  {section.products.map((p) => (
                    <li key={p.slug}>
                      <CollectionCard product={p} kicker={section.kicker} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ScaleDetail({
  section,
  step,
  modeIndex,
  onMode,
  reference,
}: {
  section: ResolvedSection;
  step: ResolvedStep;
  modeIndex: number;
  onMode: (mode: number) => void;
  reference: DrawnSpec | null;
}) {
  const mode = step.modes[Math.min(modeIndex, step.modes.length - 1)] ?? step.modes[0];
  const spec = mode.spec;
  const compare = spec && reference && !sameShape(spec, reference) ? reference : null;

  return (
    <div className="mt-8">
      {step.modes.length > 1 && (
        <div className="mb-8">
          <p className="label mb-3">Model</p>
          <div role="group" aria-label={`Model for ${step.label}`} className="flex flex-wrap gap-2">
            {step.modes.map((m, i) => (
              <button key={m.label} type="button" className="chip" aria-pressed={m.label === mode.label} onClick={() => onMode(i)}>
                {m.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {spec ? (
        <SpecPanel section={section} step={step} mode={mode} spec={spec} compare={compare} />
      ) : (
        <PlainPanel section={section} step={step} mode={mode} />
      )}
    </div>
  );
}

function SpecPanel({
  section,
  step,
  mode,
  spec,
  compare,
}: {
  section: ResolvedSection;
  step: ResolvedStep;
  mode: ResolvedMode;
  spec: DrawnSpec;
  compare: DrawnSpec | null;
}) {
  const weight = spec.weight ?? 0;
  const feel = (weight - MIN_G) / (MAX_G - MIN_G);
  const mark = section.itemLabel ? "PSALM" : "RIMSHOT";
  const longer = step.product.spec && spec.length !== step.product.spec.length;
  const extendedWithoutSpec = step.modes.length > 1 && !mode.variant.spec && mode.label !== step.modes[0].label;

  return (
    <>
      <div className="rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] px-3 py-6 sm:px-6 lg:px-8 lg:py-10">
        <StickProfile spec={spec} compare={compare} engraving={`${mark}  ${mode.label.toUpperCase()}`} />
        <div className="mt-4 border-t border-[var(--line)] px-3 pt-4 sm:hidden">
          <p className="label mb-2 !text-[11px]">Taper and tip, close up</p>
          <StickProfile spec={spec} compare={compare} crop={[spec.length - 4.4, spec.length + 0.15]} showRuler={false} />
        </div>
        <p className="label mt-2 flex flex-wrap items-center gap-3 px-3 !text-[12px]">
          <span className="inline-block h-[3px] w-6 rounded bg-[var(--hickory)]" />
          {mode.label}
          {compare && (
            <>
              <span className="ml-2 inline-block w-6 border-t border-dashed border-[var(--muted)]" />
              5A for comparison
            </>
          )}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
          <Spec term="Diameter" value={`${spec.diameter.toFixed(3)}″`} />
          <Spec term="Length" value={`${spec.length}″`} />
          <Spec term="Weight" value={weight ? `${weight} g` : "—"} />
          <Spec term="Tip" value={spec.tip === "round" ? "Round" : spec.tip === "barrel" ? "Barrel" : "Oval"} />
          {weight > 0 && (
            <div className="col-span-2 sm:col-span-4">
              <dt className="label mb-2">Feel</dt>
              <dd className="flex items-center gap-4">
                <span className="text-[14px] text-[var(--muted)]">Light</span>
                <span className="relative h-[3px] flex-1 rounded bg-[var(--surface-2)]">
                  <span
                    className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--hickory)] transition-[left] duration-500"
                    style={{ left: `${Math.min(100, Math.max(0, feel * 100))}%` }}
                  />
                </span>
                <span className="text-[14px] text-[var(--muted)]">Heavy</span>
              </dd>
            </div>
          )}
        </dl>
        <div className="flex flex-col gap-5 lg:border-l lg:border-[var(--line)] lg:pl-14">
          {section.itemLabel && <p className="label !text-[var(--hickory)]">{section.itemLabel}</p>}
          <p className="display text-[clamp(40px,4vw,64px)]">{mode.label}</p>
          {step.product.uses && <p className="text-[19px] leading-snug text-[var(--ink-2)]">{step.product.uses}</p>}
          {section.itemLabel && <p className="text-[17px] leading-relaxed text-[var(--ink-2)]">{step.product.description}</p>}
          {longer && (
            <p className="text-[15px] text-[var(--muted)]">
              {mode.label} is the extended length, {spec.length}″.
            </p>
          )}
          {extendedWithoutSpec && (
            <p className="text-[15px] text-[var(--muted)]">{mode.label} is the extended version of this size.</p>
          )}
          {mode.borrowed && (
            <p className="text-[15px] text-[var(--muted)]">Drawn from the matching Rimshot kit size. This pair is the engraved Psalm.</p>
          )}
          <p className="text-[15px] text-[var(--muted)]">
            {step.product.wood} · {spec.taper === "short" ? "Short taper" : "Standard taper"} · drawn to scale
          </p>
          <Buy step={step} mode={mode} detailsLabel={section.itemLabel ?? step.product.name} />
        </div>
      </div>
    </>
  );
}

function PlainPanel({ section, step, mode }: { section: ResolvedSection; step: ResolvedStep; mode: ResolvedMode }) {
  const photo = mode.variant.image ?? step.product.media[0].url;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-14">
      <div className="ph relative aspect-square overflow-hidden rounded-[var(--r)]">
        <Image src={photo} alt={`${step.product.name} ${mode.label}`} fill sizes="(min-width: 1024px) 40vw, 92vw" />
      </div>
      <div className="flex flex-col gap-5">
        {section.itemLabel && <p className="label !text-[var(--hickory)]">{section.itemLabel}</p>}
        {step.product.wood && <p className="label">{step.product.wood}</p>}
        <p className="display text-[clamp(44px,5vw,76px)]">{mode.label}</p>
        <p className="text-[18px] leading-relaxed text-[var(--ink-2)]">{step.product.description}</p>
        <Buy step={step} mode={mode} detailsLabel={step.product.name} />
      </div>
    </div>
  );
}

function Buy({ step, mode, detailsLabel }: { step: ResolvedStep; mode: ResolvedMode; detailsLabel: string }) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-4">
      <span className="display text-[40px]">{peso(mode.variant.price_cents)}</span>
      <AddToCart product={step.product} variant={mode.variant}>
        Add {mode.label} to cart
      </AddToCart>
      <Link href={`/shop/${step.product.slug}`} className="ul label !text-[14px] !text-[var(--ink)]">
        See {detailsLabel} details
      </Link>
    </div>
  );
}

function Spec({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt className="label mb-1">{term}</dt>
      <dd className="display text-[38px] leading-none">{value}</dd>
    </div>
  );
}

function sameShape(a: DrawnSpec, b: DrawnSpec) {
  return a.diameter === b.diameter && a.length === b.length && a.tip === b.tip && a.taper === b.taper;
}

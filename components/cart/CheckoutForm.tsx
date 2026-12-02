"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { contact } from "@/data/site";
import { FREE_SHIPPING_CENTS, peso } from "@/lib/money";

type Errors = Partial<Record<"name" | "mobile" | "address" | "city", string>>;

/**
 * Order form. open_carts will take the order and payment here; until then the
 * order is sent the way the open_carts Slice 1 storefronts do it: an email to
 * the shop with every line filled in.
 */
export function CheckoutForm() {
  const { lines, subtotal } = useCart();
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const free = subtotal >= FREE_SHIPPING_CENTS;

  if (lines.length === 0 && !sent) {
    return (
      <div className="mt-10 max-w-xl">
        <p className="lede">Your cart is empty.</p>
        <Link href="/shop" className="btn btn-primary mt-6">
          Shop drumsticks
        </Link>
      </div>
    );
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    const next: Errors = {};
    if (!val("name")) next.name = "Write the name for the delivery.";
    if (!/^[0-9+ ]{10,15}$/.test(val("mobile"))) next.mobile = "Write a mobile number, like 0917 000 0000.";
    if (!val("address")) next.address = "Write the street and barangay.";
    if (!val("city")) next.city = "Write the city or town.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const order = lines.map((l) => `${l.qty} × ${l.title} (${l.variantTitle}) — ${peso(l.priceCents * l.qty)}`);
    const body = [
      "New order from rimshot.ph",
      "",
      ...order,
      "",
      `Subtotal: ${peso(subtotal)}${free ? " (free shipping)" : ""}`,
      `Payment: ${val("pay")}`,
      "",
      `Name: ${val("name")}`,
      `Mobile: ${val("mobile")}`,
      `Address: ${val("address")}, ${val("city")}`,
      val("note") ? `Note: ${val("note")}` : "",
    ].join("\n");
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
      `Order: ${val("name")}, ${peso(subtotal)}`,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
      <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
        <Field name="name" label="Full name" error={errors.name} autoComplete="name" />
        <Field name="mobile" label="Mobile number" error={errors.mobile} autoComplete="tel" inputMode="tel" />
        <div className="sm:col-span-2">
          <Field name="address" label="Street and barangay" error={errors.address} autoComplete="street-address" />
        </div>
        <Field name="city" label="City or town" error={errors.city} autoComplete="address-level2" />
        <div className="field">
          <label htmlFor="pay">Payment</label>
          <select id="pay" name="pay" className="input dark">
            <option>GCash</option>
            <option>Bank transfer</option>
            <option>Cash on delivery</option>
          </select>
        </div>
        <div className="field sm:col-span-2">
          <label htmlFor="note">Note for the shop</label>
          <textarea id="note" name="note" rows={3} className="input dark resize-y" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-primary w-full sm:w-auto">
            Send my order <span className="arrow">→</span>
          </button>
          <p className="mt-3 text-[15px] text-[var(--muted)]" aria-live="polite">
            {sent
              ? "Your email app opened with the order filled in. Send it and Rimshot will reply with the payment details."
              : `Your order goes to ${contact.email}; Rimshot replies with payment details.`}
          </p>
        </div>
      </form>

      <aside aria-label="Order summary" className="h-fit rounded-[var(--r)] border border-[var(--line)] bg-[var(--surface)] p-6">
        <ul className="divide-y divide-[var(--line)]">
          {lines.map((l) => (
            <li key={l.variantId} className="flex items-center gap-4 py-4">
              <span className="ph relative h-16 w-16 shrink-0 overflow-hidden rounded-[var(--r-sm)]">
                <Image src={l.image} alt="" fill sizes="64px" />
              </span>
              <span className="flex-1">
                <span className="block font-medium">{l.title}</span>
                <span className="label !text-[12px]">
                  {l.variantTitle} × {l.qty}
                </span>
              </span>
              <span className="num">{peso(l.priceCents * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t border-[var(--line)] pt-4">
          <span className="label">Subtotal</span>
          <span className="display text-[34px]">{peso(subtotal)}</span>
        </div>
        <p className="mt-1 text-[15px] text-[var(--muted)]">
          {free ? "Shipping is free on this order." : `Shipping is free once your order passes ${peso(FREE_SHIPPING_CENTS)}.`}
        </p>
      </aside>
    </div>
  );
}

function Field({
  name,
  label,
  error,
  autoComplete,
  inputMode,
}: {
  name: string;
  label: string;
  error?: string;
  autoComplete?: string;
  inputMode?: "tel";
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className="input dark"
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-err` : undefined}
      />
      {error && (
        <p id={`${name}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

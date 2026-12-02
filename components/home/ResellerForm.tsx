"use client";

import { useState } from "react";
import { contact } from "@/data/site";

type Errors = Partial<Record<"name" | "shop" | "city" | "reach", string>>;

/**
 * Reseller sign-up. Until open_carts takes form posts, it sends by opening the
 * visitor's email app with everything filled in, addressed to Rimshot.
 */
export function ResellerForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const val = (k: string) => String(f.get(k) ?? "").trim();
    const next: Errors = {};
    if (!val("name")) next.name = "Write your name.";
    if (!val("shop")) next.shop = "Write your shop's name, or “none yet”.";
    if (!val("city")) next.city = "Write the city or town you sell in.";
    if (!val("reach")) next.reach = "Write an email or mobile number we can reply to.";
    setErrors(next);
    if (Object.keys(next).length) return;

    const body = [
      `Name: ${val("name")}`,
      `Shop: ${val("shop")}`,
      `City / town: ${val("city")}`,
      `Reply to: ${val("reach")}`,
      "",
      val("note"),
    ].join("\n");
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
      `Reseller: ${val("shop")} (${val("city")})`,
    )}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      <Field name="name" label="Your name" error={errors.name} autoComplete="name" />
      <Field name="shop" label="Shop name" error={errors.shop} autoComplete="organization" />
      <Field name="city" label="City or town" error={errors.city} autoComplete="address-level2" />
      <Field name="reach" label="Email or mobile" error={errors.reach} autoComplete="email" />
      <div className="field sm:col-span-2">
        <label htmlFor="note">What you&apos;d like to stock</label>
        <textarea id="note" name="note" rows={3} className="input resize-y" />
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
        <button type="submit" className="btn btn-dark">
          Send reseller request <span className="arrow">→</span>
        </button>
        <p className="text-[15px] text-black/70" aria-live="polite">
          {sent ? "Your email app opened with the request filled in. Send it there and we’ll reply." : `Goes to ${contact.email}`}
        </p>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  error,
  autoComplete,
}: {
  name: string;
  label: string;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className="input"
        autoComplete={autoComplete}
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

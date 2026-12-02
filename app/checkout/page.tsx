import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";

export const metadata: Metadata = { title: "Check out" };

export default function Checkout() {
  return (
    <section aria-labelledby="checkout-title" className="pb-28 pt-[calc(var(--header-h)+56px)]">
      <div className="wrap">
        <p className="label">Checkout</p>
        <h1 id="checkout-title" className="display h2 mt-4">
          Your order
        </h1>
        <CheckoutForm />
      </div>
    </section>
  );
}

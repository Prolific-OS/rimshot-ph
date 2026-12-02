import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[80svh] items-center pt-[var(--header-h)]">
      <div className="wrap">
        <p className="label">404</p>
        <h1 className="display h2 mt-4">This page missed the rim</h1>
        <p className="lede mt-5">The link may be old. The sticks are all in the shop.</p>
        <Link href="/shop" className="btn btn-primary mt-8">
          Shop drumsticks
        </Link>
      </div>
    </section>
  );
}

/** Money is kept in integer centavos, the same rule open_carts uses. */
export function peso(cents: number): string {
  const whole = cents % 100 === 0;
  return (
    "₱" +
    (cents / 100).toLocaleString("en-PH", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export const FREE_SHIPPING_CENTS = 150_000;

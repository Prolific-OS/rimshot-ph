export interface CartLine {
  variantId: string;
  slug: string;
  title: string;
  variantTitle: string;
  priceCents: number;
  image: string;
  qty: number;
}

export type CartAction =
  | { type: "add"; line: Omit<CartLine, "qty">; qty?: number }
  | { type: "set"; variantId: string; qty: number }
  | { type: "remove"; variantId: string }
  | { type: "clear" }
  | { type: "load"; lines: CartLine[] };

export const MAX_QTY = 20;

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add": {
      const qty = Math.max(1, action.qty ?? 1);
      const found = lines.find((l) => l.variantId === action.line.variantId);
      if (found) {
        return lines.map((l) =>
          l.variantId === action.line.variantId ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
        );
      }
      return [...lines, { ...action.line, qty: Math.min(MAX_QTY, qty) }];
    }
    case "set":
      if (action.qty <= 0) return lines.filter((l) => l.variantId !== action.variantId);
      return lines.map((l) =>
        l.variantId === action.variantId ? { ...l, qty: Math.min(MAX_QTY, action.qty) } : l,
      );
    case "remove":
      return lines.filter((l) => l.variantId !== action.variantId);
    case "clear":
      return [];
    case "load":
      return action.lines.filter((l) => l && typeof l.variantId === "string" && l.qty > 0);
  }
}

export function subtotalCents(lines: CartLine[]) {
  return lines.reduce((sum, l) => sum + l.priceCents * l.qty, 0);
}

export function itemCount(lines: CartLine[]) {
  return lines.reduce((n, l) => n + l.qty, 0);
}

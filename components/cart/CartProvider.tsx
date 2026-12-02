"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { cartReducer, itemCount, subtotalCents, type CartAction, type CartLine } from "@/lib/cart";

const KEY = "rimshot-cart-v1";

interface CartState {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  dispatch: (a: CartAction) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  /** last thing added, for the drawer's confirmation line */
  lastAdded: string | null;
}

const Ctx = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(cartReducer, []);
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  // only write back after the saved cart has been read, so a first render never wipes it
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ type: "load", lines: JSON.parse(raw) });
    } catch {
      /* storage blocked: start empty */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, hydrated]);

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    dispatch({ type: "add", line, qty });
    setLastAdded(`${line.title} · ${line.variantTitle}`);
    setOpen(true);
  }, []);

  const value = useMemo<CartState>(
    () => ({
      lines,
      count: itemCount(lines),
      subtotal: subtotalCents(lines),
      open,
      setOpen,
      dispatch,
      add,
      lastAdded,
    }),
    [lines, open, add, lastAdded],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

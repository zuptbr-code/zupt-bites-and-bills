import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  addToCart,
  cartLines,
  cartTotals,
  emptyCart,
  replaceCart,
  setQuantity,
  type Cart,
  type CartEntry,
  type CartLine,
} from "@/lib/cart";
import { getItem, getStore } from "@/lib/sample-data";

type PlacedOrder = { storeSlug: string; itemCount: number; totalCents: number };

type AppValue = {
  ready: boolean;
  cart: Cart;
  lines: CartLine[];
  totals: ReturnType<typeof cartTotals>;
  placedOrder: PlacedOrder | null;
  add: (entries: CartEntry[], onDone?: () => void) => void;
  setQty: (itemId: string, qty: number) => void;
  placeOrder: () => void;
  comingSoon: () => void;
};

const AppContext = createContext<AppValue | null>(null);

const CART_KEY = "zupt:sacola";
const ORDER_KEY = "zupt:pedido";

function readCart(): Cart {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(CART_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return emptyCart;
    const entries: CartEntry[] = [];
    const items = (raw as { items?: unknown }).items;
    if (!items || typeof items !== "object") return emptyCart;
    for (const [itemId, qty] of Object.entries(items)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty > 0 && getItem(itemId)) {
        entries.push({ itemId, qty });
      }
    }
    return replaceCart(entries);
  } catch {
    return emptyCart;
  }
}

function readOrder(): PlacedOrder | null {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(ORDER_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return null;
    const { storeSlug, itemCount, totalCents } = raw as Record<string, unknown>;
    if (
      typeof storeSlug === "string" &&
      getStore(storeSlug) &&
      typeof itemCount === "number" &&
      typeof totalCents === "number"
    ) {
      return { storeSlug, itemCount, totalCents };
    }
    return null;
  } catch {
    return null;
  }
}

const dialogClass =
  "w-[calc(100%-40px)] max-w-[360px] gap-5 rounded-3xl border-0 bg-card p-6 shadow-none sm:rounded-3xl";
const mainButtonClass =
  "h-12 rounded-full bg-primary text-base font-bold text-primary-foreground shadow-none hover:bg-primary";
const quietButtonClass =
  "mt-0 h-12 rounded-full border border-border bg-card text-base font-bold text-foreground shadow-none hover:bg-card hover:text-foreground";

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [soonOpen, setSoonOpen] = useState(false);
  const [pending, setPending] = useState<{ entries: CartEntry[]; onDone?: () => void } | null>(
    null,
  );

  // The cart only lives for this visit; it is read after the first render so the
  // server and the browser draw the same page.
  useEffect(() => {
    setCart(readCart());
    setPlacedOrder(readOrder());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
      if (placedOrder) sessionStorage.setItem(ORDER_KEY, JSON.stringify(placedOrder));
    } catch {
      // Storage can be blocked; the cart then lasts until the page is reloaded.
    }
  }, [ready, cart, placedOrder]);

  const add = useCallback(
    (entries: CartEntry[], onDone?: () => void) => {
      const result = addToCart(cart, entries);
      if (result.ok) {
        setCart(result.cart);
        onDone?.();
      } else {
        setPending(onDone ? { entries, onDone } : { entries });
      }
    },
    [cart],
  );

  const setQty = useCallback((itemId: string, qty: number) => {
    setCart((current) => setQuantity(current, itemId, qty));
  }, []);

  const placeOrder = useCallback(() => {
    const totals = cartTotals(cart);
    if (!cart.storeSlug || totals.count === 0 || totals.missingForMinimumCents > 0) return;
    setPlacedOrder({
      storeSlug: cart.storeSlug,
      itemCount: totals.count,
      totalCents: totals.totalCents,
    });
    setCart(emptyCart);
  }, [cart]);

  const comingSoon = useCallback(() => setSoonOpen(true), []);

  const value = useMemo<AppValue>(
    () => ({
      ready,
      cart,
      lines: cartLines(cart),
      totals: cartTotals(cart),
      placedOrder,
      add,
      setQty,
      placeOrder,
      comingSoon,
    }),
    [ready, cart, placedOrder, add, setQty, placeOrder, comingSoon],
  );

  const currentStore = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const pendingItem = pending?.entries[0] ? getItem(pending.entries[0].itemId) : undefined;
  const nextStore = pendingItem ? getStore(pendingItem.storeSlug) : undefined;

  return (
    <AppContext.Provider value={value}>
      {children}

      <AlertDialog open={soonOpen} onOpenChange={setSoonOpen}>
        <AlertDialogContent className={dialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Em breve</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Estamos preparando esta novidade para você.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction className={mainButtonClass}>Entendi</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <AlertDialogContent className={dialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">Trocar de loja?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Sua sacola tem itens de {currentStore?.name ?? "outra loja"}. Para pedir em{" "}
              {nextStore?.name ?? "outra loja"}, a sacola atual será esvaziada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
            <AlertDialogAction
              className={mainButtonClass}
              onClick={() => {
                if (!pending) return;
                setCart(replaceCart(pending.entries));
                pending.onDone?.();
              }}
            >
              Trocar de loja
            </AlertDialogAction>
            <AlertDialogCancel className={quietButtonClass}>Manter a sacola</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppContext.Provider>
  );
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}

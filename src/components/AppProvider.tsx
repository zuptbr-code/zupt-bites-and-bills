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
  type Payment,
} from "@/lib/cart";
import {
  getItem,
  getStore,
  sampleAddresses,
  sampleNotices,
  sampleSearches,
  type Address,
  type OrderLine,
} from "@/lib/sample-data";

type PlacedOrder = {
  storeSlug: string;
  itemCount: number;
  totalCents: number;
  lines: OrderLine[];
};
export type Rating = { stars: number; comment: string };

type AppValue = {
  ready: boolean;
  cart: Cart;
  lines: CartLine[];
  totals: ReturnType<typeof cartTotals>;
  placedOrder: PlacedOrder | null;
  add: (entries: CartEntry[], onDone?: () => void) => void;
  setQty: (itemId: string, qty: number) => void;
  /** What the customer asked for each item, shown under it in the bag. */
  notes: Record<string, string>;
  setNote: (itemId: string, note: string) => void;
  /** True when the order went through. */
  placeOrder: () => boolean;
  comingSoon: () => void;
  notify: (title: string, text: string) => void;
  // Kept only while the app is open: there is no database yet.
  addresses: Address[];
  address: Address | undefined;
  chooseAddress: (id: string) => void;
  saveAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
  payment: Payment;
  setPayment: (payment: Payment) => void;
  unread: string[];
  markRead: (id: string) => void;
  ratings: Record<string, Rating>;
  rate: (orderNumber: string, rating: Rating) => void;
  recentSearches: string[];
  rememberSearch: (term: string) => void;
};

const AppContext = createContext<AppValue | null>(null);

const CART_KEY = "zupt:sacola";
const ORDER_KEY = "zupt:pedido";
const NOTES_KEY = "zupt:observacoes";
export const NOTE_LENGTH = 140;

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
    const { storeSlug, itemCount, totalCents, lines } = raw as Record<string, unknown>;
    if (
      typeof storeSlug !== "string" ||
      !getStore(storeSlug) ||
      typeof itemCount !== "number" ||
      typeof totalCents !== "number" ||
      !Array.isArray(lines)
    ) {
      return null;
    }
    const safeLines: OrderLine[] = [];
    for (const line of lines as unknown[]) {
      if (!line || typeof line !== "object") continue;
      const { itemId, qty, note } = line as Record<string, unknown>;
      if (typeof itemId !== "string" || !getItem(itemId) || typeof qty !== "number") continue;
      safeLines.push(
        typeof note === "string" && note
          ? { itemId, qty, note: note.slice(0, NOTE_LENGTH) }
          : { itemId, qty },
      );
    }
    return { storeSlug, itemCount, totalCents, lines: safeLines };
  } catch {
    return null;
  }
}

function readNotes(): Record<string, string> {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(NOTES_KEY) ?? "null");
    if (!raw || typeof raw !== "object") return {};
    const notes: Record<string, string> = {};
    for (const [itemId, note] of Object.entries(raw)) {
      if (typeof note === "string" && note && getItem(itemId)) {
        notes[itemId] = note.slice(0, NOTE_LENGTH);
      }
    }
    return notes;
  } catch {
    return {};
  }
}

const comingSoonNotice = { title: "Em breve", text: "Estamos preparando esta novidade para você." };

const dialogClass =
  "w-[calc(100%-40px)] max-w-[360px] gap-5 rounded-3xl border-0 bg-card p-6 shadow-none sm:rounded-3xl";
const mainButtonClass =
  "h-12 rounded-full bg-primary text-base font-bold text-primary-foreground shadow-none hover:bg-primary";
const quietButtonClass =
  "mt-0 h-12 rounded-full border border-border bg-card text-base font-bold text-foreground shadow-none hover:bg-card hover:text-foreground";

export const appDialogClass = dialogClass;
export const appMainButtonClass = mainButtonClass;
export const appQuietButtonClass = quietButtonClass;

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<Cart>(emptyCart);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState(comingSoonNotice);
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>(sampleAddresses);
  const [addressId, setAddressId] = useState<string | null>(sampleAddresses[0]?.id ?? null);
  const [payment, setPayment] = useState<Payment>({ method: "pix", cashCents: null });
  const [unread, setUnread] = useState<string[]>(() =>
    sampleNotices.filter((item) => item.unread).map((item) => item.id),
  );
  const [ratings, setRatings] = useState<Record<string, Rating>>({});
  const [recentSearches, setRecentSearches] = useState<string[]>(sampleSearches);
  const [pending, setPending] = useState<{ entries: CartEntry[]; onDone?: () => void } | null>(
    null,
  );

  // The cart only lives for this visit; it is read after the first render so the
  // server and the browser draw the same page.
  useEffect(() => {
    setCart(readCart());
    setNotes(readNotes());
    setPlacedOrder(readOrder());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
      sessionStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      if (placedOrder) sessionStorage.setItem(ORDER_KEY, JSON.stringify(placedOrder));
    } catch {
      // Storage can be blocked; the cart then lasts until the page is reloaded.
    }
  }, [ready, cart, notes, placedOrder]);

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

  const setNote = useCallback((itemId: string, note: string) => {
    setNotes((current) => {
      const next = { ...current };
      const text = note.trim().slice(0, NOTE_LENGTH);
      if (text) next[itemId] = text;
      else delete next[itemId];
      return next;
    });
  }, []);

  const setQty = useCallback(
    (itemId: string, qty: number) => {
      setCart((current) => setQuantity(current, itemId, qty));
      if (qty <= 0) setNote(itemId, "");
    },
    [setNote],
  );

  const address = addresses.find((item) => item.id === addressId);
  const hasAddress = address !== undefined;

  const placeOrder = useCallback(() => {
    const totals = cartTotals(cart);
    if (
      !cart.storeSlug ||
      totals.count === 0 ||
      totals.missingForMinimumCents > 0 ||
      !hasAddress
    ) {
      return false;
    }
    setPlacedOrder({
      storeSlug: cart.storeSlug,
      itemCount: totals.count,
      totalCents: totals.totalCents,
      lines: cartLines(cart).map(({ item, qty }) => {
        const note = notes[item.id];
        return note ? { itemId: item.id, qty, note } : { itemId: item.id, qty };
      }),
    });
    setCart(emptyCart);
    setNotes({});
    return true;
  }, [cart, notes, hasAddress]);

  const notify = useCallback((title: string, text: string) => {
    setNotice({ title, text });
    setNoticeOpen(true);
  }, []);
  const comingSoon = useCallback(
    () => notify(comingSoonNotice.title, comingSoonNotice.text),
    [notify],
  );

  const chooseAddress = useCallback((id: string) => setAddressId(id), []);
  const saveAddress = useCallback((saved: Address) => {
    setAddresses((current) =>
      current.some((item) => item.id === saved.id)
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [...current, saved],
    );
    setAddressId((current) => current ?? saved.id);
  }, []);
  const removeAddress = useCallback(
    (id: string) => {
      const left = addresses.filter((item) => item.id !== id);
      setAddresses(left);
      if (addressId === id) setAddressId(left[0]?.id ?? null);
    },
    [addresses, addressId],
  );

  const markRead = useCallback((id: string) => {
    setUnread((current) => current.filter((item) => item !== id));
  }, []);
  const rate = useCallback((orderNumber: string, rating: Rating) => {
    setRatings((current) => ({ ...current, [orderNumber]: rating }));
  }, []);
  const rememberSearch = useCallback((term: string) => {
    const text = term.trim();
    if (!text) return;
    setRecentSearches((current) =>
      [text, ...current.filter((item) => item.toLowerCase() !== text.toLowerCase())].slice(0, 5),
    );
  }, []);

  const value = useMemo<AppValue>(
    () => ({
      ready,
      cart,
      lines: cartLines(cart),
      totals: cartTotals(cart),
      placedOrder,
      add,
      setQty,
      notes,
      setNote,
      placeOrder,
      comingSoon,
      notify,
      addresses,
      address,
      chooseAddress,
      saveAddress,
      removeAddress,
      payment,
      setPayment,
      unread,
      markRead,
      ratings,
      rate,
      recentSearches,
      rememberSearch,
    }),
    [
      ready,
      cart,
      placedOrder,
      add,
      setQty,
      notes,
      setNote,
      placeOrder,
      comingSoon,
      notify,
      addresses,
      address,
      chooseAddress,
      saveAddress,
      removeAddress,
      payment,
      unread,
      markRead,
      ratings,
      rate,
      recentSearches,
      rememberSearch,
    ],
  );

  const currentStore = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const pendingItem = pending?.entries[0] ? getItem(pending.entries[0].itemId) : undefined;
  const nextStore = pendingItem ? getStore(pendingItem.storeSlug) : undefined;

  return (
    <AppContext.Provider value={value}>
      {children}

      <AlertDialog open={noticeOpen} onOpenChange={setNoticeOpen}>
        <AlertDialogContent className={dialogClass}>
          <AlertDialogHeader className="space-y-2 text-left">
            <AlertDialogTitle className="text-[22px] font-bold">{notice.title}</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              {notice.text}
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
                setNotes({});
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

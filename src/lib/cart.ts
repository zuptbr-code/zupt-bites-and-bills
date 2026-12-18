// Cart and money rules. All amounts are integer cents.
import { getItem, getStore, type MenuItem } from "./sample-data";

/** Zupt keeps this share of the items; the store keeps the rest. */
export const ZUPT_SHARE_PERCENT = 8;

export type Cart = { storeSlug: string | null; items: Record<string, number> };
export type CartEntry = { itemId: string; qty: number };

export const emptyCart: Cart = { storeSlug: null, items: {} };

export function formatBRL(cents: number) {
  const reais = Math.floor(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${reais},${(cents % 100).toString().padStart(2, "0")}`;
}

export function formatFee(cents: number) {
  return cents === 0 ? "Grátis" : formatBRL(cents);
}

export function countItems(cart: Cart) {
  return Object.values(cart.items).reduce((sum, qty) => sum + qty, 0);
}

/** Adds entries to the cart. A cart holds one store: another store's item is a conflict. */
export function addToCart(
  cart: Cart,
  entries: CartEntry[],
): { ok: true; cart: Cart } | { ok: false; storeSlug: string } {
  const first = entries[0];
  const firstItem = first ? getItem(first.itemId) : undefined;
  if (!firstItem) return { ok: true, cart };
  if (cart.storeSlug && cart.storeSlug !== firstItem.storeSlug && countItems(cart) > 0) {
    return { ok: false, storeSlug: firstItem.storeSlug };
  }
  const items = { ...cart.items };
  for (const entry of entries) {
    items[entry.itemId] = (items[entry.itemId] ?? 0) + entry.qty;
  }
  return { ok: true, cart: { storeSlug: firstItem.storeSlug, items } };
}

/** Empties the cart and starts again with these entries (used when switching stores). */
export function replaceCart(entries: CartEntry[]): Cart {
  const result = addToCart(emptyCart, entries);
  return result.ok ? result.cart : emptyCart;
}

/** Zero (or less) removes the item; removing the last item empties the cart. */
export function setQuantity(cart: Cart, itemId: string, qty: number): Cart {
  const items = { ...cart.items };
  if (qty <= 0) delete items[itemId];
  else items[itemId] = qty;
  return Object.keys(items).length > 0 ? { storeSlug: cart.storeSlug, items } : emptyCart;
}

export type CartLine = { item: MenuItem; qty: number; totalCents: number };

export function cartLines(cart: Cart): CartLine[] {
  const lines: CartLine[] = [];
  for (const [itemId, qty] of Object.entries(cart.items)) {
    const item = getItem(itemId);
    if (item && qty > 0) lines.push({ item, qty, totalCents: item.priceCents * qty });
  }
  return lines;
}

export function cartTotals(cart: Cart) {
  const lines = cartLines(cart);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const itemsCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
  const store = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const deliveryCents = count > 0 && store ? store.deliveryCents : 0;
  const zuptCents = Math.round((itemsCents * ZUPT_SHARE_PERCENT) / 100);
  const minOrderCents = store ? store.minOrderCents : 0;
  return {
    count,
    itemsCents,
    deliveryCents,
    totalCents: itemsCents + deliveryCents,
    storeCents: itemsCents - zuptCents,
    courierCents: deliveryCents,
    zuptCents,
    minOrderCents,
    missingForMinimumCents: count > 0 ? Math.max(0, minOrderCents - itemsCents) : 0,
  };
}

/** Price of one cart line. */
export function itemTotalCents(itemId: string, qty: number) {
  return (getItem(itemId)?.priceCents ?? 0) * qty;
}

/** Totals of a finished order, from its lines. */
export function orderTotals(lines: CartEntry[]) {
  return cartTotals(replaceCart(lines.map(({ itemId, qty }) => ({ itemId, qty }))));
}

export type PaymentMethod = "pix" | "cartao" | "dinheiro";
/** Payment always happens at delivery. `cashCents` is the note the customer will hand over. */
export type Payment = { method: PaymentMethod; cashCents: number | null };

export const paymentLabel: Record<PaymentMethod, string> = {
  pix: "Pix na entrega",
  cartao: "Cartão na entrega",
  dinheiro: "Dinheiro na entrega",
};

/** Change the courier must bring; null when the cash does not cover the total. */
export function changeCents(totalCents: number, cashCents: number) {
  return cashCents >= totalCents ? cashCents - totalCents : null;
}

/** Reads typed digits as cents: "10000" is R$ 100,00. */
export function centsFromDigits(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 7);
  return digits ? Number.parseInt(digits, 10) : 0;
}

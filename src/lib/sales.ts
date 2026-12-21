// Nota da loja e Vendas (fonte da verdade, seção 8). Money in integer cents.
import type { Catalog } from "./catalog";
import { orderCommission } from "./billing";
import { byNewest, type Order } from "./orders";
import type { Store } from "./sample-data";

/** "4,8" becomes 4.8; "Nova" (no reviews yet) becomes 0. */
function ratingNumber(rating: string) {
  const value = Number(rating.replace(",", "."));
  return Number.isFinite(value) ? value : 0;
}

/** 4.8 becomes "4,8". */
export function formatRating(value: number) {
  return value.toFixed(1).replace(".", ",");
}

/** A rating (of a store or of a courier) shows from 5 avaliações (Etapa 30, seção 15.8). */
export const MIN_RATINGS = 5;

/** A customer's rating that counts: the ones the Zupt took out do not (Etapa 30). */
function counted(order: Pick<Order, "rating">) {
  return order.rating && !order.rating.removed ? order.rating : null;
}

/**
 * The store's rating: the average of the example reviews and the ratings the customers sent
 * in the app, without the ones taken out. Below 5 avaliações it stays "Nova" (Etapa 30).
 */
export function storeRating(
  store: Pick<Store, "slug" | "rating" | "reviews">,
  orders: Pick<Order, "storeSlug" | "rating">[],
) {
  const stars = orders
    .filter((order) => order.storeSlug === store.slug && counted(order))
    .map((order) => counted(order)?.stars ?? 0);
  if (stars.length === 0) return { rating: store.rating, reviews: store.reviews };
  const reviews = store.reviews + stars.length;
  if (reviews < MIN_RATINGS) return { rating: "Nova", reviews };
  const total =
    ratingNumber(store.rating) * store.reviews + stars.reduce((sum, value) => sum + value, 0);
  return { rating: formatRating(total / reviews), reviews };
}

/** A rating with a comment, as Sobre a loja shows it (tela 33). */
export type StoreComment = {
  number: string;
  stars: number;
  /** The first name of who ordered; "Cliente" when it is not known. */
  name: string;
  date: string;
  comment: string;
};

/** The ratings sent in the app that have a comment, newest first, without the ones taken out. */
export function storeComments(orders: Order[], storeSlug: string): StoreComment[] {
  return byNewest(orders)
    .filter((order) => order.storeSlug === storeSlug && counted(order)?.comment.trim())
    .map((order) => ({
      number: order.number,
      stars: order.rating?.stars ?? 0,
      name: order.customer?.name.trim().split(/\s+/)[0] || "Cliente",
      date: order.date,
      comment: order.rating?.comment.trim() ?? "",
    }));
}

/** The catalog as the screens show it: each store with its rating up to date. */
export function withRatings(catalog: Catalog, orders: Order[]): Catalog {
  if (!orders.some((order) => counted(order))) return catalog;
  return {
    ...catalog,
    stores: catalog.stores.map((store) => ({ ...store, ...storeRating(store, orders) })),
  };
}

/**
 * Vendas: only the store's delivered orders count. Delivery fees go to the courier. From
 * Etapa 18 the commission is each order's part, summed (seção 14.8), as in the Painel da Zupt;
 * from Etapa 42 each order keeps its own percentage (`src/lib/billing.ts`).
 */
export function salesOf(orders: Order[], storeSlug: string) {
  const delivered = byNewest(
    orders.filter((order) => order.storeSlug === storeSlug && order.status === "entregue"),
  );
  const itemsCents = delivered.reduce((sum, order) => sum + order.itemsCents, 0);
  const zuptCents = delivered.reduce((sum, order) => sum + orderCommission(order), 0);
  return {
    orders: delivered,
    itemsCents,
    zuptCents,
    storeCents: itemsCents - zuptCents,
    deliveryCents: delivered.reduce((sum, order) => sum + order.deliveryCents, 0),
  };
}

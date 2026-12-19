// The Zupt owner's side (fonte da verdade, seção 8: "Situação da loja" and "Dono da Zupt").
// There is no database: the owner is whoever signs in with the owner's e-mail.
import type { Catalog } from "./catalog";
import { getStore, itemsOfStore } from "./catalog";
import type { Order, OrderStatus } from "./orders";
import { salesOf } from "./sales";
import type { Store, StoreStatus } from "./sample-data";

export type { StoreStatus } from "./sample-data";

export const OWNER_EMAIL = "dono@exemplo.com";

/** The owner is told apart only by the e-mail; signing out closes the Painel da Zupt. */
export function isOwner(signedIn: boolean, email: string) {
  return signedIn && email.trim().toLowerCase() === OWNER_EMAIL;
}

/** Nobody else can take the owner's e-mail. "start" is the e-mail the account had before. */
export function takesOwnerEmail(email: string, start = "") {
  const isOwnerEmail = (text: string) => text.trim().toLowerCase() === OWNER_EMAIL;
  return isOwnerEmail(email) && !isOwnerEmail(start);
}

export const statusNames: Record<StoreStatus, string> = {
  aguardando: "Aguardando aprovação",
  aprovada: "Aprovada",
  "nao-aprovada": "Não aprovada",
  suspensa: "Suspensa",
};

export type StatusActor = "dono" | "loja";

/** The only moves a store's situation can make (seção 8). */
const statusMoves: { from: StoreStatus; to: StoreStatus; by: StatusActor; reason: boolean }[] = [
  { from: "aguardando", to: "aprovada", by: "dono", reason: false },
  { from: "aguardando", to: "nao-aprovada", by: "dono", reason: true },
  { from: "aprovada", to: "suspensa", by: "dono", reason: true },
  { from: "suspensa", to: "aprovada", by: "dono", reason: false },
  { from: "nao-aprovada", to: "aguardando", by: "loja", reason: false },
];

export function canMoveStatus(from: StoreStatus, to: StoreStatus, by: StatusActor) {
  return statusMoves.some((move) => move.from === from && move.to === to && move.by === by);
}

export const REASON_LENGTH = 200;

export function checkReason(text: string) {
  if (!text.trim()) return "Escreva o motivo.";
  if (text.trim().length > REASON_LENGTH) return `O motivo pode ter até ${REASON_LENGTH} letras.`;
  return null;
}

/**
 * Moves the store to a new situation; null when the move is not allowed or the reason is
 * missing. Suspending closes the store at once; reactivating keeps it closed until the
 * store opens it.
 */
export function moveStoreStatus(
  catalog: Catalog,
  slug: string,
  to: StoreStatus,
  by: StatusActor,
  reason = "",
): Catalog | null {
  const store = getStore(slug, catalog);
  const move = statusMoves.find(
    (one) => store && one.from === store.status && one.to === to && one.by === by,
  );
  if (!store || !move) return null;
  if (move.reason && checkReason(reason)) return null;
  return {
    ...catalog,
    stores: catalog.stores.map((one) =>
      one.slug === slug
        ? {
            ...one,
            status: to,
            statusReason: move.reason ? reason.trim() : "",
            // Only an approved store can be open, so every move leaves it closed: the
            // store opens it when it wants (after approval or reactivation).
            open: false,
          }
        : one,
    ),
  };
}

/** The filters of the Lojas screen (tela 41), "Todas" first. */
export const storeFilters = [
  { id: "todas", name: "Todas" },
  { id: "aguardando", name: "Aguardando aprovação" },
  { id: "aprovada", name: "Aprovadas" },
  { id: "suspensa", name: "Suspensas" },
  { id: "nao-aprovada", name: "Não aprovadas" },
] as const;

export type StoreFilter = (typeof storeFilters)[number]["id"];

export function storesIn(catalog: Catalog, filter: StoreFilter): Store[] {
  return filter === "todas"
    ? catalog.stores
    : catalog.stores.filter((store) => store.status === filter);
}

const inProgress: OrderStatus[] = ["aguardando", "aceito", "preparando", "saiu", "chegou"];

/** The numbers of the Início do dono (tela 40). */
export function ownerSummary(catalog: Catalog, orders: Order[]) {
  // The same sums as Vendas, store by store, so both screens always agree.
  const slugs = [...new Set(orders.map((order) => order.storeSlug))];
  const sales = slugs.map((slug) => salesOf(orders, slug));
  return {
    zuptCents: sales.reduce((sum, one) => sum + one.zuptCents, 0),
    itemsCents: sales.reduce((sum, one) => sum + one.itemsCents, 0),
    delivered: sales.reduce((sum, one) => sum + one.orders.length, 0),
    inProgress: orders.filter((order) => inProgress.includes(order.status)).length,
    approved: catalog.stores.filter((store) => store.status === "aprovada").length,
    waiting: catalog.stores.filter((store) => store.status === "aguardando").length,
  };
}

/** How many items a store lists (deleted ones left out), for the owner's store screen. */
export function itemCount(catalog: Catalog, slug: string) {
  return itemsOfStore(slug, catalog).length;
}

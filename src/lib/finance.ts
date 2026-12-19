// Períodos e números do Painel da Zupt (fonte da verdade, seção 14.8: "Períodos" and
// "Financeiro"). Money in integer cents; orders count by the full day they were placed.
import type { Catalog } from "./catalog";
import { addDays, dayKey } from "./dates";
import type { Order } from "./orders";
import { ZUPT_PERCENT } from "./sales";
import type { Store } from "./sample-data";

/** The periods of Pedidos (tela 43). "Tudo" is only there; it starts there too. */
export const periods = [
  { id: "hoje", name: "Hoje" },
  { id: "7-dias", name: "7 dias" },
  { id: "30-dias", name: "30 dias" },
  { id: "este-mes", name: "Este mês" },
  { id: "mes-passado", name: "Mês passado" },
  { id: "tudo", name: "Tudo" },
] as const;

export type PeriodId = (typeof periods)[number]["id"];

/** The first and last full day of a period ("2026-12-01" to "2026-12-19"); null is "Tudo". */
export function periodRange(id: PeriodId, now: Date): { from: string; to: string } | null {
  const today = dayKey(now);
  switch (id) {
    case "hoje":
      return { from: today, to: today };
    case "7-dias":
      return { from: dayKey(addDays(now, -6)), to: today };
    case "30-dias":
      return { from: dayKey(addDays(now, -29)), to: today };
    case "este-mes":
      return { from: dayKey(new Date(now.getFullYear(), now.getMonth(), 1)), to: today };
    case "mes-passado":
      return {
        from: dayKey(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        // Day 0 of this month is the last day of the month before.
        to: dayKey(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    case "tudo":
      return null;
  }
}

/** The orders placed inside the period (the full days compare as text). */
export function ordersInPeriod(orders: Order[], id: PeriodId, now: Date) {
  const range = periodRange(id, now);
  if (!range) return orders;
  return orders.filter((order) => order.day >= range.from && order.day <= range.to);
}

/** The Zupt's 8% of one order's items, the same sum as the order's split (tela 44). */
export function orderCommission(order: Pick<Order, "itemsCents">) {
  return Math.round((order.itemsCents * ZUPT_PERCENT) / 100);
}

/**
 * The numbers of a group of orders: only the delivered ones count. The commission is each
 * order's 8%, summed. The ticket médio is null when nothing was delivered (shows "—").
 */
export function salesTotals(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "entregue");
  const itemsCents = delivered.reduce((sum, order) => sum + order.itemsCents, 0);
  return {
    delivered: delivered.length,
    itemsCents,
    zuptCents: delivered.reduce((sum, order) => sum + orderCommission(order), 0),
    ticketCents: delivered.length > 0 ? Math.round(itemsCents / delivered.length) : null,
  };
}

/** Vendido em itens, day by day, for the last days up to today (oldest first). */
export function dailySales(orders: Order[], now: Date, days = 30) {
  return Array.from({ length: days }, (_, index) => {
    const day = dayKey(addDays(now, index - days + 1));
    return {
      day,
      itemsCents: salesTotals(orders.filter((order) => order.day === day)).itemsCents,
    };
  });
}

/** The stores that sold most this month, in items; only stores with a delivered order. */
export function topStores(orders: Order[], catalog: Catalog, now: Date, count = 5) {
  const month = ordersInPeriod(orders, "este-mes", now);
  return catalog.stores
    .map((store) => ({
      store,
      ...salesTotals(month.filter((order) => order.storeSlug === store.slug)),
    }))
    .filter((one) => one.delivered > 0)
    .sort((a, b) => b.itemsCents - a.itemsCents || a.store.name.localeCompare(b.store.name))
    .slice(0, count);
}

/** "2026-12-19" becomes "19/12/2026": the tables of the Painel da Zupt show the year. */
export function fullDate(day: string) {
  const [year, month, date] = day.split("-");
  return year && month && date ? `${date}/${month}/${year}` : day;
}

/** "19/12/2026 19:04": the day and the time the order was placed (the time when known). */
export function orderDateTime(order: Pick<Order, "day" | "times">) {
  const time = order.times.aguardando;
  return time ? `${fullDate(order.day)} ${time}` : fullDate(order.day);
}

/** Lowercase, with no accents and no extra spaces, so "cantina" finds "Cantina da Nona". */
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Busca de Lojas (tela 41): by the store's name. */
export function searchStores(stores: Store[], text: string) {
  const wanted = plain(text);
  return wanted ? stores.filter((store) => plain(store.name).includes(wanted)) : stores;
}

/** Busca de Pedidos (tela 43): by the order number, the store's name or the customer's name. */
export function searchOrders(orders: Order[], text: string, catalog: Catalog) {
  const wanted = plain(text);
  if (!wanted) return orders;
  const storeName = new Map(catalog.stores.map((store) => [store.slug, plain(store.name)]));
  return orders.filter(
    (order) =>
      order.number.includes(wanted) ||
      (storeName.get(order.storeSlug) ?? "").includes(wanted) ||
      plain(order.customer?.name ?? "").includes(wanted),
  );
}

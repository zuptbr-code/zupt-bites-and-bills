// Polimento 73 (seção 12, item 73; pedido do dono em 27/12/2026): há quanto tempo o cliente não
// compra, na impressão. Só as regras: conta os pedidos dele nesta loja, pelo que o Painel da loja
// já tem (nenhum dado novo sai do banco).
import { dayKey } from "./dates";
import type { Order } from "./orders";
import { phoneDigits } from "./validation";

/** Refused or cancelled orders do not count as a purchase. */
const NOT_BOUGHT = new Set(["recusado", "cancelado"]);

/** Who placed the order: the account; on orders without it, the celular. */
export function customerKeyOf(order: Pick<Order, "customerId" | "customer" | "deletedAccount">) {
  if (order.deletedAccount) return null;
  if (order.customerId) return `conta:${order.customerId}`;
  const digits = phoneDigits(order.customer?.phone ?? "");
  return digits ? `celular:${digits}` : null;
}

/** Whole days from one day ("2026-12-01") to another. */
export function daysBetween(from: string, to: string) {
  const at = (day: string) => {
    const [year, month, date] = day.split("-").map(Number);
    return Date.UTC(year ?? 0, (month ?? 1) - 1, date ?? 1);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}

type Part = Pick<
  Order,
  "number" | "storeSlug" | "status" | "day" | "customerId" | "customer" | "deletedAccount"
>;

/** The customer's purchases in this store placed before this order, the newest last. */
export function purchasesBefore(order: Part, orders: Part[]) {
  const key = customerKeyOf(order);
  if (!key) return [];
  return orders
    .filter(
      (other) =>
        other.storeSlug === order.storeSlug &&
        Number(other.number) < Number(order.number) &&
        !NOT_BOUGHT.has(other.status) &&
        customerKeyOf(other) === key,
    )
    .sort((a, b) => Number(a.number) - Number(b.number));
}

/** From 60 days on, "Voltou depois de 2 meses". */
const BACK_AFTER_DAYS = 60;

/**
 * The line of the comanda: "CLIENTE NOVO: 1º pedido na loja", "8º pedido. O último foi há 25
 * dias" or "Voltou depois de 3 meses (5º pedido)"; null when the customer is unknown.
 */
export function historyText(order: Part, orders: Part[]): string | null {
  if (!customerKeyOf(order)) return null;
  const before = purchasesBefore(order, orders);
  const nth = before.length + 1;
  const last = before.at(-1);
  if (!last) return "CLIENTE NOVO: 1º pedido na loja";
  const days = Math.max(0, daysBetween(last.day || dayKey(new Date()), order.day));
  if (days >= BACK_AFTER_DAYS) {
    const months = Math.floor(days / 30);
    return `Voltou depois de ${months} meses (${nth}º pedido)`;
  }
  const when = days === 0 ? "hoje" : days === 1 ? "ontem" : `há ${days} dias`;
  return `${nth}º pedido. O último foi ${when}`;
}

// Polimento 82: "Aceitar pedidos automático" (Configurações da loja). The switch is kept on this
// device, like the printer: the order is accepted by the device that has the Painel open (and the
// printer), so two devices of the same store never accept the same order twice. The rules only;
// the screen is in `src/components/useAutoAccept.ts`.
import type { Order } from "./orders";
import type { PrinterSettings } from "./print";

/** The stores (by slug) with "Aceitar pedidos automático" on, on this device. */
export const AUTO_ACCEPT_KEY = "zupt:aceitar-automatico";

/** The stores of the saved text; anything else means none. */
export function readAutoAccept(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value)
      ? [...new Set(value.filter((slug): slug is string => typeof slug === "string"))]
      : [];
  } catch {
    return [];
  }
}

/** The list with the store's switch on or off. */
export function withAutoAccept(list: string[], slug: string, on: boolean): string[] {
  const others = list.filter((one) => one !== slug);
  return on ? [...others, slug] : others;
}

/** The store's orders waiting for it that this device has not tried to accept yet. */
export function ordersToAccept(
  orders: Pick<Order, "number" | "storeSlug" | "status">[],
  slug: string,
  tried: ReadonlySet<string>,
): string[] {
  return orders
    .filter(
      (order) =>
        order.storeSlug === slug && order.status === "aguardando" && !tried.has(order.number),
    )
    .map((order) => order.number);
}

/**
 * Whether the order accepted alone is also printed: "Imprimir ao aceitar o pedido" on and the
 * printer connected directly. The print window needs a person in front of it, so it does not
 * open by itself.
 */
export function printsAlone(printer: PrinterSettings | null | undefined): boolean {
  return printer?.printOnAccept === true && printer.mode === "direto";
}

/** The line under the switch, in Configurações da loja. */
export function autoAcceptText(on: boolean, printer: PrinterSettings | null | undefined): string {
  if (!on) return "Neste aparelho, com o Painel aberto";
  return printsAlone(printer)
    ? "Neste aparelho, com o Painel aberto. Já sai impresso"
    : "Neste aparelho, com o Painel aberto";
}

// Polimento 50 (pedido do dono, 26/12/2026): on Pedidos, the card of an order in progress shows
// the steps of the order in a small bar, with the step it is in painted pink.
import type { OrderStatus } from "./orders";

export const CARD_STEPS = ["Enviado", "Aceito", "Preparo", "Saiu", "Chegou"] as const;

/** Where the order is in the bar: "Pronto para retirar" still counts as the Preparo. */
export function cardStep(status: OrderStatus) {
  switch (status) {
    case "aguardando":
      return 0;
    case "aceito":
      return 1;
    case "preparando":
    case "pronto":
      return 2;
    case "saiu":
      return 3;
    default:
      return 4;
  }
}

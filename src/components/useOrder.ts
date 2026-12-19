import { useApp } from "@/components/AppProvider";
import type { Order } from "@/lib/orders";

/** An order by number, from every order in the app (the examples included). */
export function useOrder(number: string): Order | undefined {
  const { orders } = useApp();
  return orders.find((order) => order.number === number);
}

/**
 * The customer's side: an order of a deleted account is gone from Pedidos (seção 8,
 * Excluir minha conta), so its screens say it was not found. The store still sees it.
 */
export function useMyOrder(number: string): Order | undefined {
  const order = useOrder(number);
  return order?.deletedAccount ? undefined : order;
}

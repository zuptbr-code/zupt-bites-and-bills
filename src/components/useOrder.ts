import { useApp } from "@/components/AppProvider";
import type { Order } from "@/lib/orders";

/** An order by number, from every order in the app (the examples included). */
export function useOrder(number: string): Order | undefined {
  const { orders } = useApp();
  return orders.find((order) => order.number === number);
}

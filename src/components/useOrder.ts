import { useApp } from "@/components/AppProvider";
import { exampleOrder, findOrder, type OrderRecord } from "@/lib/sample-data";

/** An order by number. The order in progress carries what was just sent from the bag. */
export function useOrder(number: string): OrderRecord | undefined {
  const { placedOrder } = useApp();
  const order = findOrder(number);
  if (order && number === exampleOrder.number && placedOrder) {
    return { ...order, storeSlug: placedOrder.storeSlug, lines: placedOrder.lines };
  }
  return order;
}

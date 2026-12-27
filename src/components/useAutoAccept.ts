// Polimento 82: "Aceitar pedidos automático". While the Painel da loja is open on this device and
// the switch is on, a new order is accepted by itself (once per order), with the short sound of
// a new order and, when the printer is connected directly with "Imprimir ao aceitar o pedido",
// the comanda. With the Painel closed, the order waits for the store as before.
import { useEffect, useSyncExternalStore } from "react";

import { useApp } from "@/components/AppProvider";
import { ring, useSoundUnlocked } from "@/components/useNewOrderSound";
import { usePrint } from "@/components/usePrinter";
import {
  AUTO_ACCEPT_KEY,
  ordersToAccept,
  printsAlone,
  readAutoAccept,
  withAutoAccept,
} from "@/lib/auto-accept";
import { clockNow } from "@/lib/clock";
import { addMinutes, clockTime } from "@/lib/dates";
import type { Store } from "@/lib/sample-data";

let list: string[] | null = null;
const listeners = new Set<() => void>();
// The orders this tab already tried to accept: each one is tried only once.
const tried = new Set<string>();

function current(): string[] {
  if (list) return list;
  try {
    list = readAutoAccept(localStorage.getItem(AUTO_ACCEPT_KEY));
  } catch {
    list = [];
  }
  return list;
}

/** Turns "Aceitar pedidos automático" on or off for the store, on this device. */
export function setAutoAccept(slug: string, on: boolean) {
  list = withAutoAccept(current(), slug, on);
  try {
    localStorage.setItem(AUTO_ACCEPT_KEY, JSON.stringify(list));
  } catch {
    // Without storage the switch lasts until the Painel closes.
  }
  for (const listener of listeners) listener();
}

/** Whether "Aceitar pedidos automático" is on for the store, on this device. */
export function useAutoAcceptOn(slug: string) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current().includes(slug),
    () => false,
  );
}

/** Used once by the frame of every screen of the store: accepts the new orders by itself. */
export function useAutoAccept(store: Store | undefined) {
  const { ready, orders, moveOrder } = useApp();
  const { printOrder } = usePrint();
  const on = useAutoAcceptOn(store?.slug ?? "");
  const unlocked = useSoundUnlocked();
  useEffect(() => {
    if (!ready || !store || !on) return;
    const numbers = ordersToAccept(orders, store.slug, tried);
    if (numbers.length === 0) return;
    let accepted = 0;
    for (const number of numbers) {
      tried.add(number);
      const order = orders.find((one) => one.number === number);
      if (!order || !moveOrder(number, "aceito")) continue;
      accepted += 1;
      // The same time the customer is told (Polimento 76), on the comanda.
      if (printsAlone(store.printer)) {
        const arrival = order.arrival ?? addMinutes(clockTime(clockNow()), store.minutes);
        void printOrder({ ...order, arrival }, store);
      }
    }
    // The order does not wait, so the sound of a new order plays once.
    if (accepted > 0 && store.newOrderSound && unlocked) ring();
  }, [ready, store, on, orders, moveOrder, printOrder, unlocked]);
}

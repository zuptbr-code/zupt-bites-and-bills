/**
 * Polimento 34 (pedido do dono, 24/12/2026): when the store receives the order, the phone vibrates
 * lightly, twice, so it feels different from the light buzz of putting an item in the bag
 * (Polimento 5). Only where the phone lets a site do it: the iPhone does not.
 */
export const ORDER_BUZZ: readonly number[] = [12, 70, 12];

export function buzzOrderSent() {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    navigator.vibrate([...ORDER_BUZZ]);
  }
}

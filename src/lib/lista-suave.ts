/**
 * Polimento 53 (pedido do dono, 26/12/2026): on Pedidos, the earlier orders come in one after the
 * other, lightly. Only the first 8 wait their turn, so a long list does not keep the customer
 * waiting; still for whoever turned the animations off.
 */
export const LIST_IN =
  "animate-in fade-in-0 slide-in-from-bottom-2 duration-300 ease-out fill-mode-backwards motion-reduce:animate-none";

export const LIST_STEP_MS = 60;
export const LIST_MAX_WAITING = 8;

/** How long the order in this place of the list waits before coming in. */
export function listDelay(index: number) {
  return Math.min(Math.max(index, 0), LIST_MAX_WAITING - 1) * LIST_STEP_MS;
}

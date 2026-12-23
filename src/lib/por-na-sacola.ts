/**
 * Polimento 5 (pedido do dono, 23/12/2026): putting an item in the bag with some emotion. The
 * "+" gives a little jump, the phone vibrates lightly (on Android: the iPhone does not let a site
 * vibrate), the item's photo flies to the bag bar, and the bar slides up and shows what is still
 * missing for the store's minimum order, with a line filling up.
 */

/** How long the phone vibrates, in milliseconds: a light touch. */
export const BUZZ_MS = 12;

/** How full the line of the minimum order is: from 0 (empty) to 1 (the minimum was reached). */
export function minimumFill(itemsCents: number, minOrderCents: number): number {
  if (!Number.isFinite(itemsCents) || !Number.isFinite(minOrderCents) || minOrderCents <= 0) {
    return 1;
  }
  return Math.min(1, Math.max(0, itemsCents / minOrderCents));
}

/** A place on the screen, as the browser measures it. */
export type Box = { left: number; top: number; width: number; height: number };

/**
 * How the flying photo moves: from its place in the list (`from`) to the round count of the bag
 * bar (`to`), getting as small as the count, its middle on the middle of the count. Counted from
 * the photo's top left corner. Nothing (null) when a measure is missing.
 */
export function flightTo(from: Box, to: Box): { x: number; y: number; scale: number } | null {
  const all = [from.left, from.top, from.width, from.height, to.left, to.top, to.width, to.height];
  if (!all.every(Number.isFinite) || from.width <= 0 || from.height <= 0) return null;
  const scale = Math.max(0, Math.min(to.width / from.width, to.height / from.height));
  return {
    x: Math.round(to.left + to.width / 2 - from.left - (from.width * scale) / 2),
    y: Math.round(to.top + to.height / 2 - from.top - (from.height * scale) / 2),
    scale,
  };
}

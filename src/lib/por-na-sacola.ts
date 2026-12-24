/**
 * Polimento 5 (pedido do dono, 23/12/2026): putting an item in the bag with some emotion. The
 * "+" gives a little jump, the phone vibrates lightly (on Android: the iPhone does not let a site
 * vibrate), the item's photo flies to the bag bar, and the bar slides up and shows what is still
 * missing for the store's minimum order, with a line filling up.
 */

/** How long the phone vibrates, in milliseconds: a light touch. */
export const BUZZ_MS = 12;

/**
 * The little jump of the "+" and of the bag count, as the browser animates it: up a quarter,
 * a little under, and back.
 */
export const JUMP_FRAMES: Keyframe[] = [
  { transform: "scale(1)" },
  { transform: "scale(1.25)", offset: 0.35 },
  { transform: "scale(0.94)", offset: 0.7 },
  { transform: "scale(1)" },
];
export const JUMP_MS = 380;

/**
 * Polimento 26 (pedido do dono, 24/12/2026): "Adicionar" on the item page put the item in the
 * bag. Back in the store, the bag count gives the same little jump as the "+" (and the bag bar
 * slides up when it was the first item), after the photo made its way back (Polimento 22).
 */
let bagJump: { first: boolean } | null = null;

/** The item page says the store must make the bag jump when it opens. */
export function jumpBagOnReturn(first: boolean) {
  bagJump = { first };
}

/** The store reads it once: whether the bag jumps, and whether the bar slides up. */
export function takeBagJump() {
  const jump = bagJump;
  bagJump = null;
  return jump;
}

/** How long the store waits before the jump: the photo coming back takes 0.36 s. */
export const BAG_JUMP_DELAY_MS = 380;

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

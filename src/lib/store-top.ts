/**
 * Polimento 2 (pedido do dono, 23/12/2026): the top of the store page follows the scroll. The
 * cover goes up slower than the list, and a thin bar with "Voltar", the store name and the lupa
 * shows at the top when the round buttons of the cover leave the screen.
 */

/** The cover photo goes down in its frame by this part of the scroll: it goes up at 60% speed. */
export const COVER_SLOWER = 0.4;

/** The thin bar shows once the page went up this much: the round buttons of the cover leaving. */
export const TOP_BAR_FROM = 48;

/** How far down the cover photo goes inside its frame, for a page scrolled by `scrolled`. */
export function coverShift(scrolled: number, coverHeight: number): number {
  if (!(scrolled > 0) || !(coverHeight > 0)) return 0;
  return Math.round(Math.min(scrolled, coverHeight) * COVER_SLOWER * 10) / 10;
}

/** Whether the thin bar shows, for a page scrolled by `scrolled`. */
export function topBarShows(scrolled: number): boolean {
  return scrolled >= TOP_BAR_FROM;
}

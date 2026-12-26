/**
 * Polimento 54 (pedido do dono, 26/12/2026): on Pedidos, "Repetir" answers the touch: the button
 * sinks lightly and shows "Pondo na sacola…" until the Sacola opens. While it shows, another touch
 * does not put the order in the bag twice. If the Sacola does not open (no internet, for example),
 * the button goes back to "Repetir" after a while.
 */
export const REPEATING_TEXT = "Pondo na sacola…";
export const REPEAT_BACK_MS = 4000;

/** What the screen reader hears on the button. */
export function repeatLabel(date: string, repeating: boolean) {
  return repeating ? `Pondo na sacola o pedido de ${date}` : `Repetir o pedido de ${date}`;
}

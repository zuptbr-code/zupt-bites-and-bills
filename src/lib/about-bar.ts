// Polimento 16 (pedido do dono, 23/12/2026): the fixed button at the bottom of Sobre a loja.
import { minimumFill } from "./por-na-sacola";

export type AboutBar =
  | { kind: "cardapio" }
  | { kind: "sacola"; count: number; itemsCents: number; missingCents: number; fill: number };

/**
 * "Ver sacola" with the value while the bag has items of this store; else "Ver cardápio" (the bag
 * empty, or with items of another store). In the prévia nothing is ordered: always "Ver cardápio".
 * Under the store's minimum, the bar also says how much is missing, as on the store page.
 */
export function aboutBar(
  storeSlug: string,
  cart: { storeSlug: string | null },
  totals: {
    count: number;
    itemsCents: number;
    minOrderCents: number;
    missingForMinimumCents: number;
  },
  preview: boolean,
): AboutBar {
  if (preview || totals.count === 0 || cart.storeSlug !== storeSlug) return { kind: "cardapio" };
  return {
    kind: "sacola",
    count: totals.count,
    itemsCents: totals.itemsCents,
    missingCents: totals.missingForMinimumCents,
    fill: minimumFill(totals.itemsCents, totals.minOrderCents),
  };
}

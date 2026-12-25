import { z } from "zod";

/**
 * Polimento 44 (pedido do dono, 25/12/2026): on the order page, "Como foi o pedido?" shows five
 * stars; the tapped star opens Avaliar with that grade already marked (?nota=1 to 5). The customer
 * still confirms there. Anything else in the link is ignored: Avaliar opens as before.
 */
export const rateSearch = z.object({
  nota: z.coerce.number().int().min(1).max(5).optional().catch(undefined),
});

export const QUICK_STARS = [1, 2, 3, 4, 5] as const;

export function quickStarLabel(stars: number, storeName: string) {
  return `Dar nota ${stars} de 5 para ${storeName}`;
}

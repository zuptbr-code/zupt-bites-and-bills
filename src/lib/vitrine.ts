/**
 * Polimento 4 (pedido do dono, 23/12/2026): items that look like a shop window. The photo of the
 * tapped item grows into the big photo of the item page: the browser moves it between the two
 * pages (a "view transition"), with this name on both photos. The animation is in styles.css.
 * Where the phone's browser cannot do it, the item page just opens, as before.
 */
export const ITEM_PHOTO = "foto-do-item";

/**
 * Polimento 22 (7.56): going back to the store (Voltar, or after "Adicionar"), the big photo makes
 * the way back and shrinks into the photo of the item in the list. The item page says which item
 * it was; the store page takes it once, when it shows.
 */
let returning: string | null = null;

export function returnFrom(itemId: string) {
  returning = itemId;
}

export function takeReturning(): string | null {
  const itemId = returning;
  returning = null;
  return itemId;
}

/** How long the name stays on the photo in the list: the way back takes 0.36 s. */
export const RETURN_NAME_MS = 1000;

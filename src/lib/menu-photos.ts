// Polimento 14 (pedido do dono, 23/12/2026): Fotos do cardápio, on Sobre a loja.
import { menuGroups, type Catalog } from "./catalog";

/** A taste of the menu: at most this many photos; the whole menu is on the store page. */
export const MENU_PHOTOS_MAX = 12;

/**
 * The items of the strip: the ones with a photo that are not paused, in the order of the menu
 * (each item once, as on the store page), up to MENU_PHOTOS_MAX.
 */
export function menuPhotos(slug: string, catalog?: Catalog) {
  return menuGroups(slug, catalog)
    .flatMap((group) => group.items)
    .filter((item) => item.photo !== "" && item.available)
    .slice(0, MENU_PHOTOS_MAX);
}

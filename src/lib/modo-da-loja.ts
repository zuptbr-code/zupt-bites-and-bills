// Etapa 115 (docs/plano-so-pelo-link.md, seção 4): o modo da loja. Whoever opens the link (or the
// QR code) of a "Loja só pelo link" sees the Zupz as the store's own app: the "Início" and the
// "Buscar" open the store page, the bottom bar has no "Buscar", the store page has no arrow to the
// Início (it is the Início now, with the bottom bar), the empty bag and the refused or cancelled
// order go back to the store, and the Perfil has no "Quero vender no Zupz" nor "Quero fazer
// entregas" (D6). It starts only by the link of the store (the first page of the visit) and ends
// when another store's page opens or when the store turns the switch off (D7). It is kept only on
// this device, with no change in the banco. The rules only; the device part is in
// `src/components/StoreMode.tsx`.
import { getStore, isLinkOnly, storeShows, type Catalog } from "./catalog";
import type { Store } from "./sample-data";

/** The store of the store mode on this device (only its slug). */
export const STORE_MODE_KEY = "zupt:modo-da-loja";

// The same shape `slugify` gives: lower case letters and numbers joined by "-".
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** The slug of the saved text; anything else means the Zupz normal (null). */
export function readStoreMode(raw: string | null | undefined): string | null {
  const slug = (raw ?? "").trim();
  return slug.length > 0 && slug.length <= 100 && SLUG.test(slug) ? slug : null;
}

/**
 * Ajuste do teste no celular (a), pedido do dono em 02/01/2027: the mark on the page (`<html>`)
 * that shows the drawing of the store page while the Início or the Buscar wait, in the store mode.
 */
export const STORE_MODE_SKETCH = "data-modo-da-loja";

/**
 * The server does not know the store mode (it is kept only on the phone), so its Início and its
 * Buscar bring two drawings: this small script, run by the phone before the page shows, puts the
 * mark when a store mode is saved, and only the drawing of the store page shows (styles.css). The
 * same reading as `readStoreMode`; without the storage, nothing changes.
 */
export function storeModeSketchScript(): string {
  const key = JSON.stringify(STORE_MODE_KEY);
  const mark = JSON.stringify(STORE_MODE_SKETCH);
  return `try{var s=(localStorage.getItem(${key})||"").trim();if(s.length<=100&&${SLUG}.test(s))document.documentElement.setAttribute(${mark},"")}catch(e){}`;
}

/** The address of a page written one way only (no "/" at the end, letters decoded). */
export function pagePath(pathname: string): string {
  let path = pathname;
  try {
    path = decodeURI(pathname);
  } catch {
    // A broken address stays as it was written.
  }
  path = path.replace(/\/+$/, "");
  return path === "" ? "/" : path;
}

/**
 * Whether the page open now is the first page of the visit (the link or the QR code opened), and
 * the person has not gone to another page since.
 */
export function onFirstPage(first: string | null, pathname: string, leftFirst: boolean) {
  return !leftFirst && first !== null && pagePath(first) === pagePath(pathname);
}

/** Whether the store makes a store mode: "Loja só pelo link" on, and the customers see it. */
export function storeModeStore(store: Store | undefined, catalog?: Catalog): store is Store {
  return store !== undefined && isLinkOnly(store) && storeShows(store, catalog);
}

/**
 * The store mode after a store page opens (never the preview of the panels): the same store keeps
 * it; another store ends it (D7) and starts it for itself only when its page is the link opened
 * (`startsHere`: the first page of the visit, and a "Loja só pelo link").
 */
export function modeAfterOpening(
  mode: string | null,
  opened: string,
  startsHere: boolean,
): string | null {
  if (mode === opened) return mode;
  return startsHere ? opened : null;
}

/** Whether the saved store mode ends now: its store turned the switch off (or lost the liberation). */
export function storeModeEnds(mode: string | null, catalog: Catalog): boolean {
  if (mode === null) return false;
  const store = getStore(mode, catalog);
  return store !== undefined && !isLinkOnly(store);
}

/**
 * The store of the store mode while it counts, null in the Zupz normal: the saved store, still a
 * "Loja só pelo link" that the customers see, with its city not closed (`cityOpen`, undefined
 * while reading), so that its page opens.
 */
export function activeStoreMode(
  mode: string | null,
  catalog: Catalog,
  cityOpen: boolean | undefined,
): string | null {
  if (mode === null) return null;
  return storeModeStore(getStore(mode, catalog), catalog) && cityOpen !== false ? mode : null;
}

export type BottomTab = "inicio" | "buscar" | "pedidos" | "perfil";
const ALL_TABS: readonly BottomTab[] = ["inicio", "buscar", "pedidos", "perfil"];

/** The tabs of the bottom bar: without "Buscar" in the store mode. */
export function bottomTabsOf(mode: string | null): readonly BottomTab[] {
  return mode === null ? ALL_TABS : ALL_TABS.filter((tab) => tab !== "buscar");
}

/**
 * Where each "Início" and each "Voltar" that goes to the Início takes: the store page in the store
 * mode (the Início of the store), the Início of the Zupz otherwise.
 */
export function homeOf(mode: string | null): { to: "/" } | { to: "/loja/$slug"; slug: string } {
  return mode === null ? { to: "/" } : { to: "/loja/$slug", slug: mode };
}

/** Whether the store page shows the arrow to the Início: not on the store of the store mode. */
export function storePageBack(mode: string | null, slug: string, preview: boolean) {
  return preview || mode !== slug;
}

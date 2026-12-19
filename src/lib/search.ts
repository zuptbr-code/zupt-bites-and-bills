// Search rules shared by the start and search screens.
import { menuItems, stores, type CategoryId, type Store } from "./sample-data";

/** Compares text without caring about accents or capital letters. */
export function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export const storeFilters: { id: string; name: string; test: (store: Store) => boolean }[] = [
  { id: "ate30", name: "Até 30 min", test: (store) => store.minutes <= 30 },
  { id: "gratis", name: "Entrega grátis", test: (store) => store.deliveryCents === 0 },
  {
    id: "nota",
    name: "Nota 4,5 ou mais",
    test: (store) => Number(store.rating.replace(",", ".")) >= 4.5,
  },
  { id: "semminimo", name: "Sem pedido mínimo", test: (store) => store.minOrderCents === 0 },
];

/** Stores and items for a search. Items only show once something is typed. */
export function searchCatalog(query: { term: string; filters: string[]; category?: CategoryId }) {
  const term = plain(query.term.trim());
  const tests = storeFilters.filter((filter) => query.filters.includes(filter.id));
  const allowed = stores.filter(
    (store) =>
      (!query.category || store.category === query.category) &&
      tests.every((filter) => filter.test(store)),
  );
  if (!term) return { stores: allowed, items: [] };
  return {
    stores: allowed.filter((store) => plain(`${store.name} ${store.kind}`).includes(term)),
    items: menuItems.filter(
      (item) =>
        allowed.some((store) => store.slug === item.storeSlug) &&
        plain(`${item.name} ${item.description}`).includes(term),
    ),
  };
}

/** The items of one store whose name or description has the typed text. */
export function searchStore(storeSlug: string, term: string) {
  const text = plain(term.trim());
  const items = menuItems.filter((item) => item.storeSlug === storeSlug);
  return text
    ? items.filter((item) => plain(`${item.name} ${item.description}`).includes(text))
    : items;
}

// Search rules shared by the start and search screens.
import { deliveryFor, itemsOfStore, listedStores } from "./catalog";
import type { CategoryId, Store } from "./sample-data";

/** Compares text without caring about accents or capital letters. */
export function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** `district` is the bairro of the chosen address (Etapa 41: the fee there). */
export const storeFilters: {
  id: string;
  name: string;
  test: (store: Store, district?: string | null) => boolean;
}[] = [
  { id: "ate30", name: "Até 30 min", test: (store) => store.minutes <= 30 },
  {
    id: "gratis",
    name: "Entrega grátis",
    test: (store, district) => deliveryFor(store, district) === 0,
  },
  {
    id: "nota",
    name: "Nota 4,5 ou mais",
    test: (store) => Number(store.rating.replace(",", ".")) >= 4.5,
  },
  { id: "semminimo", name: "Sem pedido mínimo", test: (store) => store.minOrderCents === 0 },
];

/** Stores and items for a search. Items only show once something is typed. */
export function searchCatalog(query: {
  term: string;
  filters: string[];
  category?: CategoryId;
  district?: string | null;
  /** Etapa 112 (docs/plano-cidades.md): only the stores of the customer's city. */
  shows?: (store: Store) => boolean;
}) {
  const term = plain(query.term.trim());
  const tests = storeFilters.filter((filter) => query.filters.includes(filter.id));
  // Etapa 114: the "Loja só pelo link" stays out (its link still opens).
  const allowed = listedStores().filter(
    (store) =>
      (query.shows?.(store) ?? true) &&
      (!query.category || store.category === query.category) &&
      tests.every((filter) => filter.test(store, query.district)),
  );
  if (!term) return { stores: allowed, items: [] };
  return {
    stores: allowed.filter((store) => plain(`${store.name} ${store.kind}`).includes(term)),
    items: allowed
      .flatMap((store) => itemsOfStore(store.slug))
      .filter((item) => plain(`${item.name} ${item.description}`).includes(term)),
  };
}

/** The items of one store whose name or description has the typed text. */
export function searchStore(storeSlug: string, term: string) {
  const text = plain(term.trim());
  const items = itemsOfStore(storeSlug);
  return text
    ? items.filter((item) => plain(`${item.name} ${item.description}`).includes(text))
    : items;
}

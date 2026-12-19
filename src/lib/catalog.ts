// The stores, their items and their couriers as the stores edit them (fonte da verdade, F6).
// Everything starts from the examples in sample-data.ts and lives in this browser tab:
// there is no database. The AppProvider keeps the current catalog here, so every rule
// (bag, orders, search) reads the same stores and items the screens show.
import { centsFromDigits } from "./cart";
import type { Courier } from "./orders";
import {
  menuItems as sampleItems,
  sampleCouriers,
  stores as sampleStores,
  type CategoryId,
  type MenuItem,
  type Store,
} from "./sample-data";
import { checkPhone, formatPhone } from "./validation";

export type Catalog = {
  stores: Store[];
  items: MenuItem[];
  couriers: Record<string, Courier[]>;
};

export const sampleCatalog: Catalog = {
  stores: sampleStores,
  items: sampleItems,
  couriers: sampleCouriers,
};

let current: Catalog = sampleCatalog;

/** Called by the AppProvider whenever the catalog changes. */
export function setCurrentCatalog(catalog: Catalog) {
  current = catalog;
}

export function currentCatalog() {
  return current;
}

export function getStore(slug: string, catalog: Catalog = current) {
  return catalog.stores.find((store) => store.slug === slug);
}

/** Any item ever listed, deleted ones included, so past orders keep their names. */
export function getItem(id: string, catalog: Catalog = current) {
  return catalog.items.find((item) => item.id === id);
}

/** The items a store lists now (paused ones included, deleted ones left out). */
export function itemsOfStore(slug: string, catalog: Catalog = current) {
  return catalog.items.filter((item) => item.storeSlug === slug && !item.removed);
}

/** The stores the customer sees: a new store only shows once it has at least one item. */
export function visibleStores(catalog: Catalog = current) {
  return catalog.stores.filter((store) => itemsOfStore(store.slug, catalog).length > 0);
}

export function couriersOf(slug: string, catalog: Catalog = current) {
  return catalog.couriers[slug] ?? [];
}

/** Whether an item can go into the bag right now. */
export function canOrderItem(item: MenuItem, catalog: Catalog = current) {
  const store = getStore(item.storeSlug, catalog);
  return Boolean(store?.open && item.available && !item.removed);
}

/** The sections of a store that have items, in the store's order. */
export function sectionsWithItems(slug: string, catalog: Catalog = current) {
  const items = itemsOfStore(slug, catalog);
  return (getStore(slug, catalog)?.sections ?? []).filter((section) =>
    items.some((item) => item.section === section),
  );
}

// --- Checks for the store forms --------------------------------------------------------

export const DESCRIPTION_LENGTH = 120;
export const MIN_MINUTES = 10;
export const MAX_MINUTES = 120;

export type ItemForm = {
  name: string;
  description: string;
  /** Typed digits: "2890" is R$ 28,90. */
  price: string;
  section: string;
  photo: string;
  available: boolean;
};

export function checkItemForm(form: ItemForm) {
  const errors: Partial<Record<keyof ItemForm, string>> = {};
  if (!form.name.trim()) errors.name = "Digite o nome do item.";
  if (form.description.length > DESCRIPTION_LENGTH) {
    errors.description = `A descrição pode ter até ${DESCRIPTION_LENGTH} letras.`;
  }
  if (centsFromDigits(form.price) <= 0) errors.price = "Digite um preço maior que zero.";
  if (!form.section.trim()) errors.section = "Escolha ou escreva uma seção.";
  return errors;
}

export type StoreForm = {
  name: string;
  kind: string;
  category: CategoryId | "";
  minutes: string;
  /** Typed digits, in cents. */
  delivery: string;
  minimum: string;
};

export function checkStoreAbout(form: StoreForm) {
  const errors: Partial<Record<keyof StoreForm, string>> = {};
  if (!form.name.trim()) errors.name = "Digite o nome da loja.";
  if (!form.category) errors.category = "Escolha o tipo da loja.";
  if (!form.kind.trim()) errors.kind = "Digite a especialidade, como Pizza ou Padaria.";
  return errors;
}

export function checkStoreDelivery(form: StoreForm) {
  const errors: Partial<Record<keyof StoreForm, string>> = {};
  const minutes = Number(form.minutes);
  if (!/^\d+$/.test(form.minutes.trim()) || minutes < MIN_MINUTES || minutes > MAX_MINUTES) {
    errors.minutes = `Digite um tempo de ${MIN_MINUTES} a ${MAX_MINUTES} minutos.`;
  }
  return errors;
}

export function checkStoreForm(form: StoreForm) {
  return { ...checkStoreAbout(form), ...checkStoreDelivery(form) };
}

export function checkCourier(courier: Courier) {
  const errors: Partial<Record<keyof Courier, string>> = {};
  if (!courier.name.trim()) errors.name = "Digite o nome do entregador.";
  const phone = checkPhone(courier.phone);
  if (phone) errors.phone = phone;
  return errors;
}

export function storeFormOf(store: Store): StoreForm {
  return {
    name: store.name,
    kind: store.kind,
    category: store.category,
    minutes: String(store.minutes),
    delivery: store.deliveryCents > 0 ? String(store.deliveryCents) : "",
    minimum: store.minOrderCents > 0 ? String(store.minOrderCents) : "",
  };
}

export function itemFormOf(item: MenuItem): ItemForm {
  return {
    name: item.name,
    description: item.description,
    price: String(item.priceCents),
    section: item.section,
    photo: item.photo,
    available: item.available,
  };
}

// --- Changes (each returns a new catalog) ----------------------------------------------

/** Lower case, no accents, words joined by "-". */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Addresses the store panel already uses, so no store can take them. */
const reservedSlugs = ["nova"];

function uniqueId(base: string, taken: string[], fallback: string) {
  const start = base || fallback;
  let id = start;
  for (let n = 2; taken.includes(id) || reservedSlugs.includes(id); n++) id = `${start}-${n}`;
  return id;
}

export function setStoreOpen(catalog: Catalog, slug: string, open: boolean): Catalog {
  return {
    ...catalog,
    stores: catalog.stores.map((store) => (store.slug === slug ? { ...store, open } : store)),
  };
}

function storeChanges(form: StoreForm) {
  return {
    name: form.name.trim(),
    kind: form.kind.trim(),
    category: (form.category || "comida") as CategoryId,
    minutes: Number(form.minutes),
    deliveryCents: centsFromDigits(form.delivery),
    minOrderCents: centsFromDigits(form.minimum),
  };
}

/** Saves the "Dados da loja" form; returns null when a field is wrong. */
export function saveStore(
  catalog: Catalog,
  slug: string,
  form: StoreForm,
  couriers: Courier[],
): Catalog | null {
  if (Object.keys(checkStoreForm(form)).length > 0) return null;
  if (couriers.some((courier) => Object.keys(checkCourier(courier)).length > 0)) return null;
  return {
    ...catalog,
    stores: catalog.stores.map((store) =>
      store.slug === slug ? { ...store, ...storeChanges(form) } : store,
    ),
    couriers: {
      ...catalog.couriers,
      [slug]: couriers.map((courier) => ({
        name: courier.name.trim(),
        phone: formatPhone(courier.phone),
      })),
    },
  };
}

/** A new store starts closed, with no items, no photo and no couriers (seção 8). */
export function createStore(
  catalog: Catalog,
  form: StoreForm,
): { catalog: Catalog; slug: string } | null {
  if (Object.keys(checkStoreForm(form)).length > 0) return null;
  const slug = uniqueId(
    slugify(form.name),
    catalog.stores.map((store) => store.slug),
    "loja",
  );
  const store: Store = {
    slug,
    ...storeChanges(form),
    rating: "Nova",
    reviews: 0,
    photo: "",
    cover: "",
    alt: form.name.trim(),
    sections: [],
    open: false,
  };
  return {
    catalog: {
      ...catalog,
      stores: [...catalog.stores, store],
      couriers: { ...catalog.couriers, [slug]: [] },
    },
    slug,
  };
}

/**
 * Creates (itemId null) or changes an item; a new section joins the store's sections.
 * Returns null when a field is wrong.
 */
export function saveItem(
  catalog: Catalog,
  slug: string,
  itemId: string | null,
  form: ItemForm,
): { catalog: Catalog; id: string } | null {
  const store = getStore(slug, catalog);
  if (!store || Object.keys(checkItemForm(form)).length > 0) return null;
  const section = form.section.trim();
  const id =
    itemId ??
    uniqueId(
      slugify(`${slug} ${form.name}`),
      catalog.items.map((item) => item.id),
      `${slug}-item`,
    );
  const old = itemId ? getItem(itemId, catalog) : undefined;
  if (itemId && (!old || old.storeSlug !== slug)) return null;
  const label = form.photo ? (old?.photo === form.photo ? old.alt : form.name.trim()) : "";
  const item: MenuItem = {
    id,
    storeSlug: slug,
    section,
    name: form.name.trim(),
    description: form.description.trim(),
    priceCents: centsFromDigits(form.price),
    photo: form.photo,
    alt: label,
    available: form.available,
  };
  return {
    catalog: {
      ...catalog,
      stores: catalog.stores.map((one) =>
        one.slug === slug && !one.sections.includes(section)
          ? { ...one, sections: [...one.sections, section] }
          : one,
      ),
      items: old
        ? catalog.items.map((one) => (one.id === id ? item : one))
        : [...catalog.items, item],
    },
    id,
  };
}

export function setItemAvailable(catalog: Catalog, itemId: string, available: boolean): Catalog {
  return {
    ...catalog,
    items: catalog.items.map((item) => (item.id === itemId ? { ...item, available } : item)),
  };
}

/** Deletes an item: it leaves every list, but past orders still read its name. */
export function removeItem(catalog: Catalog, itemId: string): Catalog {
  return {
    ...catalog,
    items: catalog.items.map((item) => (item.id === itemId ? { ...item, removed: true } : item)),
  };
}

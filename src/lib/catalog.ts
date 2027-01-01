// The stores, their items and their couriers as the stores edit them (fonte da verdade, F6).
// Etapa 50: the stores and items come from the banco (src/lib/catalog-db.ts); the device keeps a
// copy, which starts from the examples in sample-data.ts. The AppProvider keeps the current
// catalog here, so every rule (bag, orders, search) reads the same stores and items the screens
// show.
import { linkOrigin } from "./bancos";
import { GALLERY_MAX, readGallery } from "./gallery";
import { clockNow } from "./clock";
import { CARD_KINDS, centsFromDigits, type CardKind, type PaymentMethod } from "./cart";
import { isCityCode } from "./cidades";
import type { WeekHours } from "./hours";
import type { OptionGroup } from "./options";
import { closesText, nextHoursChange, openByHours, opensText, weekIsRight } from "./hours";
import type { Courier } from "./orders";
import type { PrinterSettings } from "./print";
import {
  allPayments,
  menuItems as sampleItems,
  sampleCouriers,
  stores as sampleStores,
  type CategoryId,
  type DistrictFee,
  type MenuItem,
  type Store,
  type StoreAddress,
  type StorePayments,
} from "./sample-data";
import { checkPhone, formatPhone } from "./validation";
import { cleanWhatsapp, type StoreWhatsapp } from "./whatsapp";
import { isWeightStep, type WeightStep } from "./weight";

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

/**
 * Whether customers can see the store (lists, search, favorites and its link): approved by
 * the Zupt and with at least one item (seção 8).
 */
export function storeShows(store: Store, catalog: Catalog = current) {
  return store.status === "aprovada" && itemsOfStore(store.slug, catalog).length > 0;
}

/** The stores the customer sees. */
export function visibleStores(catalog: Catalog = current) {
  return catalog.stores.filter((store) => storeShows(store, catalog));
}

/**
 * Etapa 114 (docs/plano-so-pelo-link.md): "Loja só pelo link", turned on by the store with the
 * dono's permission. Such a store leaves the lists; its link still opens (`storeShows`).
 */
export function isLinkOnly(store: Pick<Store, "linkOnlyAllowed" | "linkOnly">) {
  return store.linkOnlyAllowed === true && store.linkOnly === true;
}

/**
 * Etapa 114: the stores of the customer's lists (Início, categorias and Buscar): the ones the
 * customer sees, less the "Loja só pelo link". Favoritos, "Repetir", Pedidos and the courier's
 * "Procurar loja" keep `visibleStores`.
 */
export function listedStores(catalog: Catalog = current) {
  return visibleStores(catalog).filter((store) => !isLinkOnly(store));
}

/** Etapa 114: how "Loja só pelo link" is, on the store's screen in the Painel da Zupt. */
export function linkOnlyText(store: Pick<Store, "linkOnlyAllowed" | "linkOnly">) {
  if (store.linkOnlyAllowed !== true) return "Não liberada";
  return store.linkOnly === true
    ? "Liberada · ligada (fora do Início e da Buscar)"
    : "Liberada · desligada";
}

export function couriersOf(slug: string, catalog: Catalog = current) {
  return catalog.couriers[slug] ?? [];
}

/** Whether an item can go into the bag right now. */
export function canOrderItem(item: MenuItem, catalog: Catalog = current) {
  const store = getStore(item.storeSlug, catalog);
  return Boolean(store?.status === "aprovada" && store.open && item.available && !item.removed);
}

/** The sections of a store that have items, in the store's order. */
export function sectionsWithItems(slug: string, catalog: Catalog = current) {
  const items = itemsOfStore(slug, catalog);
  return (getStore(slug, catalog)?.sections ?? []).filter((section) =>
    items.some((item) => item.section === section),
  );
}

/** The last group of the store page: items saved without one of the store's sections. */
export const OTHER_ITEMS = "Outros itens";

/**
 * The menu on the store page, one group per section, in the store's order (pedido do dono,
 * 23/12/2026: each item shows once). An item whose section is not one of the store's goes to
 * "Outros itens", at the end, so no item is left out.
 */
export function menuGroups(slug: string, catalog: Catalog = current) {
  const items = itemsOfStore(slug, catalog);
  const sections = getStore(slug, catalog)?.sections ?? [];
  const groups = sections
    .map((title) => ({ title, items: items.filter((item) => item.section === title) }))
    .filter((group) => group.items.length > 0);
  const others = items.filter((item) => !sections.includes(item.section));
  return others.length > 0 ? [...groups, { title: OTHER_ITEMS, items: others }] : groups;
}

// --- Checks for the store forms --------------------------------------------------------

/** Pedido do dono (23/12/2026): room for a full description of a burger. It was 120. */
export const DESCRIPTION_LENGTH = 300;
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
  /** Etapa 40: tamanho, sabores, adicionais (already checked in their window). */
  options?: OptionGroup[];
  /** Etapa 46: sold by weight, this many grams at a time; left out when sold by unit. */
  weightStep?: WeightStep;
  /** Polimento 75: os ingredientes para a via da cozinha (the customer never sees them). */
  kitchen?: string;
  /** Ideia 4 do cardápio: the selo of the item ("" without one). */
  badge?: string;
};

/** Polimento 75: the most letters of the ingredients for the kitchen. */
export const KITCHEN_LENGTH = 300;

/** Ideia 4 do cardápio (28/12/2026): the most letters of the selo, and the ready ones. */
export const BADGE_LENGTH = 20;
export const BADGE_SUGGESTIONS = ["Mais pedido", "Especial", "Novo", "Promoção"] as const;

/** The selo trimmed and cut at 20 letters; left out when empty. */
export function badgeOf(text: string | null | undefined): { badge?: string } {
  const badge = (text ?? "").trim().replace(/\s+/g, " ").slice(0, BADGE_LENGTH);
  return badge ? { badge } : {};
}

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
  /**
   * Valor por entrega (Etapa 29, tela 39), typed digits in cents: only asked with free
   * delivery. Left out where the screen does not ask it (Cadastrar loja).
   */
  courier?: string;
  /** Taxa por bairro (Etapa 41, tela 39): only where the screen asks it. */
  districtFees?: DistrictFeeForm[];
};

/** A bairro row of the form: the fee as typed digits. */
export type DistrictFeeForm = { district: string; fee: string };

export const MAX_DISTRICT_FEES = 30;
export const DISTRICT_LENGTH = 40;

/** Bairro names are compared without accents, case or extra spaces ("São Geraldo" = "sao geraldo"). */
export function sameDistrict(a: string, b: string) {
  const plainName = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  return plainName(a) !== "" && plainName(a) === plainName(b);
}

/** The bairro with its own fee that matches the address, if any. */
export function districtFeeFor(
  store: Pick<Store, "districtFees">,
  district: string | null | undefined,
): DistrictFee | undefined {
  if (!district) return undefined;
  return store.districtFees?.find((one) => sameDistrict(one.district, district));
}

/** The delivery fee to this bairro: its own fee, or the store's fee for the other bairros. */
export function deliveryFor(
  store: Pick<Store, "deliveryCents" | "districtFees">,
  district: string | null | undefined,
) {
  return districtFeeFor(store, district)?.cents ?? store.deliveryCents;
}

/** The message for the bairro rows; null when they can be saved. */
export function checkDistrictFees(rows: DistrictFeeForm[]): string | null {
  if (rows.some((row) => !row.district.trim())) return "Digite o nome de cada bairro.";
  if (rows.some((row) => centsFromDigits(row.fee) <= 0)) {
    return "Digite uma taxa maior que zero para cada bairro.";
  }
  const twice = rows.find((row, index) =>
    rows.slice(0, index).some((other) => sameDistrict(other.district, row.district)),
  );
  if (twice) return `O bairro ${twice.district.trim()} está duas vezes.`;
  return null;
}

export function checkStoreAbout(form: Pick<StoreForm, "name" | "kind" | "category">) {
  const errors: Partial<Record<"name" | "kind" | "category", string>> = {};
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
  const districts = form.districtFees ? checkDistrictFees(form.districtFees) : null;
  if (districts) errors.districtFees = districts;
  return errors;
}

export function checkStoreForm(form: StoreForm) {
  return { ...checkStoreAbout(form), ...checkStoreDelivery(form) };
}

/** The highest value per delivery a store can tell (tela 39): R$ 100,00. */
export const MAX_COURIER_CENTS = 10000;

/**
 * "Quanto o entregador ganha por entrega" (tela 39, Etapa 29): only with free delivery, and
 * then more than zero and up to R$ 100,00.
 */
export function checkCourierPay(form: Pick<StoreForm, "delivery" | "courier">) {
  const errors: Partial<Record<"courier", string>> = {};
  if (form.courier === undefined || centsFromDigits(form.delivery) > 0) return errors;
  const cents = centsFromDigits(form.courier);
  if (cents <= 0) errors.courier = "Digite um valor maior que zero.";
  else if (cents > MAX_COURIER_CENTS) errors.courier = "O valor pode ser até R$ 100,00.";
  return errors;
}

/**
 * Polimento 61: to add (invite) a courier, the store marks that it knows him and answers for him
 * (seção 12, item 61). Without the mark, the invite does not go.
 */
export const KNOWS_COURIER_LABEL = "Conheço este entregador e me responsabilizo por ele.";
export const KNOWS_COURIER_ERROR =
  "Marque que você conhece este entregador e se responsabiliza por ele.";

export function checkCourierInvite(courier: Courier, knows: boolean) {
  const errors: Partial<Record<keyof Courier | "knows", string>> = checkCourier(courier);
  if (!knows) errors.knows = KNOWS_COURIER_ERROR;
  return errors;
}

export function checkCourier(courier: Courier) {
  const errors: Partial<Record<keyof Courier, string>> = {};
  if (!courier.name.trim()) errors.name = "Digite o nome do entregador.";
  const phone = checkPhone(courier.phone);
  if (phone) errors.phone = phone;
  return errors;
}

// --- Perfil, endereço e contato da loja (Etapa 10) ---------------------------------------

export const ABOUT_LENGTH = 300;

/**
 * Perfil da loja: logo and capa ("" is the Z drawing), name, type, specialty and "Sobre".
 * Polimento 18: and the gallery, up to 6 photos.
 */
export type ProfileForm = Pick<StoreForm, "name" | "kind" | "category"> & {
  about: string;
  photo: string;
  cover: string;
  gallery: string[];
};

export function checkStoreProfile(form: ProfileForm) {
  const errors: Partial<Record<keyof ProfileForm, string>> = checkStoreAbout(form);
  if (form.about.trim().length > ABOUT_LENGTH) {
    errors.about = `O texto pode ter até ${ABOUT_LENGTH} letras.`;
  }
  if (form.gallery.length > GALLERY_MAX) {
    errors.gallery = `Escolha até ${GALLERY_MAX} fotos.`;
  }
  return errors;
}

export function storeProfileOf(store: Store): ProfileForm {
  return {
    name: store.name,
    kind: store.kind,
    category: store.category,
    about: store.about,
    photo: store.photo,
    cover: store.cover,
    gallery: store.gallery ?? [],
  };
}

/** Endereço e contato: the store address and the store phone. */
export type PlaceForm = StoreAddress & { phone: string };

/** The fields written in the form (the city's number comes with the city picked, Etapa 111). */
export type PlaceTextField = Exclude<keyof StoreAddress, "cityCode">;

/**
 * The same fields, sizes and messages as the customer address (tela 8). Etapa 111: the city is
 * picked in the list ("Londrina - PR"), not typed.
 */
export const placeFields: {
  name: PlaceTextField;
  label: string;
  placeholder: string;
  required: boolean;
  max: number;
}[] = [
  { name: "street", label: "Rua", placeholder: "Nome da rua ou avenida", required: true, max: 80 },
  { name: "number", label: "Número", placeholder: "Ex.: 120", required: true, max: 10 },
  {
    name: "complement",
    label: "Complemento",
    placeholder: "Apartamento, bloco, sala",
    required: false,
    max: 40,
  },
  { name: "district", label: "Bairro", placeholder: "Nome do bairro", required: true, max: 50 },
  { name: "city", label: "Cidade", placeholder: "Nome da cidade", required: true, max: 50 },
];

export const emptyPlace: PlaceForm = {
  street: "",
  number: "",
  complement: "",
  district: "",
  city: "",
  phone: "",
};

export function checkPlace(form: PlaceForm) {
  const errors: Partial<Record<keyof PlaceForm, string>> = {};
  for (const field of placeFields) {
    const value = form[field.name].trim();
    if (field.required && !value) errors[field.name] = `Preencha ${field.label.toLowerCase()}.`;
  }
  // Etapa 111: only a city of the list (with its number) is accepted.
  if (!isCityCode(form.cityCode) || !form.city.trim()) errors.city = "Escolha a cidade.";
  const phone = checkPhone(form.phone);
  if (phone) errors.phone = phone;
  return errors;
}

export function storePlaceOf(store: Store): PlaceForm {
  return { ...emptyPlace, ...store.address, phone: store.phone };
}

function placeChanges(form: PlaceForm): Pick<Store, "address" | "phone"> {
  // Like the customer address, each field keeps at most its size.
  const address = { ...form } as StoreAddress;
  for (const field of placeFields)
    address[field.name] = form[field.name].trim().slice(0, field.max);
  const { street, number, complement, district, city } = address;
  return {
    address: {
      street,
      number,
      complement,
      district,
      city,
      ...(isCityCode(form.cityCode) ? { cityCode: form.cityCode } : {}),
    },
    phone: formatPhone(form.phone),
  };
}

/** "Rua das Palmeiras, 85, Centro, Pouso Alegre"; null when the store has no address yet. */
export function storeAddressLine(address: StoreAddress | null) {
  if (!address) return null;
  return [address.street, address.number, address.complement, address.district, address.city]
    .filter((part) => part.trim())
    .join(", ");
}

/**
 * Link da loja: the app address + "/loja/" + the store's own name without accents. It is
 * made at the cadastro and never changes, even when the store changes its name. Etapa 105: on a
 * published address, the address is always the domain (`linkOrigin`), so the link, the QR code
 * of the cartaz and Compartilhar are the same wherever the store opens the Painel.
 */
export function storeLink(origin: string, slug: string) {
  return `${linkOrigin(origin).replace(/\/+$/, "")}/loja/${slug}`;
}

export function storeFormOf(store: Store): StoreForm {
  return {
    name: store.name,
    kind: store.kind,
    category: store.category,
    minutes: String(store.minutes),
    delivery: store.deliveryCents > 0 ? String(store.deliveryCents) : "",
    minimum: store.minOrderCents > 0 ? String(store.minOrderCents) : "",
    courier: store.courierCents > 0 ? String(store.courierCents) : "",
    districtFees: (store.districtFees ?? []).map((one) => ({
      district: one.district,
      fee: String(one.cents),
    })),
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
    options: item.options ?? [],
    ...(item.weightStep ? { weightStep: item.weightStep } : {}),
    kitchen: item.kitchen ?? "",
    badge: item.badge ?? "",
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
const reservedSlugs = ["nova", "entrar", "criar-conta", "conta"];

function uniqueId(base: string, taken: string[], fallback: string) {
  const start = base || fallback;
  let id = start;
  for (let n = 2; taken.includes(id) || reservedSlugs.includes(id); n++) id = `${start}-${n}`;
  return id;
}

/** Etapa 36: the store has hours with at least one open day. */
function hasHours(store: Pick<Store, "hours">): store is Pick<Store, "hours"> & {
  hours: WeekHours;
} {
  return store.hours !== null && store.hours.some((day) => day.open);
}

/** Etapa 36: until when the Aberta / Fechada switch holds, or null when it is not holding. */
function switchUntil(store: Pick<Store, "openUntil">, now: Date) {
  const until = store.openUntil ? Date.parse(store.openUntil) : Number.NaN;
  return !Number.isNaN(until) && now.getTime() < until ? until : null;
}

/**
 * Etapa 36 (seção 16.10): open now. An approved store with hours opens and closes by them,
 * except while the switch holds; a store without hours, or not approved, only by the switch.
 */
export function storeOpenNow(
  store: Pick<Store, "open" | "openUntil" | "hours" | "status">,
  now: Date,
) {
  if (store.status !== "aprovada" || !hasHours(store)) return store.open;
  if (switchUntil(store, now) !== null) return store.open;
  return openByHours(store.hours, now);
}

/** Etapa 36: the next moment the store opens or closes by itself, or null when it never does. */
export function storeNextChange(
  store: Pick<Store, "open" | "openUntil" | "hours" | "status">,
  now: Date,
) {
  if (store.status !== "aprovada" || !hasHours(store)) return null;
  const open = storeOpenNow(store, now);
  let at = now;
  for (let step = 0; step < 30; step++) {
    const until = switchUntil(store, at);
    const change = nextHoursChange(store.hours, at)?.getTime() ?? null;
    const next = until !== null && (change === null || until < change) ? until : change;
    if (next === null) return null;
    if (storeOpenNow(store, new Date(next)) !== open) return new Date(next);
    at = new Date(next);
  }
  return null;
}

/**
 * Polimento 11 (7.45): open or closed right now, with when that changes, for Sobre a loja:
 * "Fecha às 18:00" or "Abre amanhã às 08:00"; no text when the hours do not tell.
 */
export function storeNow(
  store: Pick<Store, "open" | "openUntil" | "hours" | "status">,
  now: Date,
): { open: boolean; text: string | null } {
  const open = storeOpenNow(store, now);
  const next = storeNextChange(store, now);
  return { open, text: next ? (open ? closesText(next, now) : opensText(next, now)) : null };
}

/** Etapa 36: the catalog the screens show, with each store open or closed right now. */
export function withHours(catalog: Catalog, now: Date): Catalog {
  return {
    ...catalog,
    stores: catalog.stores.map((store) => {
      const open = storeOpenNow(store, now);
      return open === store.open ? store : { ...store, open };
    }),
  };
}

/**
 * Only an approved store can open (seção 8); closing is always allowed. Etapa 36: with hours,
 * the choice holds until the next time the hours would change.
 */
export function setStoreOpen(
  catalog: Catalog,
  slug: string,
  open: boolean,
  now: Date = clockNow(),
): Catalog {
  if (open && getStore(slug, catalog)?.status !== "aprovada") return catalog;
  return changeStore(catalog, slug, (store) => {
    const { openUntil: _old, ...rest } = store;
    const until = hasHours(store) ? nextHoursChange(store.hours, now) : null;
    return until ? { ...rest, open, openUntil: until.toISOString() } : { ...rest, open };
  });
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

/**
 * Saves the delivery and the couriers ("Entrega e entregadores", Etapa 10) together with the
 * name, type and specialty the store already has; returns null when a field is wrong.
 */
export function saveStore(
  catalog: Catalog,
  slug: string,
  form: StoreForm,
  couriers: Courier[],
): Catalog | null {
  if (Object.keys(checkStoreForm(form)).length > 0) return null;
  if (Object.keys(checkCourierPay(form)).length > 0) return null;
  if (couriers.some((courier) => Object.keys(checkCourier(courier)).length > 0)) return null;
  // With a delivery fee the value per delivery is not asked: the store keeps what it had.
  const courierPay =
    form.courier !== undefined && centsFromDigits(form.delivery) === 0
      ? { courierCents: centsFromDigits(form.courier) }
      : {};
  // Etapa 41: the bairros are saved only by the screen that asks them (tela 39).
  const districts = form.districtFees?.map((row) => ({
    district: row.district.trim().replace(/\s+/g, " ").slice(0, DISTRICT_LENGTH),
    cents: centsFromDigits(row.fee),
  }));
  return {
    ...catalog,
    stores: catalog.stores.map((store) => {
      if (store.slug !== slug) return store;
      const next: Store = { ...store, ...storeChanges(form), ...courierPay };
      if (districts === undefined) return next;
      const { districtFees: _old, ...rest } = next;
      return districts.length > 0 ? { ...rest, districtFees: districts } : rest;
    }),
    couriers: {
      ...catalog.couriers,
      [slug]: couriers.map((courier) => ({
        name: courier.name.trim(),
        phone: formatPhone(courier.phone),
      })),
    },
  };
}

function changeStore(catalog: Catalog, slug: string, change: (store: Store) => Store): Catalog {
  return {
    ...catalog,
    stores: catalog.stores.map((store) => (store.slug === slug ? change(store) : store)),
  };
}

/** Saves "Perfil da loja"; returns null when a field is wrong. The link does not change. */
export function saveStoreProfile(catalog: Catalog, slug: string, form: ProfileForm) {
  if (!getStore(slug, catalog) || Object.keys(checkStoreProfile(form)).length > 0) return null;
  const gallery = readGallery(form.gallery);
  return changeStore(catalog, slug, (store) => {
    // Polimento 18: a store with no photo in the gallery keeps none.
    const { gallery: _old, ...rest } = store;
    return {
      ...rest,
      name: form.name.trim(),
      kind: form.kind.trim(),
      category: (form.category || "comida") as CategoryId,
      about: form.about.trim(),
      photo: form.photo,
      cover: form.cover,
      // A photo the store sent is described by the store name.
      alt: form.photo === store.photo ? store.alt : form.name.trim(),
      ...(gallery.length > 0 ? { gallery } : {}),
    };
  });
}

/** Saves "Endereço e contato"; returns null when a field is wrong. */
export function saveStorePlace(catalog: Catalog, slug: string, form: PlaceForm) {
  if (!getStore(slug, catalog) || Object.keys(checkPlace(form)).length > 0) return null;
  return changeStore(catalog, slug, (store) => ({ ...store, ...placeChanges(form) }));
}

/** Saves "Horário"; returns null when a day is wrong. */
export function saveStoreHours(catalog: Catalog, slug: string, week: WeekHours) {
  if (!getStore(slug, catalog) || !weekIsRight(week)) return null;
  const hours = week.map((day) => (day.open ? { ...day } : { open: false, from: "", to: "" }));
  // Etapa 36: the new hours count right away, without what the switch was holding.
  return changeStore(catalog, slug, (store) => {
    const { openUntil: _old, ...rest } = store;
    return { ...rest, hours };
  });
}

/**
 * A new store starts closed and "Aguardando aprovação", with no items, no logo, no capa,
 * no hours, no "Sobre" and no couriers, with the address and the phone of the cadastro
 * (seção 8, "Loja nova").
 */
export function createStore(
  catalog: Catalog,
  form: StoreForm,
  place: PlaceForm,
  /** The conta de loja that registers the store keeps it (Etapa 16). */
  ownerEmail: string,
): { catalog: Catalog; slug: string } | null {
  if (Object.keys(checkStoreForm(form)).length > 0) return null;
  if (Object.keys(checkPlace(place)).length > 0) return null;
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
    about: "",
    ...placeChanges(place),
    hours: null,
    // Etapa 12: a new store waits for the Zupt's approval.
    status: "aguardando",
    statusReason: "",
    ownerEmail: ownerEmail.trim().toLowerCase(),
    payments: allPayments,
    newOrderSound: true,
    printer: null,
    courierCents: 0,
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
/** Polimento 75: the ingredients for the kitchen, trimmed and cut at 300 letters. */
function kitchenOf(text: string | undefined): { kitchen?: string } {
  const kitchen = (text ?? "").trim().slice(0, KITCHEN_LENGTH);
  return kitchen ? { kitchen } : {};
}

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
    ...(form.options && form.options.length > 0 ? { options: form.options } : {}),
    ...(isWeightStep(form.weightStep) ? { weightStep: form.weightStep } : {}),
    ...kitchenOf(form.kitchen),
    ...badgeOf(form.badge),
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

// ---- Etapa 22: Formas de pagamento da loja and Som de pedido novo (seção 14.8) ----

/** The ways the store accepts, in the app's order: Pix always, then Cartão and Dinheiro. */
export function acceptedMethods(store: Pick<Store, "payments"> | undefined): PaymentMethod[] {
  const payments = store?.payments ?? allPayments;
  return [
    "pix",
    // Ideia 6: Cartão only with at least one kind on the maquininha.
    ...(cardKindsOf(store).length > 0 ? (["cartao"] as const) : []),
    ...(payments.dinheiro ? (["dinheiro"] as const) : []),
  ];
}

/** Ideia 6: what the store's maquininha takes; without the choice saved, débito and crédito. */
export const DEFAULT_CARD_KINDS: CardKind[] = ["debito", "credito"];

/**
 * Ideia 6: the kinds of the maquininha, in the app's order, only known ones; none when the
 * store does not take Cartão.
 */
export function cardKindsOf(store: Pick<Store, "payments"> | undefined): CardKind[] {
  const payments = store?.payments ?? allPayments;
  if (!payments.cartao) return [];
  const saved = Array.isArray(payments.cartoes) ? payments.cartoes : DEFAULT_CARD_KINDS;
  return CARD_KINDS.filter((kind) => saved.includes(kind));
}

/** Ideia 6: the store's payments read from anywhere (the banco), never with a wrong field. */
export function readStorePayments(value: unknown): StorePayments {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  const cartoes = Array.isArray(raw["cartoes"])
    ? CARD_KINDS.filter((kind) => (raw["cartoes"] as unknown[]).includes(kind))
    : undefined;
  return {
    cartao: raw["cartao"] !== false,
    dinheiro: raw["dinheiro"] !== false,
    ...(cartoes ? { cartoes } : {}),
  };
}

/**
 * "Pix, cartão e dinheiro": the text of the row in Configurações da loja and of the summary of
 * the store (short; the kinds of card are on Formas de pagamento and on Sobre a loja).
 */
export function paymentsText(store: Pick<Store, "payments">) {
  const names = acceptedMethods(store).map(
    (method) => ({ pix: "Pix", cartao: "cartão", dinheiro: "dinheiro" })[method],
  );
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} e ${names.at(-1)}`;
}

/** Ideia 6: on Tela 54, Cartão on needs at least one kind. */
export const NO_CARD_KIND = "Marque pelo menos um: débito, crédito ou Pix na maquininha.";

/** Salvar (tela 54): the store's Cartão (with its kinds) and Dinheiro; Pix stays always on. */
export function saveStorePayments(catalog: Catalog, slug: string, payments: StorePayments) {
  const cartoes = CARD_KINDS.filter((kind) =>
    (payments.cartoes ?? DEFAULT_CARD_KINDS).includes(kind),
  );
  return changeStore(catalog, slug, (store) => ({
    ...store,
    payments: { cartao: payments.cartao, dinheiro: payments.dinheiro, cartoes },
  }));
}

/** Salvar (tela 68, Etapa 43): the store's WhatsApp automático. */
export function saveStoreWhatsapp(catalog: Catalog, slug: string, whatsapp: StoreWhatsapp) {
  return changeStore(catalog, slug, (store) => ({ ...store, whatsapp: cleanWhatsapp(whatsapp) }));
}

/** Salvar (tela 55, Etapa 24): the store's printer. */
export function saveStorePrinter(catalog: Catalog, slug: string, printer: PrinterSettings) {
  return changeStore(catalog, slug, (store) => ({ ...store, printer: { ...printer } }));
}

/** The "Som de pedido novo" switch. */
export function setNewOrderSound(catalog: Catalog, slug: string, on: boolean) {
  return changeStore(catalog, slug, (store) => ({ ...store, newOrderSound: on }));
}

/** Polimento 67: Aceito retirada, in Dados da loja (the customer picks up at the store). */
export function setStorePickup(catalog: Catalog, slug: string, on: boolean) {
  return changeStore(catalog, slug, (store) => ({ ...store, pickup: on }));
}

/**
 * Etapa 114: "Loja só pelo link", in the Configurações da loja. Only a store the dono let can
 * turn it on (the banco keeps the same rule).
 */
export function setStoreLinkOnly(catalog: Catalog, slug: string, on: boolean) {
  return changeStore(catalog, slug, (store) => ({
    ...store,
    linkOnly: on && store.linkOnlyAllowed === true,
  }));
}

/**
 * Etapa 114: the dono lets the store be "Loja só pelo link" (Liberar) or takes it back (Tirar),
 * in the Painel da Zupt. Taking it back turns the store's switch off too.
 */
export function setStoreLinkAllowed(catalog: Catalog, slug: string, allowed: boolean) {
  return changeStore(catalog, slug, (store) => ({
    ...store,
    linkOnlyAllowed: allowed,
    linkOnly: allowed && store.linkOnly === true,
  }));
}

// --- Seções do cardápio (Etapa 76 do plano do fechamento final, 28/12/2026) ---------------

/** One section on the Seções screen: its name before (from) and its name now. */
export type SectionEdit = { from: string; name: string };

/**
 * The sections of a store, in the order of the menu: the store's own, then the sections of
 * items that are not among them (as on the Itens screen).
 */
export function storeSections(slug: string, catalog: Catalog = current): string[] {
  const store = getStore(slug, catalog);
  if (!store) return [];
  const items = itemsOfStore(slug, catalog);
  return [...store.sections, ...items.map((item) => item.section)].filter(
    (name, index, all) => name.trim() !== "" && all.indexOf(name) === index,
  );
}

/** The same name for the person: spaces and capital letters do not count. */
function sameSectionName(a: string, b: string) {
  return (
    a.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR") ===
    b.trim().replace(/\s+/g, " ").toLocaleLowerCase("pt-BR")
  );
}

/** The message of each section (undefined when it is right), in the same order. */
export function checkSections(list: SectionEdit[]): (string | undefined)[] {
  return list.map((one, index) => {
    if (!one.name.trim()) return "Escreva o nome da seção.";
    const before = list.slice(0, index).some((other) => sameSectionName(other.name, one.name));
    return before ? "Já tem uma seção com este nome." : undefined;
  });
}

/**
 * Saves the order and the names: the store's sections follow the list, and the items of a
 * renamed section move to the new name. Past orders keep the names they had. Null when a
 * section is wrong.
 */
export function saveSections(catalog: Catalog, slug: string, list: SectionEdit[]): Catalog | null {
  if (!getStore(slug, catalog) || checkSections(list).some(Boolean)) return null;
  const renamed = new Map(
    list.filter((one) => one.name.trim() !== one.from).map((one) => [one.from, one.name.trim()]),
  );
  return {
    ...catalog,
    stores: catalog.stores.map((one) =>
      one.slug === slug ? { ...one, sections: list.map((section) => section.name.trim()) } : one,
    ),
    items: catalog.items.map((item) =>
      item.storeSlug === slug && renamed.has(item.section)
        ? { ...item, section: renamed.get(item.section) ?? item.section }
        : item,
    ),
  };
}

/** Moves one section up (-1) or down (+1) in the list. */
export function moveSection<T>(list: T[], index: number, step: -1 | 1): T[] {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target] as T, next[index] as T];
  return next;
}

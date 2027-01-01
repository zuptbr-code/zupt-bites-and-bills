// Etapa 50 (B2, plano do banco): as lojas, os itens, as favoritas e as fotos no banco de TESTE.
// The app keeps working with the same Catalog (src/lib/catalog.ts); this file turns it into the
// rows of public.stores and public.menu_items and back, and finds what changed to save.
// What stays on the device: the store's printer (plano do banco, seção 8) and the couriers of
// each store (Etapa 52).
import { badgeOf, readStorePayments, type Catalog } from "./catalog";
import type { WeekHours } from "./hours";
import type { OptionGroup } from "./options";
import type { PrinterSettings } from "./print";
import type {
  CategoryId,
  DistrictFee,
  MenuItem,
  Store,
  StoreAddress,
  StorePayments,
  StoreStatus,
} from "./sample-data";
import type { StoreBilling } from "./billing";
import { readEvery } from "./db-pages";
import { readGallery } from "./gallery";
import { ownPhoto } from "./photos";
import { supabaseFor, type SupabaseArea } from "./supabase";
import { isWeightStep } from "./weight";
import { BIG_ITEM_PHOTO, SMALL_ITEM_PHOTO } from "./upload";
import type { StoreWhatsapp } from "./whatsapp";

export type StoreRow = {
  slug: string;
  owner_email: string;
  position: number;
  name: string;
  kind: string;
  category: string;
  rating: string;
  reviews: number;
  minutes: number;
  delivery_cents: number;
  min_order_cents: number;
  courier_cents: number;
  photo: string;
  cover: string;
  alt: string;
  sections: string[];
  open: boolean;
  open_until: string | null;
  about: string;
  address: StoreAddress | null;
  phone: string;
  hours: WeekHours | null;
  status: string;
  status_reason: string;
  payments: StorePayments;
  new_order_sound: boolean;
  district_fees: DistrictFee[] | null;
  billing: StoreBilling | null;
  whatsapp: StoreWhatsapp | null;
  /** Polimento 18: the gallery, up to 6 photos ({} when the store has none). */
  gallery: string[];
  /** Polimento 67: Aceito retirada (false when the store did not turn it on). */
  pickup: boolean;
  /** Etapa 114: the dono let the store be "Loja só pelo link" (only the dono changes it). */
  link_only_allowed: boolean;
  /** Etapa 114: the store turned "Loja só pelo link" on. */
  link_only: boolean;
};

export type ItemRow = {
  id: string;
  store_slug: string;
  position: number;
  section: string;
  name: string;
  description: string;
  price_cents: number;
  photo: string;
  alt: string;
  available: boolean;
  removed: boolean;
  options: OptionGroup[] | null;
  weight_step: number | null;
  /** Ideia 4 do cardápio: the selo of the item. */
  badge: string | null;
};

export const STORE_COLUMNS =
  "slug, owner_email, position, name, kind, category, rating, reviews, minutes, delivery_cents, min_order_cents, courier_cents, photo, cover, alt, sections, open, open_until, about, address, phone, hours, status, status_reason, payments, new_order_sound, district_fees, whatsapp, gallery, pickup";
/**
 * Etapa 98 (plano final): what everyone reads of a store. The conta de loja (`owner_email`) and
 * the reason of the Situação (`status_reason`) only the conta that owns the store and the dono
 * read, by `readStorePrivate`.
 */
export const STORE_PUBLIC_COLUMNS = STORE_COLUMNS.split(", ")
  .filter((column) => column !== "owner_email" && column !== "status_reason")
  .join(", ");
/**
 * Etapa 114 (docs/plano-so-pelo-link.md): "Loja só pelo link", read by everyone with the public
 * columns. Kept apart so that a banco without them yet (the banco de verdade before the Etapa
 * 116) still gives the stores as before, with the switch off.
 */
export const STORE_LINK_COLUMNS = "link_only_allowed, link_only";
export const ITEM_COLUMNS =
  "id, store_slug, position, section, name, description, price_cents, photo, alt, available, removed, options, weight_step, badge";

export function storeRow(store: Store, position: number): StoreRow {
  return {
    slug: store.slug,
    owner_email: store.ownerEmail,
    position,
    name: store.name,
    kind: store.kind,
    category: store.category,
    rating: store.rating,
    reviews: store.reviews,
    minutes: store.minutes,
    delivery_cents: store.deliveryCents,
    min_order_cents: store.minOrderCents,
    courier_cents: store.courierCents,
    photo: store.photo,
    cover: store.cover,
    alt: store.alt,
    sections: store.sections,
    open: store.open,
    open_until: store.openUntil ?? null,
    about: store.about,
    address: store.address,
    phone: store.phone,
    hours: store.hours,
    status: store.status,
    status_reason: store.statusReason,
    payments: store.payments,
    new_order_sound: store.newOrderSound,
    district_fees: store.districtFees ?? null,
    billing: store.billing ?? null,
    whatsapp: store.whatsapp ?? null,
    gallery: store.gallery ?? [],
    pickup: store.pickup === true,
    link_only_allowed: store.linkOnlyAllowed === true,
    link_only: store.linkOnly === true,
  };
}

const statuses: StoreStatus[] = ["aguardando", "aprovada", "nao-aprovada", "suspensa"];

/** The store of a row; the printer comes from this device. */
export function storeOfRow(row: StoreRow, printer: PrinterSettings | null = null): Store {
  // Etapa 86: an old example photo (Lovable address) opens from the project's own copy.
  const gallery = readGallery(row.gallery).map(ownPhoto);
  return {
    slug: row.slug,
    name: row.name,
    kind: row.kind ?? "",
    category: row.category as CategoryId,
    rating: row.rating ?? "",
    reviews: row.reviews ?? 0,
    minutes: row.minutes,
    deliveryCents: row.delivery_cents ?? 0,
    minOrderCents: row.min_order_cents ?? 0,
    photo: ownPhoto(row.photo ?? ""),
    cover: ownPhoto(row.cover ?? ""),
    alt: row.alt ?? "",
    sections: row.sections ?? [],
    open: row.open === true,
    ...(row.open_until ? { openUntil: row.open_until } : {}),
    about: row.about ?? "",
    address: row.address ?? null,
    phone: row.phone ?? "",
    hours: row.hours ?? null,
    status: statuses.includes(row.status as StoreStatus)
      ? (row.status as StoreStatus)
      : "aguardando",
    statusReason: row.status_reason ?? "",
    ownerEmail: row.owner_email ?? "",
    payments: readStorePayments(row.payments),
    newOrderSound: row.new_order_sound !== false,
    printer,
    courierCents: row.courier_cents ?? 0,
    ...(row.district_fees ? { districtFees: row.district_fees } : {}),
    ...(row.billing ? { billing: row.billing } : {}),
    ...(row.whatsapp ? { whatsapp: row.whatsapp } : {}),
    ...(gallery.length > 0 ? { gallery } : {}),
    ...(row.pickup === true ? { pickup: true } : {}),
    ...(row.link_only_allowed === true ? { linkOnlyAllowed: true } : {}),
    ...(row.link_only === true ? { linkOnly: true } : {}),
  };
}

export function itemRow(item: MenuItem, position: number): ItemRow {
  return {
    id: item.id,
    store_slug: item.storeSlug,
    position,
    section: item.section,
    name: item.name,
    description: item.description,
    price_cents: item.priceCents,
    photo: item.photo,
    alt: item.alt,
    available: item.available,
    removed: item.removed === true,
    options: item.options ?? null,
    weight_step: item.weightStep ?? null,
    badge: item.badge ?? null,
  };
}

export function itemOfRow(row: ItemRow): MenuItem {
  const step = row.weight_step;
  return {
    id: row.id,
    storeSlug: row.store_slug,
    section: row.section ?? "",
    name: row.name,
    description: row.description ?? "",
    priceCents: row.price_cents,
    photo: ownPhoto(row.photo ?? ""),
    alt: row.alt ?? "",
    available: row.available !== false,
    ...(row.removed ? { removed: true } : {}),
    ...(row.options && row.options.length > 0 ? { options: row.options } : {}),
    ...(isWeightStep(step) ? { weightStep: step } : {}),
    ...badgeOf(row.badge),
  };
}

/** Polimento 75: os ingredientes da cozinha of an item (public.item_kitchen). */
export type KitchenRow = { item_id: string; store_slug: string; ingredients: string };

export type CatalogRows = {
  stores: StoreRow[];
  items: ItemRow[];
  /** Polimento 75: read and saved only by the conta de loja; left out for the other areas. */
  kitchen?: KitchenRow[];
};

const kitchenRow = (item: MenuItem): KitchenRow => ({
  item_id: item.id,
  store_slug: item.storeSlug,
  ingredients: item.kitchen ?? "",
});

export function catalogRows(catalog: Catalog): CatalogRows {
  return {
    stores: catalog.stores.map(storeRow),
    items: catalog.items.map(itemRow),
    kitchen: catalog.items.map(kitchenRow),
  };
}

/**
 * The catalog of the banco. The printer of each store and the couriers stay as this device has
 * them.
 */
export function catalogOfRows(rows: CatalogRows, local: Catalog): Catalog {
  const printers = new Map(local.stores.map((store) => [store.slug, store.printer]));
  const kitchen = new Map(
    (rows.kitchen ?? [])
      .filter((row) => row.ingredients)
      .map((row) => [row.item_id, row.ingredients]),
  );
  return {
    stores: [...rows.stores]
      .sort((a, b) => a.position - b.position)
      .map((row) => storeOfRow(row, printers.get(row.slug) ?? null)),
    items: [...rows.items]
      .sort((a, b) => a.position - b.position)
      .map((row) => {
        const item = itemOfRow(row);
        const ingredients = kitchen.get(row.id);
        return ingredients ? { ...item, kitchen: ingredients } : item;
      }),
    couriers: local.couriers,
  };
}

/**
 * Whether a reading of the banco becomes the catalog the banco has. An empty reading counts
 * only on the banco de verdade (it starts empty, Etapa F2): without it, the first store ever
 * created there was never saved (22/12/2026). On the banco de teste, the examples stay.
 */
export function readingCounts(storeCount: number, examples: boolean) {
  return storeCount > 0 || !examples;
}

/**
 * Who saves a changed store (22/12/2026): the Situação, its reason and the cobrança are the
 * dono's, so they go as the dono when the dono is in, even on the phone where the conta de
 * loja of that store is in too (the banco refuses them from the loja). Everything else goes
 * as the loja that owns the store; with no such loja in, as the dono.
 */
export function storeSaveArea(
  before: StoreRow | undefined,
  after: StoreRow,
  ownsIt: boolean,
  ownerIn: boolean,
): "loja" | "dono" {
  // Etapa 114: Liberar and Tirar "Loja só pelo link" are the dono's too.
  const ownerPart = (row: StoreRow) =>
    JSON.stringify([row.status, row.status_reason, row.billing, row.link_only_allowed]);
  if (ownerIn && before && ownerPart(before) !== ownerPart(after)) return "dono";
  if (ownsIt) return "loja";
  return ownerIn ? "dono" : "loja";
}

/** The rows that are new or different in `after`: only these are sent to the banco. */
export function changedRows(before: Catalog, after: Catalog): CatalogRows {
  const was = catalogRows(before);
  const now = catalogRows(after);
  const oldStores = new Map(was.stores.map((row) => [row.slug, JSON.stringify(row)]));
  const oldItems = new Map(was.items.map((row) => [row.id, JSON.stringify(row)]));
  // Polimento 75: an item with no ingredients and none before is not a change.
  const oldKitchen = new Map((was.kitchen ?? []).map((row) => [row.item_id, row.ingredients]));
  return {
    stores: now.stores.filter((row) => oldStores.get(row.slug) !== JSON.stringify(row)),
    items: now.items.filter((row) => oldItems.get(row.id) !== JSON.stringify(row)),
    kitchen: (now.kitchen ?? []).filter(
      (row) => (oldKitchen.get(row.item_id) ?? "") !== row.ingredients,
    ),
  };
}

export function noChanges(rows: CatalogRows) {
  return rows.stores.length === 0 && rows.items.length === 0 && (rows.kitchen ?? []).length === 0;
}

// --- The banco ---------------------------------------------------------------------------

type BillingRow = { store_slug: string; billing: StoreBilling };
type PrivateRow = Pick<StoreRow, "slug" | "owner_email" | "status_reason">;
type Banco = ReturnType<typeof supabaseFor>;

/**
 * Etapa 114 (docs/plano-so-pelo-link.md): whether the banco has the columns of "Loja só pelo
 * link". Null until a reading says; false when the banco answered that they do not exist yet (the
 * banco de verdade before the Etapa 116): then the stores are read and saved as before, with the
 * switch off.
 */
let storeLinks: boolean | null = null;
const storeLinksListeners = new Set<() => void>();

function setStoreLinks(found: boolean) {
  if (storeLinks === found) return;
  storeLinks = found;
  for (const listener of storeLinksListeners) listener();
}

/** Etapa 114: true once a reading found "Loja só pelo link" in the banco. */
export function storeLinksReady() {
  return storeLinks === true;
}

/** Etapa 114: calls `listener` when the app finds out whether the banco has the columns. */
export function onStoreLinks(listener: () => void) {
  storeLinksListeners.add(listener);
  return () => {
    storeLinksListeners.delete(listener);
  };
}

/** The answer of the banco for a column it does not have. */
function missingColumn(error: unknown) {
  return (error as { code?: unknown } | null)?.code === "42703";
}

/**
 * Etapa 114: the stores with the public columns and "Loja só pelo link"; from a banco without the
 * two columns yet, the public columns alone, as before.
 */
async function readStoreRows(db: Banco) {
  const withLinks = await readEvery(() =>
    db.from("stores").select(`${STORE_PUBLIC_COLUMNS}, ${STORE_LINK_COLUMNS}`).order("slug"),
  );
  if (!withLinks.error) {
    setStoreLinks(true);
    return withLinks;
  }
  if (!missingColumn(withLinks.error)) return withLinks;
  setStoreLinks(false);
  return readEvery(() => db.from("stores").select(STORE_PUBLIC_COLUMNS).order("slug"));
}

/**
 * Etapa 114: "Loja só pelo link" of each store, for the cópia de segurança. Empty from a banco
 * without the two columns yet; null when the banco does not answer.
 */
export async function readStoreLinks(
  db: Banco,
): Promise<Pick<StoreRow, "slug" | "link_only_allowed" | "link_only">[] | null> {
  const read = await readEvery(() =>
    db.from("stores").select(`slug, ${STORE_LINK_COLUMNS}`).order("slug"),
  );
  if (!read.error) return read.data as Pick<StoreRow, "slug" | "link_only_allowed" | "link_only">[];
  return missingColumn(read.error) ? [] : null;
}

/** Etapa 114: a store as it goes to the banco; without the two columns where it has none yet. */
function storeToSend<T extends Partial<Pick<StoreRow, "link_only_allowed" | "link_only">>>(row: T) {
  if (storeLinks !== false) return row;
  const { link_only_allowed: _allowed, link_only: _on, ...rest } = row;
  return rest;
}

/**
 * Etapa 98: the conta and the reason of the stores this session may read (its own stores, or all
 * of them for the dono), by the banco's function. A banco without the function yet (before the
 * change of the Etapa 98) gives them from the columns, as before. Null when neither answers.
 */
export async function readStorePrivate(db: Banco): Promise<PrivateRow[] | null> {
  // Etapa 103 (plano final, U3): in parts of 1.000, in the order of the slug.
  const byFunction = await readEvery(() => db.rpc("store_private_fields").order("slug"));
  if (!byFunction.error) return (byFunction.data ?? []) as PrivateRow[];
  const byColumns = await readEvery(() =>
    db.from("stores").select("slug, owner_email, status_reason").order("slug"),
  );
  return byColumns.error ? null : (byColumns.data as PrivateRow[]);
}

/** Etapa 98: a store as it goes to a store that exists already, without the conta and the reason. */
export function storePublicPart(row: Omit<StoreRow, "billing">) {
  const { owner_email: _email, status_reason: _reason, ...rest } = row;
  return rest;
}

/**
 * Reads the stores and items; null when the banco does not answer. Etapa 55: anyone reads the
 * approved stores; a store not approved yet only its conta de loja and the owner read, and the
 * charge of each store (`store_billing`) too. So it reads with each of those areas inside.
 */
/** The areas the catalog is read with: always the customer's, and the store's and the dono's. */
function catalogReaders(areas: SupabaseArea[]): SupabaseArea[] {
  return ["cliente", ...areas.filter((area) => area === "loja" || area === "dono")];
}

/**
 * Etapa 106 do plano final, parte 3: the marca of the catalog (`catalog_version` in the banco), a
 * short code that changes whenever something of the catalog each area can see changes. Null when
 * the banco cannot say (no internet, or a banco without the function yet): then the catalog is read
 * whole, as before.
 */
export type CatalogStamp = { key: string; version: string };

export async function loadCatalogVersion(areas: SupabaseArea[] = []): Promise<CatalogStamp | null> {
  const readers = catalogReaders(areas);
  const answers = await Promise.all(
    readers.map((area) =>
      Promise.resolve(supabaseFor(area).rpc("catalog_version")).catch(() => null),
    ),
  );
  const versions: string[] = [];
  for (const answer of answers) {
    if (!answer || answer.error || typeof answer.data !== "string") return null;
    versions.push(answer.data);
  }
  return { key: readers.join(","), version: versions.join("|") };
}

/** Even with the same marca, the whole catalog is read again after this long (a safety). */
export const CATALOG_FULL_EVERY_MS = 5 * 60_000;

/** True when the catalog read last (at `last.at`) is still the one the banco has. */
export function catalogUnchanged(
  last: (CatalogStamp & { at: number }) | null,
  stamp: CatalogStamp | null,
  now: number,
): boolean {
  if (!last || !stamp) return false;
  return (
    last.key === stamp.key &&
    last.version === stamp.version &&
    now - last.at < CATALOG_FULL_EVERY_MS
  );
}

export async function loadCatalogDb(areas: SupabaseArea[] = []): Promise<CatalogRows | null> {
  const readers = catalogReaders(areas);
  const stores = new Map<string, StoreRow>();
  const items = new Map<string, ItemRow>();
  const billing = new Map<string, StoreBilling>();
  const kitchen = new Map<string, KitchenRow>();
  const privateFields = new Map<string, PrivateRow>();
  const answers = await Promise.all(
    readers.map((area) => {
      const db = supabaseFor(area);
      // Etapa 103 (plano final, U3): each list in parts of 1.000, in the order of its key, so
      // no store or item is lost past 1.000 rows.
      return Promise.all([
        readStoreRows(db),
        readEvery(() => db.from("menu_items").select(ITEM_COLUMNS).order("id")),
        area === "cliente"
          ? null
          : readEvery(() =>
              db.from("store_billing").select("store_slug, billing").order("store_slug"),
            ),
        // Polimento 75: os ingredientes da cozinha, only with the conta de loja.
        area === "loja"
          ? readEvery(() =>
              db.from("item_kitchen").select("item_id, store_slug, ingredients").order("item_id"),
            )
          : null,
        // Etapa 98: the conta and the reason, only with the conta de loja and the dono.
        area === "cliente" ? [] : readStorePrivate(db),
      ]);
    }),
  );
  for (const [storeRows, itemRows, billingRows, kitchenRows, privateRows] of answers) {
    if (storeRows.error || itemRows.error || billingRows?.error || privateRows === null)
      return null;
    for (const row of privateRows) privateFields.set(row.slug, row);
    // Without them (a banco without the table yet), the catalog still reads.
    for (const row of (kitchenRows?.error ? [] : (kitchenRows?.data ?? [])) as KitchenRow[]) {
      kitchen.set(row.item_id, row);
    }
    type PublicRow = Omit<StoreRow, "billing" | "owner_email" | "status_reason">;
    for (const row of storeRows.data as unknown as PublicRow[]) {
      stores.set(row.slug, {
        ...row,
        // Etapa 114: off when the banco has no "Loja só pelo link" yet.
        link_only_allowed: row.link_only_allowed === true,
        link_only: row.link_only === true,
        owner_email: "",
        status_reason: "",
        billing: null,
      });
    }
    for (const row of itemRows.data as ItemRow[]) items.set(row.id, row);
    for (const row of (billingRows?.data ?? []) as BillingRow[]) {
      billing.set(row.store_slug, row.billing);
    }
  }
  return {
    stores: [...stores.values()].map((row) => ({
      ...row,
      owner_email: privateFields.get(row.slug)?.owner_email ?? "",
      status_reason: privateFields.get(row.slug)?.status_reason ?? "",
      billing: billing.get(row.slug) ?? null,
    })),
    items: [...items.values()],
    kitchen: [...kitchen.values()],
  };
}

/**
 * Saves the changed rows with the session of the area that made the change: the conta de loja
 * for its stores, the dono for the Situação da loja and the cobrança. Etapa 98: `known` are the
 * stores the banco has already; a store out of it is new and goes whole, with its conta. The
 * others go without the conta (it never changes) and without the reason, which only the dono
 * changes, apart.
 */
export async function saveCatalogDb(
  rows: CatalogRows,
  area: SupabaseArea,
  known?: ReadonlySet<string>,
): Promise<boolean> {
  const db = supabaseFor(area);
  if (rows.stores.length > 0) {
    // Etapa 55: the charge of each store is kept apart, and only the owner changes it.
    const stores = rows.stores.map(({ billing: _billing, ...row }) => row);
    const fresh = known ? stores.filter((row) => !known.has(row.slug)) : [];
    const kept = stores.filter((row) => !fresh.includes(row));
    for (const row of fresh) {
      const { error } = await db.from("stores").insert(storeToSend(row));
      // Already in the banco (made on another device): it goes as a store that exists.
      if (error?.code === "23505") kept.push(row);
      else if (error) return false;
    }
    if (kept.length > 0) {
      const { error } = await db.from("stores").upsert(
        kept.map((row) => storeToSend(storePublicPart(row))),
        { onConflict: "slug" },
      );
      if (error) return false;
    }
    if (area === "dono") {
      for (const row of kept) {
        const { error } = await db
          .from("stores")
          .update({ status_reason: row.status_reason })
          .eq("slug", row.slug);
        if (error) return false;
      }
    }
    if (area === "dono") {
      const withBilling = rows.stores.filter((row) => row.billing !== null);
      const without = rows.stores.filter((row) => row.billing === null).map((row) => row.slug);
      if (withBilling.length > 0) {
        const { error: billingError } = await db.from("store_billing").upsert(
          withBilling.map((row) => ({ store_slug: row.slug, billing: row.billing })),
          { onConflict: "store_slug" },
        );
        if (billingError) return false;
      }
      if (without.length > 0) {
        const { error: clearError } = await db
          .from("store_billing")
          .delete()
          .in("store_slug", without);
        if (clearError) return false;
      }
    }
  }
  if (rows.items.length > 0) {
    const { error } = await db.from("menu_items").upsert(rows.items, { onConflict: "id" });
    if (error) return false;
  }
  // Polimento 75: after the items (each one has to exist first); only the conta de loja.
  const kitchen = area === "loja" ? (rows.kitchen ?? []) : [];
  if (kitchen.length > 0) {
    const { error } = await db.from("item_kitchen").upsert(kitchen, { onConflict: "item_id" });
    if (error) return false;
  }
  return true;
}

/** Marks or unmarks a favorite store of the customer. */
export async function saveFavoriteDb(storeSlug: string, on: boolean): Promise<boolean> {
  const db = supabaseFor("cliente");
  const { data } = await db.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return false;
  const { error } = on
    ? await db
        .from("favorite_stores")
        .upsert(
          { user_id: userId, store_slug: storeSlug },
          { onConflict: "user_id,store_slug", ignoreDuplicates: true },
        )
    : await db.from("favorite_stores").delete().eq("user_id", userId).eq("store_slug", storeSlug);
  return !error;
}

/** The bytes of a photo kept as text ("data:image/jpeg;base64,…"). */
export function photoBytes(dataUrl: string): { type: string; bytes: Uint8Array } | null {
  const match = /^data:([^;,]+);base64,(.*)$/.exec(dataUrl);
  if (!match) return null;
  const text = atob(match[2] ?? "");
  const bytes = new Uint8Array(text.length);
  for (let index = 0; index < text.length; index += 1) bytes[index] = text.charCodeAt(index);
  return { type: match[1] ?? "image/jpeg", bytes };
}

/**
 * Sends a photo to the Supabase and returns its address, or null when it could not be sent:
 * the store photos (logo, capa, item) by the conta de loja.
 */
export async function uploadPhoto(
  dataUrl: string,
  folder: "lojas",
  area: SupabaseArea,
  // Polimento 21: the name of the file, for the two photos of an item.
  file = `${crypto.randomUUID()}.jpg`,
): Promise<string | null> {
  const photo = photoBytes(dataUrl);
  if (!photo) return null;
  const db = supabaseFor(area);
  const name = `${folder}/${file}`;
  const { error } = await db.storage
    .from("fotos")
    .upload(name, photo.bytes, { contentType: photo.type, upsert: false });
  if (error) return null;
  return db.storage.from("fotos").getPublicUrl(name).data.publicUrl;
}

/**
 * Etapa 55: the photo of a problem is closed. It goes to the folder of the order, and the
 * order keeps only where it is (PROBLEM_PHOTO and the name); only the customer of the order,
 * the store and the Zupt open it (problemPhotoUrl).
 */
export const PROBLEM_PHOTO = "problemas:";

export function isProblemPhoto(photo: string) {
  return photo.startsWith(PROBLEM_PHOTO);
}

export async function uploadProblemPhoto(dataUrl: string, orderNumber: string) {
  const photo = photoBytes(dataUrl);
  if (!photo) return null;
  const name = `${orderNumber}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabaseFor("cliente")
    .storage.from("problemas")
    .upload(name, photo.bytes, { contentType: photo.type, upsert: false });
  return error ? null : PROBLEM_PHOTO + name;
}

/** An address that opens the closed photo for one hour, or null when this area cannot. */
export async function problemPhotoUrl(photo: string, area: SupabaseArea) {
  const { data, error } = await supabaseFor(area)
    .storage.from("problemas")
    .createSignedUrl(photo.slice(PROBLEM_PHOTO.length), 3600);
  return error ? null : data.signedUrl;
}

/** A store photo (logo, capa or item); it needs the conta de loja inside the Painel. */
export function uploadStorePhoto(dataUrl: string) {
  return uploadPhoto(dataUrl, "lojas", "loja");
}

/**
 * Polimento 21 (7.55): the photo of an item with its big one. The big one goes first; the small
 * one, named "-pequena.jpg", says that the big one is there (bigPhotoOf). When the big one could
 * not be sent, the small one goes alone, as before, and the item page shows it.
 */
export async function uploadItemPhotos(small: string, big: string | null) {
  if (big) {
    const name = crypto.randomUUID();
    if (await uploadPhoto(big, "lojas", "loja", name + BIG_ITEM_PHOTO)) {
      return uploadPhoto(small, "lojas", "loja", name + SMALL_ITEM_PHOTO);
    }
  }
  return uploadStorePhoto(small);
}

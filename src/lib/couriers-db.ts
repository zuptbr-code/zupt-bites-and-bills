// Etapa 52 (B4, plano do banco): os entregadores no banco de TESTE. The app keeps working with
// the same Couriers (src/lib/courier.ts) and the lists of each store (catalog.couriers); this
// file turns them into the rows of public.store_couriers, courier_links, courier_requests and
// courier_payments and back, and finds what changed to save.
import { clockNow } from "./clock";
import { readChangedBy, type ChangedShape } from "./db-changed";
import { readEvery } from "./db-pages";
import { sameEmail } from "./account";
import { sampleCatalog, type Catalog } from "./catalog";
import {
  samplePaymentsFor,
  type CourierAccount,
  type CourierPayment,
  type Couriers,
  type PayWay,
} from "./courier";
import type { Courier } from "./orders";
import { sampleCourierState, sampleOrdersFor } from "./sample-data";
import { supabaseFor, type SupabaseArea } from "./supabase";
import { phoneDigits } from "./validation";

export type StoreCourierRow = {
  store_slug: string;
  phone_digits: string;
  name: string;
  phone: string;
  position: number;
};
export type LinkRow = {
  store_slug: string;
  phone_digits: string;
  phone: string;
  state: "vinculado" | "recusado";
};
export type RequestRow = { store_slug: string; phone_digits: string; phone: string };
export type PaymentRow = {
  store_slug: string;
  id: string;
  courier: Courier;
  phone_digits: string;
  orders: string[];
  cents: number;
  way: PayWay;
  day: string;
};
export type ProfileRow = { name: string; phone: string; available: boolean; screen_on: boolean };

/** Etapa 106, parte 4: what tells a payment apart (the banco never changes one). */
type PaymentKey = { store_slug: string; id: string; created_at: string };
const PAYMENT_COLUMNS =
  "store_slug, id, courier, phone_digits, orders, cents, way, day, created_at";
const PAYMENT_SHAPE: ChangedShape<PaymentRow, PaymentKey> = {
  keyOf: (row) => `${row.store_slug}|${row.id}`,
  versionOf: (row) => row.created_at,
  keep: ({ created_at: _made, ...row }) => row,
};

export type CourierRows = {
  storeCouriers: StoreCourierRow[];
  links: LinkRow[];
  requests: RequestRow[];
  payments: PaymentRow[];
};

const TABLES = {
  storeCouriers: "store_couriers",
  links: "courier_links",
  requests: "courier_requests",
  payments: "courier_payments",
} as const;

type Part = keyof CourierRows;
const PARTS = Object.keys(TABLES) as Part[];

/** Each row is the store and the phone (only its numbers); a payment is the store and its id. */
function keyOf(part: Part, row: CourierRows[Part][number]) {
  return part === "payments"
    ? `${row.store_slug}|${(row as PaymentRow).id}`
    : `${row.store_slug}|${row.phone_digits}`;
}

/** The rows of what this device has: the lists of the stores, the links and the payments. */
export function courierRows(couriers: Couriers, catalog: Catalog): CourierRows {
  const storeCouriers: StoreCourierRow[] = [];
  for (const [slug, list] of Object.entries(catalog.couriers)) {
    list.forEach((courier, position) => {
      const digits = phoneDigits(courier.phone);
      if (
        !digits ||
        storeCouriers.some((row) => row.store_slug === slug && row.phone_digits === digits)
      ) {
        return;
      }
      storeCouriers.push({
        store_slug: slug,
        phone_digits: digits,
        name: courier.name,
        phone: courier.phone,
        position,
      });
    });
  }
  const byPhone = <T extends { slug: string; phone: string }>(one: T) => ({
    store_slug: one.slug,
    phone_digits: phoneDigits(one.phone),
    phone: one.phone,
  });
  return {
    storeCouriers,
    links: couriers.links.map((link) => ({ ...byPhone(link), state: link.state })),
    requests: couriers.requests.map(byPhone),
    payments: couriers.payments.map((payment) => ({
      store_slug: payment.slug,
      id: payment.id,
      courier: { name: payment.courier.name, phone: payment.courier.phone },
      phone_digits: phoneDigits(payment.courier.phone),
      orders: payment.orders,
      cents: payment.cents,
      way: payment.way,
      day: payment.day,
    })),
  };
}

export type CourierChanges = { upserts: CourierRows; deletes: CourierRows };

function emptyRows(): CourierRows {
  return { storeCouriers: [], links: [], requests: [], payments: [] };
}

/** What changed from the rows the banco has to the rows of this device. */
export function courierChanges(before: CourierRows, after: CourierRows): CourierChanges {
  const upserts = emptyRows();
  const deletes = emptyRows();
  for (const part of PARTS) {
    const old = new Map(before[part].map((row) => [keyOf(part, row), JSON.stringify(row)]));
    const now = new Set(after[part].map((row) => keyOf(part, row)));
    for (const row of after[part]) {
      if (old.get(keyOf(part, row)) !== JSON.stringify(row)) {
        (upserts[part] as CourierRows[Part][number][]).push(row);
      }
    }
    for (const row of before[part]) {
      if (!now.has(keyOf(part, row))) (deletes[part] as CourierRows[Part][number][]).push(row);
    }
  }
  return { upserts, deletes };
}

export function noCourierChanges(changes: CourierChanges) {
  return PARTS.every(
    (part) => changes.upserts[part].length === 0 && changes.deletes[part].length === 0,
  );
}

/**
 * Saves what changed, by the area that changed it. What goes away goes first (a courier that
 * changed his phone leaves the old one before the new one comes in). A payment undone stays in
 * the banco with the time it was undone, under a new id, so its id can be used again.
 */
export async function saveCouriersDb(
  changes: CourierChanges,
  area: SupabaseArea,
  step: "all" | "deletes" | "upserts" = "all",
): Promise<boolean> {
  const db = supabaseFor(area);
  if (step !== "upserts") {
    for (const part of PARTS) {
      for (const row of changes.deletes[part]) {
        const table = db.from(TABLES[part]);
        const { error } =
          part === "payments"
            ? await table
                .update({
                  id: `${(row as PaymentRow).id}~${Date.now()}`,
                  undone_at: clockNow().toISOString(),
                })
                .eq("store_slug", row.store_slug)
                .eq("id", (row as PaymentRow).id)
            : await table
                .delete()
                .eq("store_slug", row.store_slug)
                .eq("phone_digits", row.phone_digits);
        if (error) return false;
      }
    }
  }
  if (step !== "deletes") {
    for (const part of PARTS) {
      const rows = changes.upserts[part];
      if (rows.length === 0) continue;
      const onConflict = part === "payments" ? "store_slug,id" : "store_slug,phone_digits";
      const { error } = await db
        .from(TABLES[part])
        .upsert(rows as Record<string, unknown>[], { onConflict });
      if (error) return false;
    }
  }
  return true;
}

export type CourierData = CourierRows & { profiles: ProfileRow[] };

/** What the areas inside this device can see of the couriers, all together. */
export async function loadCouriersDb(areas: SupabaseArea[]): Promise<CourierData | null> {
  const found = new Map<string, Map<string, unknown>>();
  const profiles = new Map<string, ProfileRow>();
  const all = emptyRows();
  for (const area of areas) {
    const db = supabaseFor(area);
    const [lists, links, requests, payments, people] = await Promise.all([
      // Etapa 103 (plano final, U3): each list in parts of 1.000, in the order of its key.
      readEvery(() =>
        db
          .from("store_couriers")
          .select("store_slug, phone_digits, name, phone, position")
          .order("store_slug")
          .order("phone_digits"),
      ),
      readEvery(() =>
        db
          .from("courier_links")
          .select("store_slug, phone_digits, phone, state")
          .order("store_slug")
          .order("phone_digits"),
      ),
      readEvery(() =>
        db
          .from("courier_requests")
          .select("store_slug, phone_digits, phone")
          .order("store_slug")
          .order("phone_digits"),
      ),
      // Etapa 102 (plano final, U3): in parts of 1.000, in the order of its key. Etapa 106, parte 4:
      // a payment never changes (the banco refuses it; Desfazer takes it out of this list), so
      // only the new ones are read again; one deleted and made again has a new created_at.
      readChangedBy<PaymentRow, PaymentKey>(
        `${area}:courier_payments`,
        {
          index: () =>
            readEvery(() =>
              db
                .from("courier_payments")
                .select("store_slug, id, created_at")
                .is("undone_at", null)
                .order("store_slug")
                .order("id"),
            ),
          rows: (wanted) =>
            readEvery(() =>
              db
                .from("courier_payments")
                .select(PAYMENT_COLUMNS)
                .is("undone_at", null)
                .in(
                  "id",
                  wanted.map((one) => one.id),
                )
                .order("store_slug")
                .order("id"),
            ),
          all: () =>
            readEvery(() =>
              db
                .from("courier_payments")
                .select(PAYMENT_COLUMNS)
                .is("undone_at", null)
                .order("store_slug")
                .order("id"),
            ),
        },
        PAYMENT_SHAPE,
      ),
      readEvery(() =>
        db.from("courier_profiles").select("name, phone, available, screen_on").order("user_id"),
      ),
    ]);
    const results = { storeCouriers: lists, links, requests, payments };
    if (people.error || PARTS.some((part) => results[part].error)) return null;
    for (const part of PARTS) {
      const seen = found.get(part) ?? new Map<string, unknown>();
      found.set(part, seen);
      for (const row of (results[part].data ?? []) as CourierRows[Part][number][]) {
        const key = keyOf(part, row);
        if (seen.has(key)) continue;
        seen.set(key, row);
        (all[part] as CourierRows[Part][number][]).push(row);
      }
    }
    for (const row of (people.data ?? []) as ProfileRow[]) {
      profiles.set(phoneDigits(row.phone), row);
    }
  }
  all.storeCouriers.sort(
    (a, b) => a.store_slug.localeCompare(b.store_slug) || a.position - b.position,
  );
  all.payments.sort((a, b) => a.day.localeCompare(b.day) || a.id.localeCompare(b.id));
  return { ...all, profiles: [...profiles.values()] };
}

/**
 * The couriers and the lists of the stores as the banco has them. The account in use on this
 * device stays as it is (it comes from the banco when it enters); the others are what the banco
 * shows of them: the name, the phone and the Disponível.
 */
export function couriersOfRows(
  data: CourierData,
  local: Couriers,
  catalog: Catalog,
): { couriers: Couriers; lists: Catalog["couriers"] } {
  const lists: Catalog["couriers"] = {};
  for (const store of catalog.stores) lists[store.slug] = [];
  for (const row of data.storeCouriers) {
    (lists[row.store_slug] ??= []).push({ name: row.name, phone: row.phone });
  }
  const mine = local.session
    ? (local.accounts.find((account) => sameEmail(account.email, local.session ?? "")) ?? null)
    : null;
  const others: CourierAccount[] = data.profiles
    .filter((row) => !mine || phoneDigits(row.phone) !== phoneDigits(mine.phone))
    .map((row) => ({
      name: row.name,
      email: "",
      phone: row.phone,
      available: row.available,
      screenOn: row.screen_on,
    }));
  return {
    lists,
    couriers: {
      accounts: mine ? [mine, ...others] : others,
      session: local.session,
      links: data.links.map((row) => ({
        slug: row.store_slug,
        phone: row.phone,
        state: row.state,
      })),
      requests: data.requests.map((row) => ({ slug: row.store_slug, phone: row.phone })),
      payments: data.payments.map((row): CourierPayment => ({
        id: row.id,
        slug: row.store_slug,
        courier: { name: row.courier.name, phone: row.courier.phone },
        orders: row.orders,
        cents: row.cents,
        way: row.way,
        day: row.day,
      })),
    },
  };
}

/**
 * "Recarregar dados de teste": the example lists of the stores, the links of Rafael and the
 * example payments, made from the example orders of today.
 */
export function exampleCouriersPayload(today: Date): CourierRows {
  const orders = sampleOrdersFor(today);
  return courierRows(
    { ...sampleCourierState, payments: samplePaymentsFor(orders, sampleCatalog, today) },
    sampleCatalog,
  );
}

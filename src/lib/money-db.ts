// Etapa 53 (B5, plano do banco): o dinheiro da Zupt no banco de TESTE. The app keeps working
// with the same values (src/lib/finance.ts and src/lib/billing.ts): the configurações do dono
// and the regra geral (public.owner_settings), what happened to each closing
// (public.commission_records) and the lançamentos made by hand (public.ledger_entries). The
// closings themselves are still worked out by the app, from the orders of the banco.
import { defaultGeneral, type GeneralBilling } from "./billing";
import type { CommissionRecord, CommissionRecords, ManualEntry, OwnerSettings } from "./finance";
import {
  closingKey,
  sampleCommissionsFor,
  sampleEntriesFor,
  sampleOrdersFor,
  sampleOwnerSettings,
} from "./sample-data";
import { readEvery } from "./db-pages";
import { isPixKeyType } from "./pix";
import { supabaseFor, type SupabaseArea } from "./supabase";

export type SettingsRow = {
  pix_key: string;
  /** The kind of the Pix key; "" for a key saved before it existed. */
  pix_type?: string;
  receiver: string;
  due_day: number;
  billing: GeneralBilling;
};
export type CommissionRow = {
  store_slug: string;
  month: string;
  informed: string | null;
  received: CommissionRecord["received"] | null;
};

export function settingsRow(settings: OwnerSettings, billing: GeneralBilling): SettingsRow {
  return {
    pix_key: settings.pixKey,
    ...(settings.pixType ? { pix_type: settings.pixType } : {}),
    receiver: settings.receiver,
    due_day: settings.dueDay,
    billing,
  };
}

export function settingsOfRow(row: SettingsRow) {
  return {
    ownerSettings: {
      pixKey: row.pix_key,
      receiver: row.receiver,
      dueDay: row.due_day,
      ...(isPixKeyType(row.pix_type) ? { pixType: row.pix_type } : {}),
    },
    billing: row.billing,
  };
}

/** "mercado-sol:2026-11" is the store and the month (the slug has no ":"). */
export function commissionRow(key: string, record: CommissionRecord): CommissionRow {
  const at = key.lastIndexOf(":");
  return {
    store_slug: key.slice(0, at),
    month: key.slice(at + 1),
    informed: record.informed ?? null,
    received: record.received ?? null,
  };
}

export function commissionsOfRows(rows: CommissionRow[]): CommissionRecords {
  const records: CommissionRecords = {};
  for (const row of rows) {
    const record: CommissionRecord = {};
    if (row.received) record.received = row.received;
    if (row.informed) record.informed = row.informed;
    if (record.received || record.informed) records[closingKey(row.store_slug, row.month)] = record;
  }
  return records;
}

/** What the areas inside this device can see of the money; null is what they cannot see. */
export type MoneyData = {
  settings: { ownerSettings: OwnerSettings; billing: GeneralBilling } | null;
  commissions: CommissionRecords | null;
  entries: ManualEntry[] | null;
};

/** Etapa 98 (plano final): the configurações are read as the dono or the conta de loja, when in. */
export function settingsReader(areas: SupabaseArea[]): SupabaseArea {
  if (areas.includes("dono")) return "dono";
  if (areas.includes("loja")) return "loja";
  return areas[0] ?? "cliente";
}

export async function loadMoneyDb(areas: SupabaseArea[]): Promise<MoneyData | null> {
  if (areas.length === 0) return { settings: null, commissions: null, entries: null };
  const settings = await supabaseFor(settingsReader(areas))
    .from("owner_settings")
    .select("pix_key, pix_type, receiver, due_day, billing")
    .maybeSingle();
  if (settings.error) return null;
  const panels = areas.filter((area) => area === "loja" || area === "dono");
  let commissions: CommissionRecords | null = null;
  if (panels.length > 0) {
    const rows = new Map<string, CommissionRow>();
    for (const area of panels) {
      // Etapa 103 (plano final, U3): in parts of 1.000, in the order of its key.
      const result = await readEvery(() =>
        supabaseFor(area)
          .from("commission_records")
          .select("store_slug, month, informed, received")
          .order("store_slug")
          .order("month"),
      );
      if (result.error) return null;
      for (const row of result.data as CommissionRow[]) {
        rows.set(closingKey(row.store_slug, row.month), row);
      }
    }
    commissions = commissionsOfRows([...rows.values()]);
  }
  let entries: ManualEntry[] | null = null;
  if (areas.includes("dono")) {
    // Etapa 103: in parts of 1.000, in the order they were made (and the id, for the same time).
    const result = await readEvery(() =>
      supabaseFor("dono")
        .from("ledger_entries")
        .select("id, kind, description, cents, day, category")
        .order("created_at")
        .order("id"),
    );
    if (result.error) return null;
    entries = result.data as ManualEntry[];
  }
  return {
    settings: settings.data ? settingsOfRow(settings.data as SettingsRow) : null,
    commissions,
    entries,
  };
}

/** Salvar (tela 52) and the regra geral: only the dono. */
export async function saveSettingsDb(settings: OwnerSettings, billing: GeneralBilling) {
  const { error } = await supabaseFor("dono")
    .from("owner_settings")
    .upsert({ id: true, ...settingsRow(settings, billing) }, { onConflict: "id" });
  return !error;
}

/** "Avisar que paguei" (the store) and "Marcar como recebida" or "Desfazer" (the dono). */
export async function saveCommissionDb(key: string, record: CommissionRecord, area: SupabaseArea) {
  const { error } = await supabaseFor(area)
    .from("commission_records")
    .upsert(commissionRow(key, record), { onConflict: "store_slug,month" });
  return !error;
}

export async function addEntryDb(entry: ManualEntry) {
  const { error } = await supabaseFor("dono").from("ledger_entries").insert(entry);
  return !error;
}

export async function removeEntryDb(id: string) {
  const { error } = await supabaseFor("dono").from("ledger_entries").delete().eq("id", id);
  return !error;
}

/** "Recarregar dados de teste": the example money of today. */
export function exampleMoneyPayload(today: Date) {
  const commissions = sampleCommissionsFor(sampleOrdersFor(today), today);
  return {
    settings: settingsRow(sampleOwnerSettings, defaultGeneral),
    commissions: Object.entries(commissions).map(([key, record]) => commissionRow(key, record)),
    entries: sampleEntriesFor(today),
  };
}

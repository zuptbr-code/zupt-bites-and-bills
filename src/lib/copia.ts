// Etapa 78 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): a cópia de segurança no Painel da Zupt. "Baixar cópia agora"
// lê do banco, com a conta da Zupt, o que o Painel da Zupt já mostra (as lojas, o cardápio, os
// pedidos, os entregadores, as avaliações e o dinheiro) e baixa um arquivo. Ficam fora o celular,
// o e-mail e o endereço dos clientes (pela lei de dados) e as fotos (continuam no Supabase; o
// arquivo guarda só o endereço de cada uma). Nada muda no banco.

import { readStoreLinks, readStorePrivate, STORE_PUBLIC_COLUMNS } from "./catalog-db";
import { supabaseFor } from "./supabase";

/** One list of the cópia: its name in the file and how it is read from the banco. */
export type BackupList = { name: string; table: string; columns: string; order: string[] };

/** The lists of the cópia, in the order of the file (the dono reads all of them already). */
export const BACKUP_LISTS: readonly BackupList[] = [
  // Etapa 98 (plano final): coluna por coluna; a conta e o motivo vêm de readStorePrivate.
  {
    name: "lojas",
    table: "stores",
    columns: `slug, owner_id, ${STORE_PUBLIC_COLUMNS.replace("slug, ", "")}, created_at, updated_at`,
    order: ["slug"],
  },
  { name: "cardapio", table: "menu_items", columns: "*", order: ["id"] },
  {
    name: "pedidos",
    table: "orders",
    columns: "number, store_slug, customer_id, status, data, created_at, updated_at",
    order: ["number"],
  },
  {
    name: "avaliacoesTiradas",
    table: "order_hidden_ratings",
    columns: "*",
    order: ["number", "kind"],
  },
  { name: "entregadores", table: "courier_profiles", columns: "*", order: ["user_id"] },
  {
    name: "entregadoresDasLojas",
    table: "store_couriers",
    columns: "*",
    order: ["store_slug", "phone_digits"],
  },
  {
    name: "convitesDeEntregadores",
    table: "courier_links",
    columns: "*",
    order: ["store_slug", "phone_digits"],
  },
  {
    name: "pedidosDeEntregadores",
    table: "courier_requests",
    columns: "*",
    order: ["store_slug", "phone_digits"],
  },
  { name: "pagamentosAosEntregadores", table: "courier_payments", columns: "*", order: ["id"] },
  { name: "comissoes", table: "commission_records", columns: "*", order: ["store_slug", "month"] },
  { name: "mensalidades", table: "store_billing", columns: "*", order: ["store_slug"] },
  { name: "lancamentos", table: "ledger_entries", columns: "*", order: ["id"] },
  { name: "configuracoes", table: "owner_settings", columns: "*", order: ["id"] },
] as const;

/** How many rows each read brings (the banco gives at most 1000 at a time). */
export const BACKUP_PAGE = 1000;

type Row = Record<string, unknown>;

const isRecord = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * A pedido without the customer's contacts: no address (and no full address), no phone, and the
 * photo of a problem stays out. The name of the customer stays, as on the Painel da Zupt.
 */
export function orderWithoutContacts(row: Row): Row {
  if (!isRecord(row["data"])) return row;
  const data: Row = { ...row["data"] };
  delete data["address"];
  delete data["place"];
  if (isRecord(data["customer"])) {
    const { name } = data["customer"];
    data["customer"] = typeof name === "string" ? { name } : {};
  }
  if (isRecord(data["problem"])) {
    const problem: Row = { ...data["problem"] };
    delete problem["photo"];
    data["problem"] = problem;
  }
  return { ...row, data };
}

/** The file: when it was made, from which banco, how many of each and the lists themselves. */
export function backupFile(lists: Record<string, Row[]>, madeAt: Date, testBank: boolean) {
  const clean: Record<string, Row[]> = {
    ...lists,
    pedidos: (lists["pedidos"] ?? []).map(orderWithoutContacts),
  };
  const counts = Object.fromEntries(
    BACKUP_LISTS.map((list) => [list.name, clean[list.name]?.length ?? 0]),
  );
  return {
    app: "Zupz",
    copia: "Cópia de segurança do Painel da Zupz",
    feitaEm: madeAt.toISOString(),
    banco: testBank ? "teste" : "verdade",
    foraDaCopia:
      "O celular, o e-mail e o endereço dos clientes (lei de dados) e as fotos (continuam no Supabase).",
    quantos: counts,
    listas: Object.fromEntries(BACKUP_LISTS.map((list) => [list.name, clean[list.name] ?? []])),
  };
}

/** "zupz-copia-2026-12-28.json", by the day of the computer (Etapa 93: o nome Zupz). */
export function backupFileName(madeAt: Date) {
  const day = [
    madeAt.getFullYear(),
    String(madeAt.getMonth() + 1).padStart(2, "0"),
    String(madeAt.getDate()).padStart(2, "0"),
  ].join("-");
  return `zupz-copia-${day}.json`;
}

/** Where this computer keeps the day of the last cópia. */
export const LAST_BACKUP_KEY = "zupt-ultima-copia";

/** How many days without a cópia before "Precisa da sua atenção" says so. */
export const BACKUP_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

/** True when no cópia was made on this computer, or the last one is more than 7 days old. */
export function backupLate(last: string | null, now: Date) {
  if (!last) return true;
  const made = Date.parse(last);
  if (Number.isNaN(made)) return true;
  return now.getTime() - made > BACKUP_DAYS * DAY_MS;
}

/** The words of the card in "Precisa da sua atenção". */
export function backupLateText(last: string | null) {
  return last
    ? `Faz mais de ${BACKUP_DAYS} dias da última cópia`
    : "Nenhuma cópia baixada neste computador";
}

/** The line under the button: when the last cópia was made on this computer. */
export function lastBackupText(last: string | null) {
  if (!last) return "Nenhuma cópia baixada neste computador ainda.";
  const made = new Date(last);
  if (Number.isNaN(made.getTime())) return "Nenhuma cópia baixada neste computador ainda.";
  const day = made.toLocaleDateString("pt-BR", { day: "numeric", month: "long" });
  const time = made.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `Última cópia neste computador: ${day}, às ${time}.`;
}

/**
 * Reads every list from the banco with the conta da Zupt, 1000 rows at a time. Null when one of
 * them does not come (no internet, or the banco refused): then no file is made.
 */
export async function readBackupLists(): Promise<Record<string, Row[]> | null> {
  const db = supabaseFor("dono");
  const lists: Record<string, Row[]> = {};
  for (const list of BACKUP_LISTS) {
    const rows: Row[] = [];
    for (let from = 0; ; from += BACKUP_PAGE) {
      let query = db.from(list.table).select(list.columns);
      for (const column of list.order) query = query.order(column);
      const { data, error } = await query.range(from, from + BACKUP_PAGE - 1);
      if (error || !data) return null;
      rows.push(...(data as unknown as Row[]));
      if (data.length < BACKUP_PAGE) break;
    }
    lists[list.name] = rows;
  }
  // Etapa 98: the conta and the reason of each store, as the dono reads them.
  const privateRows = await readStorePrivate(db);
  if (!privateRows) return null;
  const privateOf = new Map(privateRows.map((row) => [row.slug, row]));
  // Etapa 114: "Loja só pelo link" of each store (off from a banco without it yet).
  const linkRows = await readStoreLinks(db);
  if (!linkRows) return null;
  const linksOf = new Map(linkRows.map((row) => [row.slug, row]));
  lists["lojas"] = (lists["lojas"] ?? []).map((row) => {
    const found = privateOf.get(String(row["slug"]));
    const links = linksOf.get(String(row["slug"]));
    return {
      ...row,
      owner_email: found?.owner_email ?? "",
      status_reason: found?.status_reason ?? "",
      link_only_allowed: links?.link_only_allowed === true,
      link_only: links?.link_only === true,
    };
  });
  return lists;
}

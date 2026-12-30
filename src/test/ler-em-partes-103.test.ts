// Etapa 103 do plano final (U3, parte 3): o cardápio, as contas do mês do Painel da Zupz e as
// listas dos entregadores vêm em partes de 1.000, em ordem, e nada some passando de 1.000.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** A banco de mentira que, como o Supabase, entrega no máximo 1.000 linhas por leitura. */
const banco = vi.hoisted(() => {
  const tables: Record<string, Record<string, unknown>[]> = {};
  function query(table: string) {
    const orders: string[] = [];
    let single = false;
    const rowsNow = () =>
      [...(tables[table] ?? [])].sort((a, b) => {
        for (const column of orders) {
          const x = String(a[column]);
          const y = String(b[column]);
          if (x !== y) return x < y ? -1 : 1;
        }
        return 0;
      });
    const builder = {
      select: () => builder,
      eq: () => builder,
      is: () => builder,
      in: () => builder,
      maybeSingle: () => ((single = true), builder),
      order: (column: string) => (orders.push(column), builder),
      range: async (from: number, to: number) => ({
        data: rowsNow().slice(from, Math.min(to + 1, from + 1000)),
        error: null,
      }),
      // Sem `.range`, o Supabase também corta em 1.000.
      then: (done: (value: unknown) => void) =>
        done({ data: single ? null : rowsNow().slice(0, 1000), error: null }),
    };
    return builder;
  }
  const state = { noRpc: false };
  const missing = {
    order: () => missing,
    range: async () => ({ data: null, error: { code: "PGRST202" } }),
  };
  return {
    tables,
    state,
    client: { from: query, rpc: (name: string) => (state.noRpc ? missing : query(name)) },
  };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => banco.client,
}));

import { loadCatalogDb } from "@/lib/catalog-db";
import { loadMoneyDb } from "@/lib/money-db";

const pad = (n: number) => String(n).padStart(5, "0");

beforeEach(() => {
  banco.state.noRpc = false;
  for (const key of Object.keys(banco.tables)) delete banco.tables[key];
  banco.tables["stores"] = Array.from({ length: 3 }, (_, i) => ({
    slug: `loja-${i}`,
    position: i,
  }));
  banco.tables["store_private_fields"] = banco.tables["stores"].map((row) => ({
    slug: row["slug"],
    owner_email: `${row["slug"]}@exemplo.com`,
    status_reason: "",
  }));
  banco.tables["menu_items"] = Array.from({ length: 2500 }, (_, i) => ({
    id: `item-${pad(i)}`,
    store_slug: `loja-${i % 3}`,
    position: i,
  }));
  banco.tables["store_billing"] = [];
  banco.tables["item_kitchen"] = [];
  banco.tables["commission_records"] = Array.from({ length: 1500 }, (_, i) => ({
    store_slug: `loja-${pad(i)}`,
    month: "2026-12",
    informed: "2026-12-05",
    received: null,
  }));
  banco.tables["ledger_entries"] = Array.from({ length: 1200 }, (_, i) => ({
    id: `l-${pad(i)}`,
    kind: "saida",
    description: "Gasto",
    cents: 100,
    day: "2026-12-01",
    category: "",
    created_at: `2026-12-01T00:00:00.${pad(i)}Z`,
  }));
});

describe("Etapa 103: nada some passando de 1.000", () => {
  it("o cardápio vem com os 2.500 itens", async () => {
    const rows = await loadCatalogDb(["loja", "dono"]);
    expect(rows).not.toBeNull();
    expect(rows!.items).toHaveLength(2500);
    expect(new Set(rows!.items.map((item) => item.id)).size).toBe(2500);
    expect(rows!.stores).toHaveLength(3);
    expect(rows!.stores[0]!.owner_email).toBe("loja-0@exemplo.com");
  });

  it("num banco sem a função da Etapa 98 (o de verdade hoje), a conta da loja vem das colunas", async () => {
    banco.state.noRpc = true;
    banco.tables["stores"] = banco.tables["stores"]!.map((row) => ({
      ...row,
      owner_email: `${row["slug"]}@colunas.com`,
      status_reason: "",
    }));
    const rows = await loadCatalogDb(["dono"]);
    expect(rows!.stores.map((store) => store.owner_email)).toEqual([
      "loja-0@colunas.com",
      "loja-1@colunas.com",
      "loja-2@colunas.com",
    ]);
  });

  it("as comissões e os lançamentos do Painel da Zupz vêm todos", async () => {
    const money = await loadMoneyDb(["dono"]);
    expect(money).not.toBeNull();
    expect(Object.keys(money!.commissions!)).toHaveLength(1500);
    expect(money!.entries).toHaveLength(1200);
    // na ordem em que foram feitos, como antes
    expect(money!.entries![0]!.id).toBe("l-00000");
    expect(money!.entries![1199]!.id).toBe("l-01199");
    expect(money!.entries!.reduce((sum, entry) => sum + entry.cents, 0)).toBe(120000);
  });
});

describe("Etapa 103: as leituras têm ordem", () => {
  it("cardápio, contas do mês e entregadores", () => {
    const catalog = readFileSync("src/lib/catalog-db.ts", "utf8");
    for (const table of ["stores", "menu_items", "store_billing", "item_kitchen"]) {
      expect(catalog).toMatch(new RegExp(`readEvery\\(\\(\\) =>\\s*db\\s*\\.from\\("${table}"\\)`));
    }
    expect(catalog).toContain('readEvery(() => db.rpc("store_private_fields").order("slug"))');
    const money = readFileSync("src/lib/money-db.ts", "utf8");
    for (const table of ["commission_records", "ledger_entries"]) {
      expect(money).toMatch(
        new RegExp(`readEvery\\(\\(\\) =>\\s*supabaseFor\\([^)]*\\)\\s*\\.from\\("${table}"\\)`),
      );
    }
    const couriers = readFileSync("src/lib/couriers-db.ts", "utf8");
    for (const table of [
      "store_couriers",
      "courier_links",
      "courier_requests",
      "courier_profiles",
    ]) {
      expect(couriers).toMatch(
        new RegExp(`readEvery\\(\\(\\) =>\\s*db\\s*\\.from\\("${table}"\\)`),
      );
    }
    const profiles = readFileSync("src/lib/courier-profile-db.ts", "utf8");
    expect(profiles).toMatch(/readEvery\(\(\) =>\s*db\.from\("courier_profiles"\)/);
  });
});

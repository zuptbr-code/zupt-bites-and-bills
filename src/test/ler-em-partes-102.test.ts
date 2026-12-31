// Etapa 102 do plano final (U3, parte 2): o que a loja, o entregador e o cliente leem do banco
// vem em partes de 1.000, em ordem, e nada some passando de 1.000. As telas continuam iguais.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

/** A banco de mentira que, como o Supabase, entrega no máximo 1.000 linhas por leitura. */
const banco = vi.hoisted(() => {
  const tables: Record<string, Record<string, unknown>[]> = {};
  const readings: { table: string; from: number; to: number }[] = [];
  function query(table: string) {
    const orders: string[] = [];
    const filters: [string, unknown][] = [];
    const within: [string, unknown[]][] = [];
    const builder = {
      select: () => builder,
      eq: (column: string, value: unknown) => (filters.push([column, value]), builder),
      is: (column: string, value: unknown) => (filters.push([column, value]), builder),
      // Etapa 106: só as linhas destes números.
      in: (column: string, values: unknown[]) => (within.push([column, values]), builder),
      order: (column: string) => (orders.push(column), builder),
      range: async (from: number, to: number) => {
        readings.push({ table, from, to });
        const rows = (tables[table] ?? [])
          .filter((row) => filters.every(([column, value]) => (row[column] ?? null) === value))
          .filter((row) => within.every(([column, values]) => values.includes(row[column])))
          .sort((a, b) => {
            for (const column of orders) {
              const x = String(a[column]).padStart(12, "0");
              const y = String(b[column]).padStart(12, "0");
              if (x !== y) return x < y ? -1 : 1;
            }
            return 0;
          });
        return { data: rows.slice(from, Math.min(to + 1, from + 1000)), error: null };
      },
      // Sem `.range`, o Supabase também corta em 1.000 (e sem ordem certa).
      then: (done: (value: unknown) => void) =>
        done({ data: (tables[table] ?? []).slice(0, 1000), error: null }),
    };
    return builder;
  }
  // Etapa 106, parte 5: the app asks whose rows they are (no one inside, in this test).
  const auth = { getSession: async () => ({ data: { session: null } }) };
  return { tables, readings, client: { from: query, auth } };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => banco.client,
}));

import { forgetChanged } from "@/lib/db-changed";
import { readAllPages, readEvery } from "@/lib/db-pages";
import { loadLiveDb } from "@/lib/orders-db";

function fill(total: number) {
  // Etapa 106: o aparelho guarda o que já leu; cada teste começa do zero.
  forgetChanged();
  for (const key of Object.keys(banco.tables)) delete banco.tables[key];
  banco.readings.length = 0;
  const numbers = Array.from({ length: total }, (_, i) => 1001 + i);
  banco.tables["orders"] = numbers.map((number) => ({
    number,
    customer_id: "outra-pessoa",
    status: "entregue",
    data: { storeSlug: "brasa-do-bairro", itemsCents: 1000, totalCents: 1490 },
  }));
  banco.tables["order_codes"] = numbers.map((number) => ({ number, code: String(number % 10000) }));
  banco.tables["order_messages"] = numbers.map((number) => ({
    id: `m-${number}`,
    number,
    side: "loja",
    text: "Oi",
    time: "12:00",
    sent_at: `2026-12-01T12:00:00.${String(number).padStart(6, "0")}Z`,
  }));
  banco.tables["chat_reads"] = numbers.map((number) => ({ number, side: "loja", seen: 1 }));
  banco.tables["order_contacts"] = numbers.map((number) => ({
    number,
    customer: { name: "Cliente", phone: "" },
    address: "Rua A, 1",
    place: null,
  }));
  return numbers;
}

describe("Etapa 102: ler em partes até a última", () => {
  it("para na parte que veio menor, sem ler outra vazia", async () => {
    const asked: number[] = [];
    const rows = Array.from({ length: 2300 }, (_, i) => i);
    const got = await readAllPages(
      async (from, to) => (asked.push(from), { data: rows.slice(from, to + 1), error: null }),
      1000,
      true,
    );
    expect(got.data).toEqual(rows);
    expect(asked).toEqual([0, 1000, 2000]);
  });

  it("com exatamente 1.000 linhas, lê mais uma parte (vazia) para ter certeza", async () => {
    const asked: number[] = [];
    const rows = Array.from({ length: 1000 }, (_, i) => i);
    await readAllPages(
      async (from, to) => (asked.push(from), { data: rows.slice(from, to + 1), error: null }),
      1000,
      true,
    );
    expect(asked).toEqual([0, 1000]);
  });

  it("refaz a leitura para cada parte, com a ordem", async () => {
    fill(1500);
    const made = vi.fn(() => banco.client.from("orders").select().order("number"));
    const got = await readEvery(made);
    expect(made).toHaveBeenCalledTimes(2);
    expect(got.data).toHaveLength(1500);
  });
});

describe("Etapa 102: a loja com mais de 1.000 pedidos", () => {
  beforeEach(() => void fill(2500));

  it("vê todos os 2.500 pedidos, com código, conversa e contato de cada um", async () => {
    const live = await loadLiveDb(["loja"]);
    expect(live).not.toBeNull();
    const numbers = live!.orders.map((order) => Number(order.number));
    expect(new Set(numbers).size).toBe(2500);
    expect(Math.max(...numbers)).toBe(3500);
    expect(Math.min(...numbers)).toBe(1001);
    // os mais novos primeiro, como antes
    expect(numbers[0]).toBe(3500);
    const newest = live!.orders[0]!;
    expect(newest.deliveryCode).toBe(String(3500 % 10000));
    expect(newest.customer?.name).toBe("Cliente");
    expect(Object.keys(live!.chats)).toHaveLength(2500);
    expect(Object.keys(live!.seen)).toHaveLength(2500);
    // a soma dos itens bate, centavo por centavo
    expect(live!.orders.reduce((sum, order) => sum + order.itemsCents, 0)).toBe(2500 * 1000);
  });

  it("cada lista é lida em 3 partes de até 1.000", async () => {
    await loadLiveDb(["loja"]);
    const orders = banco.readings.filter((one) => one.table === "orders");
    // Etapa 106: na primeira vez, a lista pequena (número e hora da mudança) e depois os pedidos
    // inteiros, cada uma em 3 partes.
    const parts = [
      [0, 999],
      [1000, 1999],
      [2000, 2999],
    ];
    expect(orders.map((one) => [one.from, one.to])).toEqual([...parts, ...parts]);
    // Na segunda, nada mudou: só a lista pequena.
    banco.readings.length = 0;
    const again = await loadLiveDb(["loja"]);
    expect(again!.orders).toHaveLength(2500);
    const second = banco.readings.filter((one) => one.table === "orders");
    expect(second.map((one) => [one.from, one.to])).toEqual(parts);
  });
});

describe("Etapa 102: as leituras têm ordem", () => {
  it("pedidos, códigos, conversa, contatos, avisos e pagamentos dos entregadores", () => {
    const orders = readFileSync("src/lib/orders-db.ts", "utf8");
    for (const table of [
      "orders",
      "order_codes",
      "order_messages",
      "chat_reads",
      "order_hidden_ratings",
      "order_contacts",
      "notices",
    ]) {
      expect(orders).toMatch(
        new RegExp(
          `readEvery\\(\\(\\) =>\\s+(supabaseFor\\("cliente"\\)|db)\\s*\\.from\\("${table}"\\)`,
        ),
      );
    }
    const couriers = readFileSync("src/lib/couriers-db.ts", "utf8");
    expect(couriers).toMatch(/readEvery\(\(\) =>\s+db\s+\.from\("courier_payments"\)/);
  });
});

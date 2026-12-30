// Etapa 106 do plano final: com a ligação ao vivo ligada, a leitura de garantia é de minuto em
// minuto; sem ela, de 10 em 10 segundos, como antes. O que muda continua chegando na hora.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => {
  const subscribed: ((status: string) => void)[] = [];
  const removed: unknown[] = [];
  const client = {
    channel: () => {
      const channel = {
        on: () => channel,
        subscribe: (done: (status: string) => void) => (subscribed.push(done), channel),
      };
      return channel;
    },
    removeChannel: async (channel: unknown) => void removed.push(channel),
  };
  return { subscribed, removed, client };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => fake.client,
}));

import { CHANGED_MAX, CHANGED_PART, forgetChanged, readChanged } from "@/lib/db-changed";
import { LIVE_CHECK_MS, LIVE_CONNECTED_CHECK_MS, liveCheckMs } from "@/lib/live-pace";
import { watchLiveDb } from "@/lib/orders-db";

describe("Etapa 106: de quanto em quanto tempo o aparelho confere", () => {
  it("de minuto em minuto com a ligação ao vivo; de 10 em 10 segundos sem ela", () => {
    expect(LIVE_CHECK_MS).toBe(10_000);
    expect(LIVE_CONNECTED_CHECK_MS).toBe(60_000);
    expect(liveCheckMs(true)).toBe(60_000);
    expect(liveCheckMs(false)).toBe(10_000);
  });

  it("só conta como ligado quando todas as áreas do aparelho estão ligadas", () => {
    fake.subscribed.length = 0;
    const connected: boolean[] = [];
    const changes = vi.fn();
    const stop = watchLiveDb(["loja", "dono"], changes, (now) => connected.push(now));
    expect(fake.subscribed).toHaveLength(2);
    fake.subscribed[0]!("SUBSCRIBED");
    expect(connected).toEqual([false]);
    // ao ligar, lê na hora o que mudou enquanto ligava
    expect(changes).toHaveBeenCalledTimes(1);
    fake.subscribed[1]!("SUBSCRIBED");
    expect(connected).toEqual([false, true]);
    expect(changes).toHaveBeenCalledTimes(2);
    // a ligação de uma área cai: volta a conferir de 10 em 10 segundos
    fake.subscribed[0]!("CHANNEL_ERROR");
    expect(connected).toEqual([false, true, false]);
    fake.subscribed[0]!("SUBSCRIBED");
    expect(connected).toEqual([false, true, false, true]);
    stop();
    expect(fake.removed).toHaveLength(2);
  });

  it("o aparelho usa a regra, e nada é conferido depois que a tela fecha", () => {
    const app = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(app).not.toContain("setInterval(() => void refreshLive(areas), 10_000)");
    expect(app).toContain("liveCheckMs(connected)");
    expect(app).toContain("watchLiveDb(areas, soon, onConnected)");
    expect(app).toMatch(/ended = true;\s*stop\(\);/);
    expect(app).toMatch(/if \(ended\) return;/);
  });
});

describe("Etapa 106, parte 2: baixar de novo só o que mudou", () => {
  type Row = { number: number; updated_at: string; text: string };
  function fakeTable(rows: Row[]) {
    const asked: number[][] = [];
    let alls = 0;
    let fail = false;
    const reader = {
      index: async () =>
        fail
          ? { data: null, error: "sem internet" }
          : { data: rows.map(({ number, updated_at }) => ({ number, updated_at })), error: null },
      rows: async (numbers: number[]) => {
        asked.push(numbers);
        return { data: rows.filter((row) => numbers.includes(row.number)), error: null };
      },
      all: async () => ((alls += 1), { data: [...rows], error: null }),
    };
    return {
      reader,
      asked,
      alls: () => alls,
      fail: (on: boolean) => void (fail = on),
    };
  }
  const rowsOf = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ number: 1001 + i, updated_at: "t1", text: `p${i}` }));

  it("na primeira vez baixa tudo; depois, nada se nada mudou", async () => {
    forgetChanged();
    const rows = rowsOf(3);
    const table = fakeTable(rows);
    const first = await readChanged("t:a", table.reader);
    expect(first.data).toEqual([
      { number: 1001, text: "p0" },
      { number: 1002, text: "p1" },
      { number: 1003, text: "p2" },
    ]);
    expect(table.asked).toEqual([[1001, 1002, 1003]]);
    const again = await readChanged("t:a", table.reader);
    expect(again.data).toEqual(first.data);
    expect(table.asked).toHaveLength(1);
  });

  it("baixa só o que mudou ou é novo; o que sumiu sai do aparelho", async () => {
    forgetChanged();
    const rows = rowsOf(3);
    const table = fakeTable(rows);
    await readChanged("t:b", table.reader);
    rows[1] = { number: 1002, updated_at: "t2", text: "mudou" };
    rows.splice(0, 1);
    rows.push({ number: 1004, updated_at: "t1", text: "novo" });
    const next = await readChanged("t:b", table.reader);
    expect(table.asked[1]).toEqual([1002, 1004]);
    expect(next.data).toEqual([
      { number: 1002, text: "mudou" },
      { number: 1003, text: "p2" },
      { number: 1004, text: "novo" },
    ]);
  });

  it("muitas mudanças de uma vez: lê tudo numa leitura só; muitas poucas: em partes", async () => {
    forgetChanged();
    const big = fakeTable(rowsOf(CHANGED_MAX + 1));
    const all = await readChanged("t:c", big.reader);
    expect(all.data).toHaveLength(CHANGED_MAX + 1);
    expect(big.alls()).toBe(1);
    expect(big.asked).toHaveLength(0);
    const medium = fakeTable(rowsOf(CHANGED_PART * 2 + 1));
    const parts = await readChanged("t:d", medium.reader);
    expect(parts.data).toHaveLength(CHANGED_PART * 2 + 1);
    expect(medium.asked.map((one) => one.length)).toEqual([CHANGED_PART, CHANGED_PART, 1]);
  });

  it("sem internet dá erro, como antes, e a próxima leitura continua certa", async () => {
    forgetChanged();
    const rows = rowsOf(2);
    const table = fakeTable(rows);
    await readChanged("t:e", table.reader);
    table.fail(true);
    expect(await readChanged("t:e", table.reader)).toEqual({ data: null, error: "sem internet" });
    table.fail(false);
    rows[0] = { number: 1001, updated_at: "t2", text: "mudou" };
    const next = await readChanged("t:e", table.reader);
    expect(next.data?.[0]).toEqual({ number: 1001, text: "mudou" });
  });

  it("uma linha que sumiu entre a lista e a leitura não fica no aparelho", async () => {
    forgetChanged();
    const rows = rowsOf(2);
    const table = fakeTable(rows);
    await readChanged("t:f", table.reader);
    rows[0] = { number: 1001, updated_at: "t2", text: "mudou" };
    const reader = { ...table.reader, rows: async () => ({ data: [], error: null }) };
    const next = await readChanged("t:f", reader);
    expect(next.data).toEqual([{ number: 1002, text: "p1" }]);
  });

  it("os pedidos e os contatos usam a regra; o resto continua como antes", () => {
    const db = readFileSync("src/lib/orders-db.ts", "utf8");
    expect(db).toContain("readChanged<OrderRow>(`${area}:orders`");
    expect(db).toContain("readChanged<ContactRow>(`${area}:order_contacts`");
    expect(db).toContain('db.from("orders").select("number, updated_at").order("number")');
    expect(db).toContain('db.from("order_contacts").select("number, updated_at").order("number")');
  });
});

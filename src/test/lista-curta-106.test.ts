// Etapa 106 do plano final, parte 5: a lista pequena (número e hora da última mudança) traz só o
// que mudou desde a última leitura, junto com os pedidos abertos, que podem sair da vista da
// conta sem mudar para ela (o pedido que outro entregador pegou). A lista inteira volta a cada
// 5 minutos e sempre que a conta do aparelho muda.
import { afterEach, describe, expect, it, vi } from "vitest";

/** A banco de mentira que guarda as perguntas de cada leitura. */
const banco = vi.hoisted(() => {
  const tables: Record<string, Record<string, unknown>[]> = {};
  const asked: { table: string; select: string; or?: string; gt?: [string, string] }[] = [];
  const who = { id: "loja-1" as string | null };
  function query(table: string) {
    const ask: (typeof asked)[number] = { table, select: "" };
    const tests: ((row: Record<string, unknown>) => boolean)[] = [];
    const builder = {
      select: (columns: string) => ((ask.select = columns), builder),
      eq: (column: string, value: unknown) => (tests.push((row) => row[column] === value), builder),
      is: (column: string, value: unknown) => (
        tests.push((row) => (row[column] ?? null) === value),
        builder
      ),
      in: (column: string, values: unknown[]) => (
        tests.push((row) => values.includes(row[column])),
        builder
      ),
      gt: (column: string, value: string) => {
        ask.gt = [column, value];
        tests.push((row) => String(row[column]) > value);
        return builder;
      },
      // Só a forma que o app usa: "updated_at.gt.<hora>,status.in.(a,b,…)".
      or: (expression: string) => {
        ask.or = expression;
        const found = /^updated_at\.gt\.([^,]+),status\.in\.\(([^)]*)\)$/.exec(expression);
        if (!found) throw new Error(`or não esperado: ${expression}`);
        const [, since, statuses] = found;
        const open = statuses!.split(",");
        tests.push(
          (row) => String(row["updated_at"]) > since! || open.includes(String(row["status"])),
        );
        return builder;
      },
      order: () => builder,
      range: async (from: number, to: number) => {
        asked.push({ ...ask });
        const rows = (tables[table] ?? [])
          .filter((row) => tests.every((test) => test(row)))
          .sort((a, b) => Number(a["number"] ?? 0) - Number(b["number"] ?? 0));
        return { data: rows.slice(from, to + 1), error: null };
      },
    };
    return builder;
  }
  const client = {
    from: query,
    auth: {
      getSession: async () => ({
        data: { session: who.id ? { user: { id: who.id } } : null },
      }),
    },
  };
  return { tables, asked, who, client };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: () => banco.client,
}));

import {
  CHANGED_FULL_EVERY_MS,
  CHANGED_MARGIN_MS,
  forgetChanged,
  readChanged,
} from "@/lib/db-changed";
import { OPEN_ORDER_STATUSES, loadLiveDb } from "@/lib/orders-db";

afterEach(() => vi.restoreAllMocks());

const at = (minute: number) => new Date(Date.UTC(2026, 11, 30, 20, minute)).toISOString();
const minus = (iso: string, ms: number) => new Date(Date.parse(iso) - ms).toISOString();

describe("Etapa 106, parte 5: a lista curta", () => {
  type Row = { number: number; updated_at: string; status: string; text: string };
  const open = (row: { status: string }) => row.status === "pronto";
  function fakeTable(rows: Row[]) {
    const calls: string[] = [];
    let fail = false;
    const index = (list: Row[]) => list.map(({ number, updated_at }) => ({ number, updated_at }));
    const reader = {
      index: async () => (calls.push("index"), { data: index(rows), error: null }),
      since: async (since: string) => {
        calls.push(`since ${since}`);
        if (fail) return { data: null, error: "sem internet" };
        return {
          data: index(rows.filter((row) => row.updated_at > since || open(row))),
          error: null,
        };
      },
      rows: async (wanted: { number: number }[]) => {
        calls.push(`rows ${wanted.map((one) => one.number).join(",")}`);
        const numbers = wanted.map((one) => one.number);
        return { data: rows.filter((row) => numbers.includes(row.number)), error: null };
      },
      all: async () => (calls.push("all"), { data: [...rows], error: null }),
    };
    return { reader, calls, fail: (on: boolean) => void (fail = on) };
  }
  const start = (): Row[] => [
    { number: 1001, updated_at: at(0), status: "entregue", text: "a" },
    { number: 1002, updated_at: at(10), status: "entregue", text: "b" },
    { number: 1003, updated_at: at(20), status: "pronto", text: "c" },
  ];
  const texts = (data: { number: number; text: string }[] | null) =>
    (data ?? []).map((row) => `${row.number}:${row.text}`);

  it("na primeira vez, a lista inteira; depois, só o que mudou desde a última mudança, 2 minutos antes", async () => {
    forgetChanged();
    const table = fakeTable(start());
    const first = await readChanged<Row>("c:a", table.reader, { volatile: open });
    expect(table.calls).toEqual(["index", "rows 1001,1002,1003"]);
    expect(texts(first.data)).toEqual(["1001:a", "1002:b", "1003:c"]);
    const again = await readChanged<Row>("c:a", table.reader, { volatile: open });
    expect(CHANGED_MARGIN_MS).toBe(2 * 60_000);
    // a última mudança vista foi às 20:20: pergunta o que mudou depois das 20:18
    expect(table.calls.slice(2)).toEqual([`since ${minus(at(20), CHANGED_MARGIN_MS)}`]);
    expect(again.data).toEqual(first.data);
  });

  it("o que mudou ou é novo é baixado, em ordem; o resto fica como estava", async () => {
    forgetChanged();
    const rows = start();
    const table = fakeTable(rows);
    await readChanged<Row>("c:b", table.reader, { volatile: open });
    rows[1] = { number: 1002, updated_at: at(30), status: "entregue", text: "mudou" };
    rows.push({ number: 1004, updated_at: at(31), status: "aguardando", text: "novo" });
    const next = await readChanged<Row>("c:b", table.reader, { volatile: open });
    expect(table.calls.slice(2)).toEqual([
      `since ${minus(at(20), CHANGED_MARGIN_MS)}`,
      "rows 1002,1004",
    ]);
    expect(texts(next.data)).toEqual(["1001:a", "1002:mudou", "1003:c", "1004:novo"]);
    // a próxima lista curta começa na nova última mudança (20:31)
    await readChanged<Row>("c:b", table.reader, { volatile: open });
    expect(table.calls.at(-1)).toBe(`since ${minus(at(31), CHANGED_MARGIN_MS)}`);
  });

  it("um pedido aberto que sai da lista curta sai do aparelho; um fechado fica até a lista inteira", async () => {
    forgetChanged();
    const rows = start();
    const table = fakeTable(rows);
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);
    await readChanged<Row>("c:c", table.reader, { volatile: open });
    // outro entregador pegou o 1003 (aberto); o 1001 (entregue) foi apagado
    rows.splice(2, 1);
    rows.splice(0, 1);
    const next = await readChanged<Row>("c:c", table.reader, { volatile: open });
    expect(texts(next.data)).toEqual(["1001:a", "1002:b"]);
    // 5 minutos depois, a lista inteira: o apagado sai
    expect(CHANGED_FULL_EVERY_MS).toBe(5 * 60_000);
    vi.spyOn(Date, "now").mockReturnValue(now + CHANGED_FULL_EVERY_MS - 1);
    await readChanged<Row>("c:c", table.reader, { volatile: open });
    expect(table.calls.at(-1)).toMatch(/^since /);
    vi.spyOn(Date, "now").mockReturnValue(now + CHANGED_FULL_EVERY_MS);
    const full = await readChanged<Row>("c:c", table.reader, { volatile: open });
    expect(table.calls.at(-1)).toBe("index");
    expect(texts(full.data)).toEqual(["1002:b"]);
  });

  it("outra conta no aparelho: lista inteira, sem nada da conta de antes", async () => {
    forgetChanged();
    const rows = start();
    const table = fakeTable(rows);
    await readChanged<Row>("c:d", table.reader, { owner: "conta-a", volatile: open });
    const seenByB = fakeTable([rows[1]!]);
    const other = await readChanged<Row>("c:d", seenByB.reader, {
      owner: "conta-b",
      volatile: open,
    });
    expect(seenByB.calls[0]).toBe("index");
    expect(texts(other.data)).toEqual(["1002:b"]);
  });

  it("sem a lista curta, a lista inteira toda vez, como antes", async () => {
    forgetChanged();
    const table = fakeTable(start());
    const { since: _without, ...reader } = table.reader;
    await readChanged<Row>("c:e", reader);
    await readChanged<Row>("c:e", reader);
    expect(table.calls.filter((call) => call === "index")).toHaveLength(2);
  });

  it("sem internet na lista curta dá erro, e a próxima leitura continua certa", async () => {
    forgetChanged();
    const rows = start();
    const table = fakeTable(rows);
    await readChanged<Row>("c:f", table.reader, { volatile: open });
    table.fail(true);
    expect(await readChanged<Row>("c:f", table.reader, { volatile: open })).toEqual({
      data: null,
      error: "sem internet",
    });
    table.fail(false);
    rows[0] = { number: 1001, updated_at: at(40), status: "entregue", text: "mudou" };
    const next = await readChanged<Row>("c:f", table.reader, { volatile: open });
    expect(texts(next.data)).toEqual(["1001:mudou", "1002:b", "1003:c"]);
  });

  it("relógio do aparelho voltou, ou versões que não são horas: a lista inteira", async () => {
    forgetChanged();
    const table = fakeTable(start());
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);
    await readChanged<Row>("c:g", table.reader, { volatile: open });
    vi.spyOn(Date, "now").mockReturnValue(now - 1000);
    await readChanged<Row>("c:g", table.reader, { volatile: open });
    expect(table.calls.at(-1)).toBe("index");
    const words = fakeTable(start().map((row) => ({ ...row, updated_at: "t1" })));
    await readChanged<Row>("c:h", words.reader);
    await readChanged<Row>("c:h", words.reader);
    expect(words.calls.filter((call) => call === "index")).toHaveLength(2);
  });
});

describe("Etapa 106, parte 5: no app", () => {
  function fill() {
    forgetChanged();
    for (const key of Object.keys(banco.tables)) delete banco.tables[key];
    banco.asked.length = 0;
    banco.tables["orders"] = [
      { number: 1001, customer_id: "c", status: "entregue", data: {}, updated_at: at(0) },
      { number: 1002, customer_id: "c", status: "pronto", data: {}, updated_at: at(10) },
    ];
    banco.tables["order_contacts"] = [
      { number: 1001, customer: null, address: "Rua A, 1", place: null, updated_at: at(0) },
    ];
  }
  const short = (table: string) =>
    banco.asked.filter((one) => one.table === table && one.select === "number, updated_at");

  it("os pedidos abertos são os que ainda não terminaram", () => {
    expect([...OPEN_ORDER_STATUSES]).toEqual([
      "aguardando",
      "aceito",
      "preparando",
      "pronto",
      "saiu",
      "chegou",
    ]);
  });

  it("a loja: na segunda leitura, os pedidos que mudaram e os abertos; os contatos que mudaram", async () => {
    fill();
    banco.who.id = "loja-1";
    await loadLiveDb(["loja"]);
    banco.asked.length = 0;
    const live = await loadLiveDb(["loja"]);
    expect(live!.orders.map((order) => order.number)).toEqual(["1002", "1001"]);
    const since = minus(at(10), 2 * 60_000);
    expect(short("orders")).toEqual([
      {
        table: "orders",
        select: "number, updated_at",
        or: `updated_at.gt.${since},status.in.(aguardando,aceito,preparando,pronto,saiu,chegou)`,
      },
    ]);
    expect(short("order_contacts")).toEqual([
      {
        table: "order_contacts",
        select: "number, updated_at",
        gt: ["updated_at", minus(at(0), 2 * 60_000)],
      },
    ]);
  });

  it("o entregador: o pedido aberto que outro pegou some; os contatos, sempre a lista inteira", async () => {
    fill();
    banco.who.id = "entregador-1";
    await loadLiveDb(["entregador"]);
    // outro entregador pegou o 1002: ele não vê mais o pedido, que não muda para ele
    banco.tables["orders"] = banco.tables["orders"]!.filter((row) => row["number"] !== 1002);
    banco.asked.length = 0;
    const live = await loadLiveDb(["entregador"]);
    expect(live!.orders.map((order) => order.number)).toEqual(["1001"]);
    expect(short("orders")[0]?.or).toMatch(/^updated_at\.gt\./);
    expect(short("order_contacts")).toEqual([
      { table: "order_contacts", select: "number, updated_at" },
    ]);
  });

  it("um pedido que fica aberto para o entregador sem mudar (a loja o chamou) aparece", async () => {
    fill();
    banco.who.id = "entregador-1";
    banco.tables["orders"] = [banco.tables["orders"]![0]!];
    await loadLiveDb(["entregador"]);
    // a loja vinculou o entregador: o 1002, pronto há tempo, passa a ser visto por ele
    banco.tables["orders"]!.push({
      number: 1002,
      customer_id: "c",
      status: "pronto",
      data: {},
      updated_at: at(-30),
    });
    const live = await loadLiveDb(["entregador"]);
    expect(live!.orders.map((order) => order.number)).toEqual(["1002", "1001"]);
  });

  it("outra conta entra na mesma parte do aparelho: lista inteira", async () => {
    fill();
    banco.who.id = "loja-1";
    await loadLiveDb(["loja"]);
    banco.who.id = "loja-2";
    banco.asked.length = 0;
    await loadLiveDb(["loja"]);
    expect(short("orders")).toEqual([{ table: "orders", select: "number, updated_at" }]);
    expect(short("order_contacts")).toEqual([
      { table: "order_contacts", select: "number, updated_at" },
    ]);
  });
});

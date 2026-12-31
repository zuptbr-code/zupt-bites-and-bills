// Etapa 56 (S2): o servidor confere. The order is made with the same rules in the app and in
// the server; the moves of the banco are the moves of the app; the code stays in the banco;
// the clock is the server's.
import { readFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { cartTotals, emptyCart, noSplit, type Cart } from "@/lib/cart";
import { sampleCatalog } from "@/lib/catalog";
import { clockMs, clockNow, serverOffset, setClockOffset } from "@/lib/clock";
import { placeCheck, placeProblems, placeProblemText, type PlaceInput } from "@/lib/order-check";
import { allMoves, moveOrder, type Order } from "@/lib/orders";
import { sampleAddresses } from "@/lib/sample-data";

const address = sampleAddresses[0]!;
const customer = { name: "Marina", phone: "(11) 98888-0000" };
const input = (cart: Cart, method: "pix" | "cartao" | "dinheiro" = "pix"): PlaceInput => ({
  cart,
  notes: {},
  address,
  payment: { method, cashCents: null },
  split: noSplit,
});
const lunch = new Date(2026, 11, 22, 12, 0);

describe("fazer o pedido com as mesmas regras no app e no servidor", () => {
  it("o preço é o do cardápio, nunca o do celular", () => {
    const cart: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 2 } };
    const result = placeCheck(input(cart), sampleCatalog, customer, lunch);
    expect("order" in result).toBe(true);
    if (!("order" in result)) return;
    const totals = cartTotals(cart, address.district);
    expect(result.order.itemsCents).toBe(totals.itemsCents);
    expect(result.order.totalCents).toBe(totals.totalCents);
    expect(result.order.customer).toEqual(customer);
    expect(result.order.place?.district).toBe(address.district);
    expect(result.order.deliveryCode).toBe("");
  });

  it("diz por que o pedido não pode ser feito", () => {
    const cart: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } };
    expect(placeCheck(input(emptyCart), sampleCatalog, customer, lunch)).toEqual({
      problem: "sacola-vazia",
    });
    // A Cantina abre das 11:00 às 23:00.
    expect(
      placeCheck(input(cart), sampleCatalog, customer, new Date(2026, 11, 22, 23, 30)),
    ).toEqual({ problem: "loja-fechada" });
    const noCash = {
      ...sampleCatalog,
      stores: sampleCatalog.stores.map((store) =>
        store.slug === "cantina-da-nona"
          ? { ...store, payments: { cartao: true, dinheiro: false } }
          : store,
      ),
    };
    expect(placeCheck(input(cart, "dinheiro"), noCash, customer, lunch)).toEqual({
      problem: "forma-de-pagamento",
    });
  });

  it("cada motivo tem um texto para a sacola", () => {
    for (const problem of placeProblems) expect(placeProblemText[problem]).toBeTruthy();
  });
});

describe("quem pode mudar cada etapa", () => {
  it("o banco tem as mesmas mudanças de etapa do app", () => {
    // Polimento 68: the list now lives in the migration of the pickup (one move more).
    const sql = readFileSync("supabase/migrations/20261227040000_retirada_o_pedido.sql", "utf8");
    const block = sql.slice(sql.indexOf("-- moves:início"), sql.indexOf("-- moves:fim"));
    const inBanco = [...block.matchAll(/\('(\w+)', '(\w+)', '(\w+)'\)/g)].map((m) =>
      [m[1], m[2], m[3]].join(" "),
    );
    const inApp = allMoves().map((move) => move.join(" "));
    expect(inBanco.sort()).toEqual(inApp.sort());
  });
});

describe("o código de entrega fica no banco", () => {
  const order = {
    number: "1043",
    status: "chegou",
    times: {},
    deliveryCode: "",
    courier: { name: "Rafael", phone: "(11) 97777-0000" },
  } as unknown as Order;

  it("sem o código no aparelho, a loja e o entregador mandam o que o cliente disse", () => {
    const now = new Date(2026, 11, 22, 12, 0);
    expect(moveOrder(order, "entregue", "entregador", now, { code: "4821" })?.status).toBe(
      "entregue",
    );
    expect(moveOrder(order, "entregue", "entregador", now, { code: "48" })).toBeNull();
    expect(moveOrder(order, "entregue", "loja", now, { code: "" })).toBeNull();
  });

  it("com o código no aparelho, continua conferindo", () => {
    const now = new Date(2026, 11, 22, 12, 0);
    const known = { ...order, deliveryCode: "4821" };
    expect(moveOrder(known, "entregue", "entregador", now, { code: "1111" })).toBeNull();
  });
});

describe("a hora do servidor", () => {
  afterAll(() => setClockOffset(0));

  it("conta a diferença entre o relógio do servidor e o do celular", () => {
    // The phone is 10 minutes ahead; the answer took 200 ms.
    const sentAt = Date.parse("2026-12-22T15:10:00.000Z");
    expect(serverOffset("2026-12-22T15:00:00.100Z", sentAt, sentAt + 200)).toBe(-600_000);
    expect(serverOffset("não é hora", sentAt, sentAt)).toBe(0);
  });

  it("os prazos usam a hora do servidor", () => {
    setClockOffset(-600_000);
    expect(Math.abs(clockMs() - (Date.now() - 600_000))).toBeLessThan(50);
    expect(Math.abs(clockNow().getTime() - (Date.now() - 600_000))).toBeLessThan(50);
  });
});

describe("o servidor lê o dia e a hora de Brasília", () => {
  const RealDate = Date;
  const proto = Date.prototype as unknown as Record<string, unknown>;
  const saved = Object.getOwnPropertyNames(Date.prototype).map((name) => [name, proto[name]]);
  afterAll(() => {
    globalThis.Date = RealDate;
    for (const [name, value] of saved) proto[name as string] = value;
  });

  it("o mesmo momento, com o dia e a hora de Brasília", async () => {
    const { applyBrasiliaTime } = await import("../../supabase/functions/pedido/hora-de-brasilia");
    applyBrasiliaTime();
    const moment = new Date(RealDate.UTC(2026, 11, 22, 2, 30));
    expect(moment.getHours()).toBe(23);
    expect(moment.getDate()).toBe(21);
    expect(moment.getTimezoneOffset()).toBe(180);
    expect(new Date(2026, 11, 21, 23, 30).toISOString()).toBe("2026-12-22T02:30:00.000Z");
    const later = new Date(2026, 11, 21, 23, 30);
    later.setDate(later.getDate() + 1);
    expect(later.toISOString()).toBe("2026-12-23T02:30:00.000Z");
    later.setHours(8, 0, 0, 0);
    expect(later.toISOString()).toBe("2026-12-22T11:00:00.000Z");
  });
});

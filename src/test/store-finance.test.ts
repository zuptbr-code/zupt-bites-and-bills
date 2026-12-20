import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import {
  canPayClosing,
  closings,
  informClosing,
  informedClosings,
  ordersInPeriod,
  salesByCourier,
  storeNumbers,
  storePeriods,
} from "@/lib/finance";
import type { Order } from "@/lib/orders";
import { sampleCommissionsFor, sampleOrdersFor, sampleOwnerSettings } from "@/lib/sample-data";

const now = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(now);
const records = sampleCommissionsFor(orders, now);
const list = closings(orders, sampleCatalog, records, sampleOwnerSettings, now);
const base = orders.find((order) => order.number === "1042")!;
const make = (over: Partial<Order>): Order => ({ ...base, ...over });
const rafael = { name: "Rafael", phone: "(35) 99812-3401" };
const julia = { name: "Júlia", phone: "(35) 99734-2210" };

describe("Financeiro da loja (tela 32)", () => {
  it("tem os períodos Hoje, 7 dias, 30 dias, Este mês e Mês passado", () => {
    expect(storePeriods.map((one) => one.name)).toEqual([
      "Hoje",
      "7 dias",
      "30 dias",
      "Este mês",
      "Mês passado",
    ]);
  });

  it("soma os números só dos pedidos entregues", () => {
    const mine = [
      make({ number: "1", status: "entregue", itemsCents: 10000, deliveryCents: 500 }),
      make({ number: "2", status: "entregue", itemsCents: 5001, deliveryCents: 0 }),
      make({ number: "3", status: "cancelado", itemsCents: 9999, deliveryCents: 700 }),
      make({ number: "4", status: "aceito", itemsCents: 9999, deliveryCents: 700 }),
    ];
    expect(storeNumbers(mine)).toEqual({
      delivered: 2,
      itemsCents: 15001,
      zuptCents: 800 + 400,
      storeCents: 15001 - 1200,
      deliveryCents: 500,
      ticketCents: 7501,
    });
  });

  it("sem pedido entregue, o ticket médio é vazio", () => {
    expect(storeNumbers([make({ status: "recusado" })])).toMatchObject({
      delivered: 0,
      itemsCents: 0,
      storeCents: 0,
      ticketCents: null,
    });
  });

  it("separa entregas e taxas por entregador, quem mais entregou primeiro", () => {
    const mine = [
      make({ number: "1", status: "entregue", courier: julia, deliveryCents: 490 }),
      make({ number: "2", status: "entregue", courier: rafael, deliveryCents: 490 }),
      make({ number: "3", status: "entregue", courier: rafael, deliveryCents: 0 }),
      make({ number: "4", status: "saiu", courier: julia, deliveryCents: 490 }),
    ];
    expect(salesByCourier(mine)).toEqual([
      { name: "Rafael", deliveries: 2, feesCents: 490 },
      { name: "Júlia", deliveries: 1, feesCents: 490 },
    ]);
    expect(salesByCourier([])).toEqual([]);
    // Etapa 29: com o valor do entregador (o pedido grátis vale R$ 5,00 para ele).
    expect(
      salesByCourier(mine, (order) => (order.deliveryCents > 0 ? order.deliveryCents : 500)),
    ).toEqual([
      { name: "Rafael", deliveries: 2, feesCents: 990 },
      { name: "Júlia", deliveries: 1, feesCents: 490 },
    ]);
  });

  it("os números de uma loja vêm só dos pedidos dela no período", () => {
    const mine = ordersInPeriod(orders, "este-mes", now).filter(
      (order) => order.storeSlug === "brasa-do-bairro",
    );
    const numbers = storeNumbers(mine);
    const delivered = mine.filter((order) => order.status === "entregue");
    expect(numbers.delivered).toBe(delivered.length);
    expect(numbers.itemsCents).toBe(delivered.reduce((sum, order) => sum + order.itemsCents, 0));
  });
});

describe("Avisar que paguei (seção 14.8)", () => {
  const toPay = list.find((one) => canPayClosing(one) && !one.informed)!;

  it("Pagar com Pix e Avisar que paguei só em A pagar ou Vencida", () => {
    expect(canPayClosing({ status: "a-pagar" })).toBe(true);
    expect(canPayClosing({ status: "vencida" })).toBe(true);
    expect(canPayClosing({ status: "em-aberto" })).toBe(false);
    expect(canPayClosing({ status: "paga" })).toBe(false);
  });

  it("marca o dia de hoje e acende a bolinha do dono", () => {
    const next = informClosing(records, toPay, now)!;
    expect(next[toPay.key]).toEqual({ informed: "2026-12-19" });
    const after = closings(orders, sampleCatalog, next, sampleOwnerSettings, now);
    expect(informedClosings(after).map((one) => one.key)).toContain(toPay.key);
  });

  it("vale uma vez só", () => {
    const next = informClosing(records, toPay, now)!;
    const after = closings(orders, sampleCatalog, next, sampleOwnerSettings, now);
    expect(
      informClosing(
        next,
        after.find((one) => one.key === toPay.key)!,
        now,
      ),
    ).toBeNull();
  });

  it("não vale em Em aberto nem em Paga", () => {
    const open = list.find((one) => one.status === "em-aberto")!;
    const paid = list.find((one) => one.status === "paga")!;
    expect(informClosing(records, open, now)).toBeNull();
    expect(informClosing(records, paid, now)).toBeNull();
  });
});

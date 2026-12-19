import { describe, expect, it } from "vitest";

import { orderShares, problemDay } from "@/lib/admin";
import { sampleCatalog } from "@/lib/catalog";
import {
  dailySales,
  fullDate,
  orderCommission,
  orderDateTime,
  ordersInPeriod,
  periodRange,
  periods,
  salesTotals,
  searchOrders,
  searchStores,
  topStores,
} from "@/lib/finance";
import type { Order } from "@/lib/orders";
import { salesOf } from "@/lib/sales";
import { sampleOrdersFor } from "@/lib/sample-data";

const now = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(now);
const base = orders.find((order) => order.number === "1042")!;
const make = (over: Partial<Order>): Order => ({ ...base, ...over });

describe("períodos (seção 14.8)", () => {
  it("cada período tem o seu primeiro e último dia", () => {
    expect(periods.map((one) => one.name)).toEqual([
      "Hoje",
      "7 dias",
      "30 dias",
      "Este mês",
      "Mês passado",
      "Tudo",
    ]);
    expect(periodRange("hoje", now)).toEqual({ from: "2026-12-19", to: "2026-12-19" });
    expect(periodRange("7-dias", now)).toEqual({ from: "2026-12-13", to: "2026-12-19" });
    expect(periodRange("30-dias", now)).toEqual({ from: "2026-11-20", to: "2026-12-19" });
    expect(periodRange("este-mes", now)).toEqual({ from: "2026-12-01", to: "2026-12-19" });
    expect(periodRange("mes-passado", now)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(periodRange("tudo", now)).toBeNull();
  });

  it("vira o ano e respeita fevereiro", () => {
    const january = new Date(2027, 0, 3);
    expect(periodRange("mes-passado", january)).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(periodRange("7-dias", january)).toEqual({ from: "2026-12-28", to: "2027-01-03" });
    expect(periodRange("mes-passado", new Date(2028, 2, 10))).toEqual({
      from: "2028-02-01",
      to: "2028-02-29",
    });
  });

  it("conta o dia em que o pedido foi feito", () => {
    const list = [
      make({ number: "1", day: "2026-12-19" }),
      make({ number: "2", day: "2026-12-13" }),
      make({ number: "3", day: "2026-12-12" }),
      make({ number: "4", day: "2026-11-30" }),
      make({ number: "5", day: "2026-10-31" }),
    ];
    const numbers = (id: Parameters<typeof ordersInPeriod>[1]) =>
      ordersInPeriod(list, id, now).map((order) => order.number);
    expect(numbers("hoje")).toEqual(["1"]);
    expect(numbers("7-dias")).toEqual(["1", "2"]);
    expect(numbers("30-dias")).toEqual(["1", "2", "3", "4"]);
    expect(numbers("este-mes")).toEqual(["1", "2", "3"]);
    expect(numbers("mes-passado")).toEqual(["4"]);
    expect(numbers("tudo")).toEqual(["1", "2", "3", "4", "5"]);
  });
});

describe("números (seção 14.8, Financeiro)", () => {
  it("só os entregues contam; a comissão é os 8% de cada pedido, somados", () => {
    const list = [
      make({ status: "entregue", itemsCents: 1006 }), // 80,48 → 80
      make({ status: "entregue", itemsCents: 1006 }),
      make({ status: "recusado", itemsCents: 5000 }),
      make({ status: "preparando", itemsCents: 3000 }),
    ];
    expect(orderCommission({ itemsCents: 1006 })).toBe(80);
    expect(salesTotals(list)).toEqual({
      delivered: 2,
      itemsCents: 2012,
      zuptCents: 160,
      ticketCents: 1006,
    });
  });

  it("a comissão do pedido é a mesma da divisão do pedido", () => {
    for (const order of orders) {
      expect(orderCommission(order)).toBe(orderShares(order).zuptCents);
    }
  });

  it("sem pedido entregue, não há ticket médio", () => {
    expect(salesTotals([])).toEqual({
      delivered: 0,
      itemsCents: 0,
      zuptCents: 0,
      ticketCents: null,
    });
    expect(salesTotals([make({ status: "cancelado" })]).ticketCents).toBeNull();
  });

  it("vendas dos últimos 30 dias, dia a dia, do mais antigo para hoje", () => {
    const days = dailySales(orders, now);
    expect(days).toHaveLength(30);
    expect(days[0]?.day).toBe("2026-11-20");
    expect(days[29]?.day).toBe("2026-12-19");
    const sum = days.reduce((total, one) => total + one.itemsCents, 0);
    expect(sum).toBe(salesTotals(ordersInPeriod(orders, "30-dias", now)).itemsCents);
    const today = orders.filter(
      (order) => order.day === "2026-12-19" && order.status === "entregue",
    );
    expect(days[29]?.itemsCents).toBe(today.reduce((total, order) => total + order.itemsCents, 0));
  });

  it("as lojas que mais venderam no mês, até 5, só com pedido entregue", () => {
    const top = topStores(orders, sampleCatalog, now);
    expect(top.length).toBeGreaterThan(0);
    expect(top.length).toBeLessThanOrEqual(5);
    for (let index = 1; index < top.length; index += 1) {
      expect(top[index - 1]!.itemsCents).toBeGreaterThanOrEqual(top[index]!.itemsCents);
    }
    const month = ordersInPeriod(orders, "este-mes", now);
    for (const one of top) {
      expect(one.delivered).toBeGreaterThan(0);
      expect(one.itemsCents).toBe(
        salesTotals(month.filter((order) => order.storeSlug === one.store.slug)).itemsCents,
      );
    }
    expect(topStores([], sampleCatalog, now)).toEqual([]);
  });
});

describe("datas, busca e filtros das tabelas", () => {
  it("as tabelas mostram a data com o ano", () => {
    expect(fullDate("2026-12-19")).toBe("19/12/2026");
    expect(orderDateTime(make({ day: "2026-12-19", times: { aguardando: "19:10" } }))).toBe(
      "19/12/2026 19:10",
    );
    expect(orderDateTime(make({ day: "2026-12-08", times: {} }))).toBe("08/12/2026");
  });

  it("busca a loja pelo nome, sem ligar para acentos e maiúsculas", () => {
    expect(searchStores(sampleCatalog.stores, "  CANTINA ").map((store) => store.slug)).toEqual([
      "cantina-da-nona",
    ]);
    expect(searchStores(sampleCatalog.stores, "")).toHaveLength(sampleCatalog.stores.length);
    expect(searchStores(sampleCatalog.stores, "pizzaria xyz")).toEqual([]);
  });

  it("busca o pedido pelo número, pela loja ou pelo cliente", () => {
    expect(searchOrders(orders, "1042", sampleCatalog).map((order) => order.number)).toEqual([
      "1042",
    ]);
    const byStore = searchOrders(orders, "brasa", sampleCatalog);
    expect(byStore.length).toBeGreaterThan(0);
    expect(byStore.every((order) => order.storeSlug === "brasa-do-bairro")).toBe(true);
    const byCustomer = searchOrders(orders, "joao", sampleCatalog);
    expect(byCustomer.length).toBeGreaterThan(0);
    expect(byCustomer.every((order) => order.customer?.name === "João Pereira")).toBe(true);
    expect(searchOrders(orders, " ", sampleCatalog)).toHaveLength(orders.length);
  });
});

describe("dia do problema (tela 45)", () => {
  it("vem do dia que o relato mostra; sem ele, do dia do pedido", () => {
    const problem = { reason: "Pedido atrasou", text: "", photo: null, answer: null };
    expect(
      problemDay(make({ day: "2026-12-10", problem: { ...problem, date: "12 de dezembro" } }), now),
    ).toBe("2026-12-12");
    expect(problemDay(make({ day: "2026-12-10", problem }), now)).toBe("2026-12-10");
  });
});

describe("os dois painéis somam a comissão do mesmo jeito", () => {
  it("Vendas da loja e o Painel da Zupt mostram o mesmo valor", () => {
    for (const store of sampleCatalog.stores) {
      const mine = orders.filter((order) => order.storeSlug === store.slug);
      expect(salesOf(orders, store.slug).zuptCents).toBe(salesTotals(mine).zuptCents);
      expect(salesOf(orders, store.slug).itemsCents).toBe(salesTotals(mine).itemsCents);
    }
  });
});

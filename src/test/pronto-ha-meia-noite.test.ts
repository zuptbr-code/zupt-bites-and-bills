// Pedido do dono (29/12/2026, "Sim, pode arrumar o erro do Pronto há"): no app do entregador, um
// pedido feito antes da meia-noite que fica pronto depois da meia-noite mostrava "Pronto há"
// perto de 1.440 minutos (um dia inteiro). O pedido guarda o dia em que foi feito e só a hora de
// cada passo; uma hora de pronto antes da hora do pedido passou da meia-noite: foi no dia
// seguinte, quando esse dia já chegou. A mesma conta dá a ordem de "Para pegar" (o pronto há mais
// tempo primeiro) e o pedido da faixa do topo (o mais novo). Os pedidos de exemplo do banco de
// teste, feitos à noite ("18:50") e prontos de manhã, continuam no mesmo dia, como antes.
import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import {
  calledOrder,
  courierAccountOf,
  readyAt,
  readyLong,
  readyMinutes,
  signInCourier,
  toPickUp,
  type Couriers,
} from "@/lib/courier";
import type { Order } from "@/lib/orders";
import { COURIER_ACCOUNT_EMAIL, sampleCourierState } from "@/lib/sample-data";

const signedIn: Couriers = signInCourier(sampleCourierState, COURIER_ACCOUNT_EMAIL);
const rafael = () => courierAccountOf(signedIn, signedIn.session)!;

const order = (number: string, extra: Partial<Order> = {}): Order => ({
  number,
  storeSlug: "brasa-do-bairro",
  date: "Hoje",
  day: "2026-12-20",
  status: "pronto",
  times: { aguardando: "19:30", pronto: "19:50" },
  arrival: "20:10",
  lines: [],
  itemCount: 1,
  itemsCents: 3680,
  deliveryCents: 490,
  totalCents: 4170,
  address: "Rua das Flores, 120",
  payment: { method: "dinheiro", cashCents: 5000 },
  deliveryCode: "1234",
  courier: null,
  refusalReason: null,
  rating: null,
  problem: null,
  called: "todos",
  ...extra,
});

/** Feito às 23:50 do dia 20 e pronto às 00:10 do dia 21. */
const virada = (number = "1090") =>
  order(number, { times: { aguardando: "23:50", aceito: "23:51", pronto: "00:10" } });
/** Às 00:30 do dia 21. */
const madrugada = new Date(2026, 11, 21, 0, 30);

describe("a hora em que o pedido ficou pronto", () => {
  it("no mesmo dia, como antes", () => {
    expect(readyAt(order("1"), madrugada)).toEqual(new Date(2026, 11, 20, 19, 50));
    const mesmoMinuto = order("1", { times: { aguardando: "19:30", pronto: "19:30" } });
    expect(readyAt(mesmoMinuto, madrugada)).toEqual(new Date(2026, 11, 20, 19, 30));
  });
  it("depois da meia-noite, no dia seguinte", () => {
    expect(readyAt(virada(), madrugada)).toEqual(new Date(2026, 11, 21, 0, 10));
  });
  it("na virada do mês e do ano também", () => {
    const novo = order("2", {
      day: "2026-12-31",
      times: { aguardando: "23:55", pronto: "00:05" },
    });
    expect(readyAt(novo, new Date(2027, 0, 1, 0, 30))).toEqual(new Date(2027, 0, 1, 0, 5));
  });
  it("sem a hora do pedido (pedidos antigos), no dia do pedido, como antes", () => {
    expect(readyAt(order("3", { times: { pronto: "00:10" } }), madrugada)).toEqual(
      new Date(2026, 11, 20, 0, 10),
    );
  });
  it("pedido de exemplo do banco de teste (feito às 18:50, pronto às 10:45): no mesmo dia", () => {
    const exemplo = order("1040", { times: { aguardando: "18:50", pronto: "10:45" } });
    const manha = new Date(2026, 11, 20, 11, 0);
    expect(readyAt(exemplo, manha)).toEqual(new Date(2026, 11, 20, 10, 45));
    expect(readyMinutes(exemplo, manha)).toBe(15);
    expect(readyLong(readyMinutes(exemplo, manha))).toBe(true);
  });
  it("com o relógio do celular um pouco atrasado, conta 1 min (e não um dia)", () => {
    expect(readyMinutes(virada(), new Date(2026, 11, 21, 0, 8))).toBe(1);
  });
  it("sem dia ou hora que sirvam, nenhuma", () => {
    expect(readyAt(order("4", { times: { aguardando: "19:30" } }), madrugada)).toBeNull();
    expect(readyAt(order("5", { day: "" }), madrugada)).toBeNull();
    const ruim = order("6", { times: { aguardando: "19:30", pronto: "7h" } });
    expect(readyAt(ruim, madrugada)).toBeNull();
    expect(readyMinutes(order("6", { day: "" }), new Date(2026, 11, 20, 20, 0))).toBe(1);
  });
});

describe("Pronto há N min", () => {
  it("o achado: feito às 23:50, pronto às 00:10, às 00:15 é 5 min (e não 1.445)", () => {
    expect(readyMinutes(virada(), new Date(2026, 11, 21, 0, 15))).toBe(5);
    expect(readyLong(readyMinutes(virada(), new Date(2026, 11, 21, 0, 19)))).toBe(false);
    expect(readyLong(readyMinutes(virada(), new Date(2026, 11, 21, 0, 20)))).toBe(true);
  });
  it("o pedido de sempre continua igual", () => {
    expect(readyMinutes(order("1"), new Date(2026, 11, 20, 20, 0))).toBe(10);
    expect(readyMinutes(order("1"), new Date(2026, 11, 20, 19, 50))).toBe(1);
  });
  it("um pedido esquecido em Pronto continua contando o tempo todo", () => {
    expect(readyMinutes(order("1"), new Date(2026, 11, 21, 20, 0))).toBe(1450);
    expect(readyMinutes(virada(), new Date(2026, 11, 22, 0, 10))).toBe(1440);
  });
});

describe("Para pegar e a faixa do topo", () => {
  const antes = order("1088", { times: { aguardando: "23:30", pronto: "23:40" } });
  const depois = order("1091", {
    day: "2026-12-21",
    times: { aguardando: "00:05", pronto: "00:20" },
  });
  it("o pronto há mais tempo primeiro, também na virada da meia-noite", () => {
    const list = toPickUp(signedIn, sampleCatalog, [depois, virada(), antes], rafael(), madrugada);
    expect(list.map((one) => one.number)).toEqual(["1088", "1090", "1091"]);
  });
  it("a faixa chama o pedido que ficou pronto por último", () => {
    const list = toPickUp(signedIn, sampleCatalog, [virada(), antes], rafael(), madrugada);
    expect(calledOrder(list, [])?.number).toBe("1090");
    expect(calledOrder(list, ["1090"])?.number).toBe("1088");
  });
  it("pedidos de exemplo do banco de teste ficam na ordem de sempre", () => {
    const exemplo = order("1040", { times: { aguardando: "18:50", pronto: "10:45" } });
    const outro = order("1041", { times: { aguardando: "10:30", pronto: "10:50" } });
    const manha = new Date(2026, 11, 20, 11, 0);
    const list = toPickUp(signedIn, sampleCatalog, [outro, exemplo], rafael(), manha);
    expect(list.map((one) => one.number)).toEqual(["1040", "1041"]);
    expect(calledOrder(list, [])?.number).toBe("1041");
  });
});

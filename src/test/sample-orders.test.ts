import { describe, expect, it } from "vitest";

import { myOrders } from "@/lib/account";
import { addDays, dateLabel, dayFromLabel, dayKey, shortDate } from "@/lib/dates";
import { dayIndex } from "@/lib/hours";
import { nextOrderNumber, withFullDay, type Order } from "@/lib/orders";
import { sampleNoticesFor, sampleOrdersFor, stores } from "@/lib/sample-data";

const today = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(today);
const others = orders.filter((order) => order.otherCustomer);
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const offsetOf = (order: Order) =>
  Math.round(
    (new Date(`${order.day}T12:00`).getTime() - new Date(2026, 11, 19, 12).getTime()) / 864e5,
  );

describe("data completa do pedido (seção 14.8)", () => {
  it("guarda dia, mês e ano", () => {
    expect(dayKey(new Date(2027, 0, 5))).toBe("2027-01-05");
    expect(dateLabel(new Date(2026, 11, 19))).toBe("19 de dezembro");
    expect(shortDate(new Date(2026, 11, 12))).toBe("12 dez");
    expect(dayKey(addDays(new Date(2026, 11, 19), -19))).toBe("2026-11-30");
  });

  it("pedidos guardados antes: o ano do relógio, ou o anterior se o mês ainda não chegou", () => {
    expect(dayFromLabel("12 de dezembro", today)).toBe("2026-12-12");
    expect(dayFromLabel("20 de dezembro", new Date(2027, 0, 3))).toBe("2026-12-20");
    expect(dayFromLabel("2 de janeiro", new Date(2027, 0, 3))).toBe("2027-01-02");
    expect(dayFromLabel("5 de março", new Date(2027, 1, 10))).toBe("2026-03-05");
    expect(dayFromLabel("Hoje", today)).toBe("2026-12-19");
    expect(dayFromLabel("qualquer coisa", today)).toBe("2026-12-19");
  });

  it("o pedido guardado ganha o dia uma vez; o que já tem dia não muda", () => {
    const old = { ...orders[0]!, day: undefined } as unknown as Order;
    expect(withFullDay(old, today).day).toBe("2026-12-19");
    expect(withFullDay({ ...old, date: "8 de dezembro" }, today).day).toBe("2026-12-08");
    expect(withFullDay(orders[0]!, new Date(2027, 5, 1))).toBe(orders[0]);
  });
});

describe("pedidos de exemplo da operação (seção 14.8)", () => {
  it("são sempre os mesmos", () => {
    expect(sampleOrdersFor(new Date(2026, 11, 19, 9, 0))).toEqual(orders);
  });

  it("os da Marina contam a partir de hoje: 1042 hoje; 1031, 1024 e 1017 há 7, 11 e 17 dias", () => {
    const hers = myOrders(orders);
    expect(hers.map((o) => [o.number, o.day, o.date])).toEqual([
      ["1042", "2026-12-19", "Hoje"],
      ["1031", "2026-12-12", "12 de dezembro"],
      ["1024", "2026-12-08", "8 de dezembro"],
      ["1017", "2026-12-02", "2 de dezembro"],
    ]);
    const later = myOrders(sampleOrdersFor(new Date(2027, 2, 10)));
    expect(later.map((o) => o.day)).toEqual([
      "2027-03-10",
      "2027-03-03",
      "2027-02-27",
      "2027-02-21",
    ]);
  });

  it("numerados pela ordem do dia e da hora, terminando no 1042; o próximo é o 1043", () => {
    const numbers = orders.map((o) => Number(o.number)).sort((a, b) => a - b);
    expect(numbers.at(-1)).toBe(1042);
    numbers.forEach((n, i) => i > 0 && expect(n).toBe((numbers[i - 1] ?? 0) + 1));
    const byNumber = [...orders].sort((a, b) => Number(a.number) - Number(b.number));
    const key = (o: Order) => `${o.day} ${o.times.aguardando ?? "12:00"}`;
    byNumber.forEach((o, i) => i > 0 && expect(key(o) >= key(byNumber[i - 1]!)).toBe(true));
    // Nos dias da Marina antes de hoje, só o pedido dela.
    for (const number of ["1031", "1024", "1017"]) {
      const day = orders.find((o) => o.number === number)!.day;
      expect(others.filter((o) => o.day === day)).toEqual([]);
    }
    expect(nextOrderNumber(orders)).toBe("1043");
  });

  it("dos últimos 90 dias, de 1 a 2 por dia, e pouco mais de 1 por dia nos últimos 17", () => {
    const offsets = others.map(offsetOf);
    expect(Math.min(...offsets)).toBe(-90);
    for (let d = -90; d <= -18; d++) {
      const count = offsets.filter((o) => o === d).length;
      expect(count >= 1 && count <= 2).toBe(true);
    }
    for (let d = -17; d < 0; d++)
      expect(offsets.filter((o) => o === d).length).toBeLessThanOrEqual(2);
    expect(orders.filter((o) => offsetOf(o) >= -17)).toHaveLength(26);
  });

  it("só nos dias e horários em que cada loja abre", () => {
    for (const order of others) {
      const store = stores.find((s) => s.slug === order.storeSlug)!;
      const hours = store.hours![dayIndex(new Date(`${order.day}T12:00`))]!;
      const at = minutes(order.times.aguardando!);
      expect(hours.open).toBe(true);
      expect(at >= minutes(hours.from) && at <= minutes(hours.to)).toBe(true);
    }
  });

  it("12 clientes de exemplo; entregues, recusados (com motivo), cancelados e conta rachada", () => {
    const names = [...new Set(others.map((o) => o.customer?.name))].sort();
    expect(names).toEqual(
      [
        "João Pereira",
        "Beatriz Lima",
        "Rafaela Costa",
        "Pedro Alves",
        "Camila Rocha",
        "Lucas Martins",
        "Juliana Ferreira",
        "Gabriel Santos",
        "Larissa Oliveira",
        "Thiago Ribeiro",
        "Fernanda Gomes",
        "Rodrigo Carvalho",
      ].sort(),
    );
    const count = (status: Order["status"]) => others.filter((o) => o.status === status).length;
    expect(count("entregue")).toBeGreaterThan(others.length / 2);
    expect(count("recusado")).toBeGreaterThan(0);
    expect(count("cancelado")).toBeGreaterThan(0);
    expect(others.filter((o) => o.status === "recusado").every((o) => o.refusalReason)).toBe(true);
    expect(new Set(others.map((o) => o.payment.method))).toEqual(
      new Set(["pix", "cartao", "dinheiro"]),
    );
    const split = others.filter((o) => o.split);
    expect(split.length).toBeGreaterThan(0);
    for (const o of split) {
      // As partes somam o pedido; o amigo pagou para o cliente, e a loja cobra o total (versão 6).
      expect(o.split!.people.reduce((s, p) => s + p.totalCents, 0)).toBe(o.totalCents);
      expect(o.split!.people.slice(1).every((p) => p.paid)).toBe(true);
    }
    for (const o of others) {
      const store = stores.find((s) => s.slug === o.storeSlug)!;
      expect(o.itemsCents).toBeGreaterThanOrEqual(store.minOrderCents);
      expect([o.rating, o.problem]).toEqual([null, null]);
      expect(o.address).toBeTruthy();
    }
  });

  it("hoje, antes do 1042: dois entregues no fim da manhã e, na Cantina, Preparando e Aguardando", () => {
    const todays = others.filter((o) => o.day === "2026-12-19");
    expect(todays.map((o) => [o.number, o.storeSlug, o.status, o.times.aguardando])).toEqual([
      ["1041", "cantina-da-nona", "aguardando", "19:04"],
      ["1040", "cantina-da-nona", "preparando", "18:50"],
      ["1039", "cantina-da-nona", "entregue", "11:45"],
      ["1038", "mercado-sol", "entregue", "11:20"],
    ]);
  });

  it("nunca aparecem no app do cliente", () => {
    expect(myOrders(orders).map((o) => o.number)).toEqual(["1042", "1031", "1024", "1017"]);
  });

  it("os avisos de exemplo falam dos dias dos pedidos da Marina", () => {
    const notices = sampleNoticesFor(today);
    expect(notices.find((n) => n.id === "avaliar")).toMatchObject({
      text: "Dê uma nota para o pedido de 12 de dezembro",
      when: "12 dez",
    });
    expect(notices.find((n) => n.id === "entregue")?.when).toBe("8 dez");
  });
});

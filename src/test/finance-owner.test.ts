import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import { deliveriesOf } from "@/lib/courier";
import { csvBlob } from "@/lib/download";
import {
  checkDates,
  csvMoney,
  csvName,
  daysIn,
  financeNumbers,
  financePeriods,
  financeRange,
  orderCommission,
  ordersBetween,
  ordersCsv,
  percentText,
  salesByPayment,
  salesByStore,
  salesSeries,
  toCsv,
} from "@/lib/finance";
import { moveOrder, type Order } from "@/lib/orders";
import { sampleOrdersFor } from "@/lib/sample-data";

const now = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(now);
const base = orders.find((order) => order.number === "1042")!;
const make = (over: Partial<Order>): Order => ({ ...base, ...over });

describe("pedido cancelado pela loja (Etapa 33)", () => {
  it("não entra em vendas, comissão nem nos ganhos do entregador", () => {
    const onTheWay = make({ number: "2001", status: "saiu" });
    const cancelled = moveOrder(onTheWay, "cancelado", "loja", now, {
      reason: "Cliente não atendeu",
    })!;
    const delivered = make({ number: "2002", status: "entregue" });
    const numbers = financeNumbers([cancelled, delivered]);
    expect(numbers.delivered).toBe(1);
    expect(numbers.itemsCents).toBe(delivered.itemsCents);
    expect(numbers.zuptCents).toBe(orderCommission(delivered));
    expect(numbers.lost).toBe(1);
    expect(salesByPayment([cancelled]).every((row) => row.cents === 0)).toBe(true);
    const phone = cancelled.courier!.phone;
    expect(deliveriesOf([cancelled], phone)).toEqual([]);
  });
});

describe("entrega confirmada sem o código (Etapa 34)", () => {
  it("conta nas vendas, na comissão e nos ganhos como as outras", () => {
    const arrived = make({ number: "2003", status: "chegou" });
    const done = moveOrder(arrived, "entregue", "loja", now, {
      noCodeReason: "Cliente sem o celular",
    })!;
    const numbers = financeNumbers([done]);
    expect(numbers.delivered).toBe(1);
    expect(numbers.zuptCents).toBe(orderCommission(done));
    expect(deliveriesOf([done], done.courier!.phone)).toHaveLength(1);
  });
});

describe("períodos do Financeiro (tela 50)", () => {
  it("sem Tudo e com Escolher datas", () => {
    expect(financePeriods.map((one) => one.name)).toEqual([
      "Hoje",
      "7 dias",
      "30 dias",
      "Este mês",
      "Mês passado",
      "Escolher datas",
    ]);
  });

  it("Escolher datas: as duas datas, e De antes da Até", () => {
    expect(checkDates("", "2026-12-10")).toBe("Escolha as duas datas.");
    expect(checkDates("2026-12-10", "")).toBe("Escolha as duas datas.");
    expect(checkDates("2026-12-11", "2026-12-10")).toBe("A data De precisa ser antes da Até.");
    expect(checkDates("2026-12-10", "2026-12-10")).toBeNull();
    expect(checkDates("2026-10-01", "2026-12-10")).toBeNull();
    expect(financeRange("datas", now, { from: "2026-12-11", to: "2026-12-10" })).toBeNull();
    expect(financeRange("datas", now, { from: "2026-11-02", to: "2026-12-10" })).toEqual({
      from: "2026-11-02",
      to: "2026-12-10",
    });
    expect(financeRange("este-mes", now)).toEqual({ from: "2026-12-01", to: "2026-12-19" });
  });

  it("conta os dias, com as duas pontas", () => {
    expect(daysIn({ from: "2026-12-19", to: "2026-12-19" })).toBe(1);
    expect(daysIn({ from: "2026-11-20", to: "2026-12-19" })).toBe(30);
    expect(daysIn({ from: "2026-02-01", to: "2026-03-01" })).toBe(29);
  });
});

describe("números do Financeiro (seção 14.8)", () => {
  it("entregues, taxas de entrega e os cancelados e recusados com os itens", () => {
    const list = [
      make({ status: "entregue", itemsCents: 1006, deliveryCents: 500 }),
      make({ status: "entregue", itemsCents: 2000, deliveryCents: 0 }),
      make({ status: "recusado", itemsCents: 3000, deliveryCents: 700 }),
      make({ status: "cancelado", itemsCents: 1500, deliveryCents: 700 }),
      make({ status: "preparando", itemsCents: 9000, deliveryCents: 700 }),
    ];
    expect(financeNumbers(list)).toEqual({
      delivered: 2,
      itemsCents: 3006,
      zuptCents: 80 + 160,
      ticketCents: 1503,
      deliveryCents: 500,
      lost: 2,
      lostItemsCents: 4500,
    });
    expect(financeNumbers([]).ticketCents).toBeNull();
  });

  it("os números do mês batem com os pedidos de exemplo", () => {
    const month = ordersBetween(orders, { from: "2026-12-01", to: "2026-12-19" });
    const delivered = month.filter((order) => order.status === "entregue");
    const numbers = financeNumbers(month);
    expect(numbers.delivered).toBe(delivered.length);
    expect(numbers.zuptCents).toBe(delivered.reduce((s, o) => s + orderCommission(o), 0));
    expect(numbers.lost).toBe(
      month.filter((o) => o.status === "recusado" || o.status === "cancelado").length,
    );
  });
});

describe("gráfico do Financeiro", () => {
  it("uma barra por dia até 62 dias", () => {
    const days = salesSeries(orders, { from: "2026-10-19", to: "2026-12-19" });
    expect(days).toHaveLength(62);
    expect(days[0]).toMatchObject({ key: "2026-10-19", label: "19/10/2026", short: "19/10" });
    const hoje = salesSeries(orders, { from: "2026-12-19", to: "2026-12-19" });
    expect(hoje).toHaveLength(1);
    expect(hoje[0]?.itemsCents).toBe(
      orders
        .filter((o) => o.day === "2026-12-19" && o.status === "entregue")
        .reduce((s, o) => s + o.itemsCents, 0),
    );
  });

  it("uma barra por mês com mais de 62 dias, passando o ano", () => {
    const months = salesSeries(orders, { from: "2026-09-20", to: "2027-01-05" });
    expect(months.map((one) => one.label)).toEqual([
      "09/2026",
      "10/2026",
      "11/2026",
      "12/2026",
      "01/2027",
    ]);
    const all = ordersBetween(orders, { from: "2026-09-20", to: "2027-01-05" }).filter(
      (o) => o.status === "entregue",
    );
    expect(months.reduce((s, one) => s + one.itemsCents, 0)).toBe(
      all.reduce((s, o) => s + o.itemsCents, 0),
    );
    // Only the days of the range count, also in the first month.
    const sept = all.filter((o) => o.day.startsWith("2026-09"));
    expect(months[0]?.itemsCents).toBe(sept.reduce((s, o) => s + o.itemsCents, 0));
  });
});

describe("por loja e por forma de pagamento", () => {
  it("por loja: só quem entregou, da que mais vendeu, com a parte do total", () => {
    const rows = salesByStore(orders, sampleCatalog);
    expect(rows.length).toBe(3);
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i - 1]!.itemsCents).toBeGreaterThanOrEqual(rows[i]!.itemsCents);
    }
    expect(rows.every((row) => row.ticketCents !== null && row.share.endsWith("%"))).toBe(true);
    expect(salesByStore([], sampleCatalog)).toEqual([]);
    expect(percentText(1, 3)).toBe("33,3%");
    expect(percentText(1, 2)).toBe("50%");
    expect(percentText(0, 0)).toBe("0%");
  });

  it("por forma: o total cobrado na entrega, também na conta rachada (versão 6)", () => {
    // Guardado antes da Etapa 32, ainda com o "Pix dos amigos" descontado: soma o total.
    const split = {
      people: [
        { name: "Você", totalCents: 3000, paid: false },
        { name: "Ana", totalCents: 2000, paid: true },
      ],
      atDeliveryCents: 3000,
    };
    const list = [
      make({ status: "entregue", payment: { method: "pix", cashCents: null }, totalCents: 1000 }),
      make({
        status: "entregue",
        payment: { method: "cartao", cashCents: null },
        totalCents: 5000,
        split,
      }),
      make({
        status: "entregue",
        payment: { method: "dinheiro", cashCents: 5000 },
        totalCents: 4200,
      }),
      make({ status: "recusado", payment: { method: "pix", cashCents: null }, totalCents: 9999 }),
    ];
    expect(salesByPayment(list)).toEqual([
      { id: "pix", name: "Pix", orders: 1, cents: 1000 },
      { id: "cartao", name: "Cartão", orders: 1, cents: 5000 },
      { id: "dinheiro", name: "Dinheiro", orders: 1, cents: 4200 },
    ]);
  });

  it("nos pedidos de exemplo, as formas somam tudo o que foi pago", () => {
    const delivered = orders.filter((o) => o.status === "entregue");
    const ways = salesByPayment(orders);
    expect(ways.reduce((s, w) => s + w.cents, 0)).toBe(
      delivered.reduce((s, o) => s + o.totalCents, 0),
    );
    expect(ways.map((w) => w.name)).toEqual(["Pix", "Cartão", "Dinheiro"]);
    expect(ways.reduce((s, w) => s + w.orders, 0)).toBe(delivered.length);
    expect(delivered.filter((o) => o.split).length).toBeGreaterThan(0);
  });
});

describe("planilha (seção 14.8)", () => {
  it("ponto e vírgula, valores com vírgula e aspas quando precisa", () => {
    expect(csvMoney(123456)).toBe("1234,56");
    expect(csvMoney(5)).toBe("0,05");
    expect(
      toCsv([
        ["a", "b;c", 'd"e'],
        ["1", "2", "3"],
      ]),
    ).toBe('a;"b;c";"d""e"\r\n1;2;3\r\n');
  });

  it("os pedidos com as colunas da tabela e os acentos certos", () => {
    const csv = ordersCsv(
      orders.filter((o) => ["1042", "1041"].includes(o.number)),
      sampleCatalog,
    );
    const lines = csv.trimEnd().split("\r\n");
    expect(lines[0]).toBe("Pedido;Dia e hora;Loja;Cliente;Pagamento;Total;Etapa");
    const o1041 = orders.find((o) => o.number === "1041")!;
    expect(lines).toContain(
      `1041;19/12/2026 ${o1041.times.aguardando};Cantina da Nona;${o1041.customer?.name};${
        { pix: "Pix na entrega", cartao: "Cartão na entrega", dinheiro: "Dinheiro na entrega" }[
          o1041.payment.method
        ]
      };${csvMoney(o1041.totalCents)};Aguardando a loja`,
    );
    expect(lines).toHaveLength(3);
  });

  it("o nome do arquivo e o começo que faz o Excel ler os acentos", async () => {
    expect(csvName("pedidos", now)).toBe("zupt-pedidos-2026-12-19.csv");
    const blob = csvBlob("Cartão;Até\r\n");
    const buffer = await new Promise<ArrayBuffer>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.readAsArrayBuffer(blob);
    });
    const bytes = new Uint8Array(buffer);
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(new TextDecoder().decode(bytes.slice(3))).toBe("Cartão;Até\r\n");
    expect(blob.type).toBe("text/csv;charset=utf-8");
  });
});

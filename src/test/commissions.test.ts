import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import { dayOfNextMonth, monthLabel } from "@/lib/dates";
import {
  checkSettings,
  cleanSettings,
  closingFilters,
  closingNumbers,
  closingStatusText,
  closings,
  closingsCsv,
  commissionEntries,
  csvName,
  filterClosings,
  filterOf,
  informedClosings,
  orderCommission,
  receiveClosing,
  undoReceipt,
  type CommissionRecords,
} from "@/lib/finance";
import type { Order } from "@/lib/orders";
import {
  closingKey,
  sampleCommissionsFor,
  sampleOrdersFor,
  sampleOwnerSettings,
} from "@/lib/sample-data";

const now = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(now);
const records = sampleCommissionsFor(orders, now);
const list = closings(orders, sampleCatalog, records, sampleOwnerSettings, now);
const base = orders.find((order) => order.number === "1042")!;
const make = (over: Partial<Order>): Order => ({ ...base, ...over });

describe("datas dos fechamentos", () => {
  it("nome do mês e dia do mês seguinte", () => {
    expect(monthLabel("2026-11")).toBe("novembro de 2026");
    expect(dayOfNextMonth("2026-11", 10)).toBe("2026-12-10");
    expect(dayOfNextMonth("2026-12", 28)).toBe("2027-01-28");
  });
});

describe("fechamentos (seção 14.8)", () => {
  it("um por loja e por mês, só com pedidos entregues, somando a comissão de cada pedido", () => {
    const mine = [
      make({
        number: "1",
        status: "entregue",
        storeSlug: "mercado-sol",
        day: "2026-11-03",
        itemsCents: 1001,
      }),
      make({
        number: "2",
        status: "entregue",
        storeSlug: "mercado-sol",
        day: "2026-11-20",
        itemsCents: 1001,
      }),
      make({ number: "3", storeSlug: "mercado-sol", day: "2026-11-21", status: "cancelado" }),
      make({ number: "4", storeSlug: "cantina-da-nona", day: "2026-10-05", status: "recusado" }),
    ];
    const result = closings(mine, sampleCatalog, {}, sampleOwnerSettings, now);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      key: "mercado-sol:2026-11",
      storeName: "Mercado Sol",
      delivered: 2,
      itemsCents: 2002,
      commissionCents: orderCommission({ itemsCents: 1001 }) * 2,
      due: "2026-12-10",
      status: "vencida",
    });
  });

  it("Em aberto, A pagar, Vencida e Paga", () => {
    const one = (day: string) =>
      [make({ number: "9", status: "entregue", storeSlug: "mercado-sol", day })] as Order[];
    const at = (date: Date, day: string, recs: CommissionRecords = {}) =>
      closings(one(day), sampleCatalog, recs, sampleOwnerSettings, date)[0]!.status;
    expect(at(now, "2026-12-02")).toBe("em-aberto");
    expect(at(new Date(2026, 11, 10, 23), "2026-11-15")).toBe("a-pagar");
    expect(at(new Date(2026, 11, 11, 0, 1), "2026-11-15")).toBe("vencida");
    expect(
      at(now, "2026-11-15", {
        "mercado-sol:2026-11": { received: { way: "pix", day: "2026-12-19", due: "2026-12-10" } },
      }),
    ).toBe("paga");
  });

  it("mudar o dia do vencimento vale só para os que não foram pagos", () => {
    const day20 = { ...sampleOwnerSettings, dueDay: 20 };
    const changed = closings(orders, sampleCatalog, records, day20, now);
    const paid = changed.filter((one) => one.status === "paga");
    expect(paid.length).toBeGreaterThan(0);
    for (const one of paid) expect(one.due.slice(8)).toBe("10");
    const unpaid = changed.filter((one) => one.month === "2026-11");
    for (const one of unpaid) {
      expect(one.due).toBe("2026-12-20");
      expect(one.status).toBe("a-pagar");
    }
  });

  it("do mês mais novo para o mais antigo, e pelo nome da loja", () => {
    const keys = list.map((one) => `${one.month} ${one.storeName}`);
    expect(keys).toEqual(
      [...keys].sort(
        (a, b) =>
          b.slice(0, 7).localeCompare(a.slice(0, 7)) || a.slice(8).localeCompare(b.slice(8)),
      ),
    );
  });
});

describe("fechamentos de exemplo", () => {
  it("antes do mês passado começam Pagos, por Pix no dia 8 do mês seguinte", () => {
    const old = list.filter((one) => one.month < "2026-11");
    expect(old.length).toBeGreaterThan(0);
    for (const one of old) {
      expect(one.status).toBe("paga");
      expect(one.received?.way).toBe("pix");
      expect(one.received?.day).toBe(dayOfNextMonth(one.month, 8));
      expect(one.due).toBe(dayOfNextMonth(one.month, 10));
    }
  });

  it("os do mês passado sem pagar (hoje já passou do dia 10: Vencida); o Mercado Sol informado no dia 1", () => {
    const last = list.filter((one) => one.month === "2026-11");
    expect(last.map((one) => one.storeName)).toEqual([
      "Brasa do Bairro",
      "Cantina da Nona",
      "Mercado Sol",
    ]);
    for (const one of last) expect(one.status).toBe("vencida");
    expect(last.find((one) => one.storeSlug === "mercado-sol")?.informed).toBe("2026-12-01");
    expect(informedClosings(list).map((one) => one.key)).toEqual(["mercado-sol:2026-11"]);
    const early = closings(
      orders,
      sampleCatalog,
      sampleCommissionsFor(orders, new Date(2026, 11, 5)),
      sampleOwnerSettings,
      new Date(2026, 11, 5),
    );
    expect(
      early.filter((one) => one.month === "2026-11").every((one) => one.status === "a-pagar"),
    ).toBe(true);
  });

  it("os deste mês estão Em aberto", () => {
    const open = list.filter((one) => one.month === "2026-12");
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((one) => one.status === "em-aberto")).toBe(true);
  });

  it("configurações de exemplo", () => {
    expect(sampleOwnerSettings).toEqual({
      pixKey: "financeiro@zupt.exemplo",
      receiver: "Zupt (exemplo)",
      dueDay: 10,
      pixType: "email",
    });
  });
});

describe("Marcar como recebida e Desfazer recebimento", () => {
  const overdue = list.find((one) => one.key === "mercado-sol:2026-11")!;

  it("marca com a forma e o dia de hoje, guardando o vencimento; vira Paga", () => {
    const next = receiveClosing(records, overdue, "transferencia", now)!;
    expect(next[overdue.key]).toEqual({
      informed: "2026-12-01",
      received: { way: "transferencia", day: "2026-12-19", due: "2026-12-10" },
    });
    const after = closings(orders, sampleCatalog, next, sampleOwnerSettings, now);
    const paid = after.find((one) => one.key === overdue.key)!;
    expect(paid.status).toBe("paga");
    expect(informedClosings(after)).toHaveLength(0);
    expect(commissionEntries(after).find((one) => one.id === `comissao:${overdue.key}`)).toEqual({
      id: "comissao:mercado-sol:2026-11",
      day: "2026-12-19",
      description: "Comissão de novembro de 2026 — Mercado Sol",
      category: "Comissões",
      kind: "entrada",
      cents: overdue.commissionCents,
    });
    expect(closingNumbers(after, now).receivedCents).toBe(overdue.commissionCents);
  });

  it("só em A pagar ou Vencida", () => {
    const open = list.find((one) => one.status === "em-aberto")!;
    const paid = list.find((one) => one.status === "paga")!;
    expect(receiveClosing(records, open, "pix", now)).toBeNull();
    expect(receiveClosing(records, paid, "pix", now)).toBeNull();
  });

  it("desfazer volta como estava e tira a entrada automática", () => {
    const received = receiveClosing(records, overdue, "pix", now)!;
    const paid = closings(orders, sampleCatalog, received, sampleOwnerSettings, now).find(
      (one) => one.key === overdue.key,
    )!;
    const back = undoReceipt(received, paid)!;
    expect(back).toEqual(records);
    const after = closings(orders, sampleCatalog, back, sampleOwnerSettings, now);
    expect(after.find((one) => one.key === overdue.key)?.status).toBe("vencida");
    expect(commissionEntries(after).some((one) => one.id === `comissao:${overdue.key}`)).toBe(
      false,
    );
    expect(undoReceipt(records, overdue)).toBeNull();
  });

  it("desfazer um pago de exemplo tira o registro inteiro", () => {
    const paid = list.find((one) => one.status === "paga")!;
    const back = undoReceipt(records, paid)!;
    expect(back[paid.key]).toBeUndefined();
  });

  it("os pagos de exemplo têm a entrada automática no dia em que foram recebidos", () => {
    const entries = commissionEntries(list);
    expect(entries).toHaveLength(list.filter((one) => one.status === "paga").length);
    expect(entries.every((one) => one.day.endsWith("-08"))).toBe(true);
  });
});

describe("números, filtros e planilha de Comissões (tela 51)", () => {
  it("números", () => {
    const numbers = closingNumbers(list, now);
    const sum = (status: string) =>
      list.filter((one) => one.status === status).reduce((s, one) => s + one.commissionCents, 0);
    expect(numbers.toReceiveCents).toBe(sum("a-pagar") + sum("vencida"));
    expect(numbers.overdueCents).toBe(sum("vencida"));
    expect(numbers.openCents).toBe(sum("em-aberto"));
    // Os de exemplo foram recebidos no dia 8 de outubro e de novembro: nada recebido em dezembro.
    expect(numbers.receivedCents).toBe(0);
  });

  it("filtros", () => {
    expect(closingFilters.map((one) => one.name)).toEqual([
      "Todas",
      "Em aberto",
      "A pagar",
      "Vencidas",
      "Pagas",
    ]);
    expect(filterClosings(list, "todas")).toHaveLength(list.length);
    expect(filterClosings(list, "vencidas").every((one) => one.status === "vencida")).toBe(true);
    expect(filterClosings(list, "pagas").every((one) => one.status === "paga")).toBe(true);
    expect(filterOf("vencida")).toBe("vencidas");
    expect(filterOf("a-pagar")).toBe("a-pagar");
  });

  it("situação com o pagamento informado", () => {
    const sol = list.find((one) => one.key === closingKey("mercado-sol", "2026-11"))!;
    expect(closingStatusText(sol)).toBe("Vencida · Pagamento informado em 01/12/2026");
    const other = list.find((one) => one.key === closingKey("cantina-da-nona", "2026-11"))!;
    expect(closingStatusText(other)).toBe("Vencida");
  });

  it("planilha com as colunas da tabela", () => {
    const sol = list.find((one) => one.key === "mercado-sol:2026-11")!;
    const csv = closingsCsv([sol]).split("\r\n");
    // Etapa 42: Mensalidade and Total after Comissão.
    expect(csv[0]).toBe(
      "Mês;Loja;Pedidos entregues;Vendido em itens;Comissão;Mensalidade;Total;Vencimento;Situação",
    );
    const money = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
    expect(csv[1]).toBe(
      `Novembro de 2026;Mercado Sol;${sol.delivered};${money(sol.itemsCents)};${money(sol.commissionCents)};0,00;${money(sol.commissionCents)};10/12/2026;Vencida · Pagamento informado em 01/12/2026`,
    );
    expect(csvName("comissoes", now)).toBe("zupt-comissoes-2026-12-19.csv");
  });
});

describe("Configurações do dono (tela 52)", () => {
  const ok = { pixKey: "financeiro@zupt.exemplo", receiver: "Zupt", dueDay: 10 };
  it("aceita o que está certo", () => {
    expect(checkSettings(ok)).toEqual({});
    expect(checkSettings({ ...ok, pixKey: "a".repeat(77), receiver: "b".repeat(60) })).toEqual({});
    expect(checkSettings({ ...ok, dueDay: 1 })).toEqual({});
    expect(checkSettings({ ...ok, dueDay: 28 })).toEqual({});
  });
  it("mensagens", () => {
    expect(checkSettings({ ...ok, pixKey: "  " }).pixKey).toBe("Escreva a chave Pix.");
    expect(checkSettings({ ...ok, pixKey: "a".repeat(78) }).pixKey).toBe(
      "A chave Pix pode ter até 77 letras.",
    );
    expect(checkSettings({ ...ok, receiver: "" }).receiver).toBe("Escreva o nome de quem recebe.");
    expect(checkSettings({ ...ok, receiver: "b".repeat(61) }).receiver).toBe(
      "O nome pode ter até 60 letras.",
    );
    expect(checkSettings({ ...ok, dueDay: 29 }).dueDay).toBeDefined();
    expect(checkSettings({ ...ok, dueDay: 0 }).dueDay).toBeDefined();
  });
  it("guarda sem espaços em volta", () => {
    expect(cleanSettings({ pixKey: " chave ", receiver: " Zupt ", dueDay: 5 })).toEqual({
      pixKey: "chave",
      receiver: "Zupt",
      dueDay: 5,
    });
  });
});

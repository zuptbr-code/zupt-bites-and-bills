import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import {
  addMonths,
  checkEntry,
  closings,
  entriesCsv,
  entriesCsvName,
  entriesOfMonth,
  entryCategories,
  filterEntries,
  ledgerEntries,
  ledgerFilters,
  ledgerNumbers,
  ledgerSeries,
  newEntry,
  receiveClosing,
  signedBRL,
  type EntryForm,
} from "@/lib/finance";
import {
  sampleCommissionsFor,
  sampleEntriesFor,
  sampleOrdersFor,
  sampleOwnerSettings,
} from "@/lib/sample-data";

const now = new Date(2026, 11, 19, 20, 0);
const orders = sampleOrdersFor(now);
const records = sampleCommissionsFor(orders, now);
const list = closings(orders, sampleCatalog, records, sampleOwnerSettings, now);
const manual = sampleEntriesFor(now);
const all = ledgerEntries(manual, list);
const form: EntryForm = {
  kind: "saida",
  description: "Gasolina",
  digits: "5000",
  day: "2026-12-19",
  category: "Outras despesas",
};

describe("lançamento: Nova entrada e Nova saída", () => {
  it("aceita o que está certo e guarda sem espaços", () => {
    expect(checkEntry(form, now)).toEqual({});
    expect(newEntry({ ...form, description: "  Gasolina " }, "x", now)).toEqual({
      id: "x",
      kind: "saida",
      description: "Gasolina",
      cents: 5000,
      day: "2026-12-19",
      category: "Outras despesas",
    });
    expect(checkEntry({ ...form, digits: "10000000" }, now)).toEqual({});
    expect(checkEntry({ ...form, description: "a".repeat(60) }, now)).toEqual({});
  });

  it("mensagens", () => {
    expect(checkEntry({ ...form, description: " " }, now).description).toBe("Escreva a descrição.");
    expect(checkEntry({ ...form, description: "a".repeat(61) }, now).description).toBe(
      "A descrição pode ter até 60 letras.",
    );
    expect(checkEntry({ ...form, digits: "" }, now).value).toBe("Digite um valor maior que zero.");
    expect(checkEntry({ ...form, digits: "0" }, now).value).toBe("Digite um valor maior que zero.");
    expect(checkEntry({ ...form, digits: "10000001" }, now).value).toBe(
      "O valor pode ser de até R$ 100.000,00.",
    );
    expect(checkEntry({ ...form, day: "2026-12-20" }, now).day).toBe("Escolha um dia até hoje.");
    expect(checkEntry({ ...form, day: "" }, now).day).toBe("Escolha um dia até hoje.");
    expect(newEntry({ ...form, digits: "" }, "x", now)).toBeNull();
  });

  it("categorias de cada tipo; Comissões só nas automáticas", () => {
    expect(entryCategories.saida).toEqual([
      "Marketing",
      "Pessoal",
      "Tecnologia",
      "Impostos",
      "Aluguel",
      "Outras despesas",
    ]);
    expect(entryCategories.entrada).toEqual(["Outras receitas"]);
    expect(checkEntry({ ...form, kind: "entrada" }, now).category).toBeDefined();
    expect(
      checkEntry({ ...form, kind: "entrada", category: "Comissões" }, now).category,
    ).toBeDefined();
    expect(checkEntry({ ...form, kind: "entrada", category: "Outras receitas" }, now)).toEqual({});
  });
});

describe("lançamentos do mês", () => {
  it("exemplos nos 3 meses antes do atual", () => {
    for (const month of ["2026-09", "2026-10", "2026-11"]) {
      expect(
        manual
          .filter((one) => one.day.startsWith(month))
          .map((one) => [one.description, one.cents, one.category]),
      ).toEqual([
        ["Anúncios nas redes sociais", 15000, "Marketing"],
        ["Hospedagem do app", 8990, "Tecnologia"],
        ["Contador", 25000, "Outras despesas"],
      ]);
    }
    expect(manual.some((one) => one.day.startsWith("2026-12"))).toBe(false);
    expect(manual.every((one) => one.kind === "saida")).toBe(true);
  });

  it("a comissão recebida entra sozinha, como entrada em Comissões, no dia em que foi recebida", () => {
    const nov = entriesOfMonth(all, "2026-11");
    const auto = nov.filter((one) => one.auto);
    expect(auto).toHaveLength(3);
    expect(auto.every((one) => one.kind === "entrada" && one.category === "Comissões")).toBe(true);
    expect(auto.every((one) => one.day === "2026-11-08")).toBe(true);
    expect(auto.map((one) => one.description)).toContain(
      "Comissão de outubro de 2026 — Mercado Sol",
    );
  });

  it("marcar como recebida cria a entrada de hoje; desfazer a tira", () => {
    const sol = list.find((one) => one.key === "mercado-sol:2026-11")!;
    const received = receiveClosing(records, sol, "pix", now)!;
    const after = ledgerEntries(
      manual,
      closings(orders, sampleCatalog, received, sampleOwnerSettings, now),
    );
    const dec = entriesOfMonth(after, "2026-12");
    expect(dec).toEqual([
      expect.objectContaining({
        day: "2026-12-19",
        description: "Comissão de novembro de 2026 — Mercado Sol",
        kind: "entrada",
        category: "Comissões",
        cents: sol.commissionCents,
        auto: true,
      }),
    ]);
    expect(entriesOfMonth(all, "2026-12")).toEqual([]);
  });

  it("do dia mais novo para o mais antigo", () => {
    const days = all.map((one) => one.day);
    expect(days).toEqual([...days].sort().reverse());
  });

  it("Entradas, Saídas e Saldo", () => {
    const nov = entriesOfMonth(all, "2026-11");
    const numbers = ledgerNumbers(nov);
    const commissions = list
      .filter((one) => one.month === "2026-10")
      .reduce((s, one) => s + one.commissionCents, 0);
    expect(numbers).toEqual({
      inCents: commissions,
      outCents: 15000 + 8990 + 25000,
      balanceCents: commissions - 48990,
    });
    expect(ledgerNumbers([])).toEqual({ inCents: 0, outCents: 0, balanceCents: 0 });
  });

  it("filtros", () => {
    expect(ledgerFilters.map((one) => one.name)).toEqual(["Todos", "Entradas", "Saídas"]);
    const nov = entriesOfMonth(all, "2026-11");
    expect(filterEntries(nov, "todos")).toHaveLength(6);
    expect(filterEntries(nov, "entradas").every((one) => one.kind === "entrada")).toBe(true);
    expect(filterEntries(nov, "saidas")).toHaveLength(3);
  });

  it("saldo abaixo de zero com o sinal", () => {
    expect(signedBRL(-48990)).toBe("−R$ 489,90");
    expect(signedBRL(1234)).toBe("R$ 12,34");
    expect(signedBRL(0)).toBe("R$ 0,00");
  });

  it("meses", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-12", -5)).toBe("2026-07");
  });

  it("gráfico dos últimos 6 meses", () => {
    const series = ledgerSeries(all, "2026-12");
    expect(series.map((one) => one.key)).toEqual([
      "2026-07",
      "2026-08",
      "2026-09",
      "2026-10",
      "2026-11",
      "2026-12",
    ]);
    expect(series.map((one) => one.short)).toEqual(["jul", "ago", "set", "out", "nov", "dez"]);
    expect(series[5]).toMatchObject({ label: "Dezembro de 2026", inCents: 0, outCents: 0 });
    expect(series[4]?.outCents).toBe(48990);
  });

  it("planilha: colunas da tabela, saída com valor negativo", () => {
    const sample = entriesOfMonth(all, "2026-11").filter(
      (one) => one.description === "Contador" || one.description.includes("Mercado Sol"),
    );
    const lines = entriesCsv(sample).split("\r\n");
    expect(lines[0]).toBe("Dia;Descrição;Categoria;Tipo;Valor");
    expect(lines).toContain("10/11/2026;Contador;Outras despesas;Saída;-250,00");
    expect(
      lines.some((line) =>
        /^08\/11\/2026;Comissão de outubro de 2026 — Mercado Sol;Comissões;Entrada;\d+,\d{2}$/.test(
          line,
        ),
      ),
    ).toBe(true);
    expect(entriesCsvName("2026-11")).toBe("zupt-lancamentos-2026-11.csv");
  });
});

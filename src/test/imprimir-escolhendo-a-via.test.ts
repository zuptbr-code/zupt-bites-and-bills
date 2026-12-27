import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { defaultPrinter, printVias, ticketPages } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 81: "Imprimir pedido" com a escolha da via.
const ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const first = (pages: { text: string }[][]) => pages.map((page) => page[0]?.text.trim());

describe("Polimento 81: escolher a via", () => {
  it("três escolhas; na retirada, a via da retirada", () => {
    expect(printVias(false).map((one) => one.name)).toEqual([
      "As duas vias",
      "Só a da cozinha",
      "Só a da entrega",
    ]);
    expect(printVias(true)[2]?.name).toBe("Só a da retirada");
  });

  it("cada escolha imprime só o que pediu, qualquer que seja o jeito salvo", () => {
    for (const copies of [1, 2, "cozinha"] as const) {
      const printer = { ...defaultPrinter, copies };
      expect(first(ticketPages(ticket, printer, "duas"))).toEqual(["COZINHA", "VIA DA ENTREGA"]);
      expect(first(ticketPages(ticket, printer, "cozinha"))).toEqual(["COZINHA"]);
      expect(first(ticketPages(ticket, printer, "entrega"))).toEqual(["VIA DA ENTREGA"]);
    }
  });

  it("sem escolha (Imprimir ao aceitar), continua como está em Impressora", () => {
    expect(ticketPages(ticket, { ...defaultPrinter, copies: 1 })).toHaveLength(1);
    expect(ticketPages(ticket, { ...defaultPrinter, copies: 2 })).toHaveLength(2);
    const screen = readFileSync("src/routes/painel.$slug_.pedido.$numero.tsx", "utf8");
    expect(screen).toContain('onClick={() => setDialog("imprimir")}');
    expect(screen).toContain("void printOrder({ ...order, arrival }, store);");
  });
});

// Etapa C5 do plano das telas do cliente (docs/plano-cliente.md, 27/12/2026): o Painel e a
// impressão de uma loja de Mercado, Farmácia ou Pet. Comida continua igual, letra por letra.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { PANEL_WORDS, panelWordsOf } from "@/lib/palavras";
import {
  defaultPrinter,
  kitchenLines,
  printVias,
  ticketOf,
  ticketPages,
  ticketText,
  type Ticket,
} from "@/lib/print";
import { sampleOrdersFor, testTicket } from "@/lib/sample-data";

const orders = sampleOrdersFor(new Date("2026-12-20T12:00:00-03:00"));
const first = (pages: { text: string }[][]) => pages.map((page) => page[0]?.text.trim());

describe("Etapa C5: o Painel e a impressão de cada categoria", () => {
  it("as palavras: comida com cozinha, as outras com separação", () => {
    expect(PANEL_WORDS.comida).toEqual({
      kitchen: true,
      ticketTitle: "COZINHA",
      copiesName: "Cozinha + entrega",
      copiesText: "Uma para a cozinha, sem preços, e uma completa para grampear no pedido.",
      onlyFirst: "Só a da cozinha",
      notInFirst: "(não na da cozinha)",
      optionsExample: "Ex.: tamanho, ponto da carne",
      // Etapa T9 do plano de polimento: the photos of the store and the robot of the WhatsApp.
      galleryWhat: "a fachada, a cozinha, a equipe, o ambiente",
      botSeeItems: "Ver o cardápio",
    });
    for (const id of ["mercado", "farmacia", "pet"] as const) {
      expect(PANEL_WORDS[id]).toMatchObject({
        kitchen: false,
        ticketTitle: "SEPARAÇÃO",
        copiesName: "Separação + entrega",
        onlyFirst: "Só a da separação",
        notInFirst: "(não na da separação)",
      });
      expect(JSON.stringify(PANEL_WORDS[id])).not.toMatch(/cozinha|carne/i);
    }
    expect(PANEL_WORDS.mercado.optionsExample).toBe("Ex.: tamanho, marca");
    expect(PANEL_WORDS.farmacia.optionsExample).toBe("Ex.: tamanho da caixa");
    expect(PANEL_WORDS.pet.optionsExample).toBe("Ex.: tamanho, sabor");
    expect(panelWordsOf("outra")).toBe(PANEL_WORDS.comida);
    expect(panelWordsOf(undefined)).toBe(PANEL_WORDS.comida);
  });

  it("a via de um mercado se chama SEPARAÇÃO; a de comida continua COZINHA", () => {
    const market = orders.find((order) => order.storeSlug === "mercado-sol")!;
    const food = orders.find((order) => order.storeSlug === "brasa-do-bairro")!;
    const printer = { ...defaultPrinter, copies: "cozinha" as const };
    expect(
      first(ticketPages(ticketOf(market, "Mercado Sol", null, false, "mercado"), printer)),
    ).toEqual(["SEPARAÇÃO", "VIA DA ENTREGA"]);
    expect(
      first(ticketPages(ticketOf(food, "Brasa do Bairro", null, false, "comida"), printer)),
    ).toEqual(["COZINHA", "VIA DA ENTREGA"]);
    // Without the category (as before), the same as comida.
    expect(ticketOf(food, "Brasa do Bairro")).toEqual(
      ticketOf(food, "Brasa do Bairro", null, false, "comida"),
    );
  });

  it("os ingredientes só saem na via de comida", () => {
    const food = orders.find((order) => order.storeSlug === "brasa-do-bairro")!;
    const market = orders.find((order) => order.storeSlug === "mercado-sol")!;
    const asMarket: Ticket = ticketOf(food, "Loja", null, true, "pet");
    expect(asMarket.items.some((item) => item.ingredients)).toBe(false);
    expect(asMarket.separation).toBe(true);
    expect(ticketText(kitchenLines(asMarket, 58))).not.toContain("Ingredientes");
    expect(ticketOf(market, "Mercado Sol", null, true, "mercado").separation).toBe(true);
  });

  it("Imprimir pedido: Só a da separação fora da comida", () => {
    expect(printVias(false, "farmacia").map((one) => one.name)).toEqual([
      "As duas vias",
      "Só a da separação",
      "Só a da entrega",
    ]);
    expect(printVias(true, "pet")[2]?.name).toBe("Só a da retirada");
    expect(printVias(false, "comida")).toEqual(printVias(false));
    expect(printVias(false)[1]?.name).toBe("Só a da cozinha");
  });

  it("o Imprimir teste de uma farmácia: SEPARAÇÃO e sem ingredientes", () => {
    const now = new Date("2026-12-27T10:00:00-03:00");
    const pharmacy = testTicket("Farmácia Saúde", now, true, false);
    expect(ticketText(kitchenLines(pharmacy, 58))).toContain("SEPARAÇÃO");
    expect(ticketText(kitchenLines(pharmacy, 58))).not.toContain("Ingredientes");
    expect(testTicket("Brasa", now, true)).toEqual(testTicket("Brasa", now, true, true));
    expect(ticketText(kitchenLines(testTicket("Brasa", now, true), 58))).toContain("COZINHA");
  });

  it("as telas do Painel usam as palavras da loja", () => {
    const printer = readFileSync("src/routes/painel.$slug_.impressora.tsx", "utf8");
    expect(printer).toContain("const words = panelWordsOf(store.category);");
    expect(printer).toContain("{words.kitchen && (");
    expect(printer).toContain("{words.notInFirst}");
    // Acerto A4: with the store's category too (the items of the test).
    expect(printer).toMatch(
      /testTicket\(\s*store\.name,\s*clockNow\(\),\s*printer\.ingredients,\s*words\.kitchen,/,
    );
    const item = readFileSync("src/routes/painel.$slug_.itens_.$item.tsx", "utf8");
    expect(item).toContain("const words = panelWordsOf(store?.category);");
    expect(item).toContain("{words.kitchen && (");
    expect(item).toContain("example={words.optionsExample}");
    const order = readFileSync("src/routes/painel.$slug_.pedido.$numero.tsx", "utf8");
    expect(order).toContain("printVias(pickup, panelStore(slug)?.category)");
    const usePrinter = readFileSync("src/components/usePrinter.ts", "utf8");
    expect(usePrinter).toContain("store.category,");
  });
});

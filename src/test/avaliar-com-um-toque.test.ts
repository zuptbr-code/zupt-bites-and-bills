import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { QUICK_STARS, quickStarLabel, rateSearch } from "@/lib/avaliar-com-um-toque";

// Polimento 44 (7.81): avaliar com um toque.
describe("Avaliar com um toque (Polimento 44)", () => {
  it("a nota tocada vai no link, de 1 a 5", () => {
    expect(rateSearch.parse({ nota: "4" })).toEqual({ nota: 4 });
    expect(rateSearch.parse({ nota: 1 })).toEqual({ nota: 1 });
  });

  it("qualquer outra coisa no link é ignorada: Avaliar abre como antes", () => {
    for (const nota of ["0", "6", "2.5", "abc", "", undefined, null]) {
      expect(rateSearch.parse({ nota })).toEqual({ nota: undefined });
    }
    expect(rateSearch.parse({})).toEqual({ nota: undefined });
  });

  it("cinco estrelas, cada uma com um nome claro para o leitor de tela", () => {
    expect(QUICK_STARS).toEqual([1, 2, 3, 4, 5]);
    expect(quickStarLabel(5, "Cantina da Nona")).toBe("Dar nota 5 de 5 para Cantina da Nona");
  });

  it("a tela do pedido mostra as estrelas; Avaliar começa com a nota marcada e o cliente confirma lá", () => {
    const order = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(order).toContain('data-estrelas-rapidas=""');
    expect(order).toContain("search={{ nota: stars }}");
    const rate = readFileSync("src/routes/pedido.$numero_.avaliar.tsx", "utf8");
    expect(rate).toContain("validateSearch: rateSearch,");
    expect(rate).toContain("nota ? { stars: nota, tags: [] } : emptyDraft");
    // Sending is still the customer's tap on "Enviar avaliação".
    expect(rate).toContain("rate(numero, given);");
  });
});

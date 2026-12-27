// Acerto A4 (docs/plano-cliente.md, seção 9, 27/12/2026): os itens do "Imprimir teste" de uma loja
// de Mercado, Farmácia ou Pet são dessa categoria; a comida continua igual, letra por letra.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { defaultPrinter, ticketLines, ticketPages, ticketText } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

const now = new Date(2026, 11, 27, 19, 10);
const names = (category?: string, kitchen = true) =>
  testTicket("Loja", now, false, kitchen, category).items.map((item) => item.name);

describe("Acerto A4: os itens do Imprimir teste", () => {
  it("comida: igual a antes (com e sem a categoria)", () => {
    const before = testTicket("Brasa do Bairro", now, true);
    expect(testTicket("Brasa do Bairro", now, true, true, "comida")).toEqual(before);
    expect(before.items.map((item) => item.name)).toEqual(["Lanche de teste", "Refrigerante lata"]);
    expect(before.items[0]?.note).toBe("sem cebola");
    expect(before.items[0]?.ingredients).toBe("pão, carne de 150 g, queijo, alface, tomate");
  });

  it("Mercado, Farmácia e Pet: itens da categoria, sem ingredientes", () => {
    expect(names("mercado", false)).toEqual(["Produto de teste", "Água mineral 1,5 L"]);
    expect(names("farmacia", false)).toEqual(["Produto de teste", "Álcool em gel 500 ml"]);
    expect(names("pet", false)).toEqual(["Produto de teste", "Petisco de teste"]);
    const pet = testTicket("Pet Amigo", now, true, false, "pet");
    expect(pet.items[0]?.note).toBe("embalar separado");
    expect(pet.items.some((item) => "ingredients" in item)).toBe(false);
    expect(pet.separation).toBe(true);
  });

  it("os mesmos preços e o mesmo total da comida", () => {
    const food = testTicket("Loja", now);
    for (const category of ["mercado", "farmacia", "pet"]) {
      const one = testTicket("Loja", now, false, false, category);
      expect(one.items.map((item) => [item.qty, item.cents])).toEqual(
        food.items.map((item) => [item.qty, item.cents]),
      );
      expect([one.itemsCents, one.deliveryCents, one.totalCents]).toEqual([4090, 490, 4580]);
    }
  });

  it("a via impressa: SEPARAÇÃO com os itens da categoria", () => {
    const ticket = testTicket("Mercado Sol", now, false, false, "mercado");
    const pages = ticketPages(ticket, { ...defaultPrinter, copies: "cozinha" });
    const first = ticketText(pages[0] ?? []);
    expect(first).toContain("SEPARAÇÃO");
    // The big letters of the via break the line: "2x Água mineral" and then "1,5 L".
    expect(first).toContain("2x Água mineral");
    expect(first).not.toContain("Lanche de teste");
    expect(ticketText(ticketLines(ticket, 80))).toContain("Produto de teste");
  });

  it("a tela Impressora manda a categoria da loja", () => {
    const screen = readFileSync("src/routes/painel.$slug_.impressora.tsx", "utf8");
    expect(screen).toMatch(
      /testTicket\(\s*store\.name,[\s\S]{0,200}words\.kitchen,\s*store\.category,?\s*\)/,
    );
  });
});

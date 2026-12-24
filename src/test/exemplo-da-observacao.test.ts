import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { NOTE_EXAMPLES, noteExample } from "@/lib/observacao";

// Polimento 27 (7.61): o exemplo da observação da tela do item conforme o tipo de loja.
describe("O exemplo da observação (Polimento 27)", () => {
  it("cada tipo de loja tem o seu exemplo", () => {
    expect(noteExample("comida")).toBe("Ex.: sem cebola, molho à parte");
    expect(noteExample("mercado")).toBe("Ex.: bananas mais verdes; se faltar, pode trocar a marca");
    expect(noteExample("farmacia")).toBe("Ex.: a caixa maior, se tiver");
    expect(noteExample("pet")).toBe("Ex.: se faltar, pode trocar o sabor");
  });

  it("um tipo que o app não conhece fica com o de comida", () => {
    expect(noteExample("outro")).toBe(NOTE_EXAMPLES.comida);
    expect(noteExample(undefined)).toBe(NOTE_EXAMPLES.comida);
  });

  it("os exemplos cabem no campo e cabem no limite da observação", () => {
    for (const text of Object.values(NOTE_EXAMPLES)) {
      expect(text.startsWith("Ex.: ")).toBe(true);
      expect(text.length).toBeLessThanOrEqual(60);
    }
  });

  it("a tela do item usa o exemplo da loja", () => {
    const screen = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    expect(screen).toContain("placeholder={noteExample(store.category)}");
    expect(screen).not.toContain("carne bem passada");
  });
});

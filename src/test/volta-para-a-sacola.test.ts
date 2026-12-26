import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { returnPath, straightToBag } from "@/lib/addresses";

// Polimento 59 (7.101): o primeiro endereço, salvo a partir da sacola, volta direto para a sacola.
describe("Voltar direto para a sacola (Polimento 59)", () => {
  it("só o primeiro endereço novo, vindo da sacola, volta direto para ela", () => {
    expect(straightToBag(true, "sacola", 0)).toBe(true);
  });

  it("todo o resto continua voltando para a lista, como antes", () => {
    expect(straightToBag(true, "sacola", 1)).toBe(false); // o segundo endereço
    expect(straightToBag(false, "sacola", 0)).toBe(false); // editar um endereço
    expect(straightToBag(true, "perfil", 0)).toBe(false); // vindo do Perfil
    expect(straightToBag(true, undefined, 0)).toBe(false); // sem origem
    expect(returnPath("sacola")).toBe("/sacola");
  });

  it("ao salvar, o endereço é escolhido e a sacola abre", () => {
    const screen = readFileSync("src/routes/enderecos.$id.tsx", "utf8");
    const save = screen.slice(screen.indexOf("const save = () => {"));
    expect(save).toContain("saveAddress(saved);");
    expect(save).toContain("if (straightToBag(isNew, de, addresses.length)) {");
    expect(save.indexOf("chooseAddress(saved.id);")).toBeLessThan(
      save.indexOf('void navigate({ to: "/sacola" });'),
    );
    expect(save).toContain("backToList();");
  });
});

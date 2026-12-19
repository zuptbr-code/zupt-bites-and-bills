import { describe, expect, it } from "vitest";

import { itemsOfStore } from "@/lib/sample-data";
import { searchStore } from "@/lib/search";

describe("Buscar na loja", () => {
  it("sem texto, mostra todos os itens da loja", () => {
    expect(searchStore("brasa-do-bairro", "  ")).toEqual(itemsOfStore("brasa-do-bairro"));
  });

  it("filtra pelo nome sem ligar para acento ou maiúscula", () => {
    expect(searchStore("brasa-do-bairro", "GUARANA").map((item) => item.name)).toEqual([
      "Guaraná lata",
    ]);
    expect(searchStore("cantina-da-nona", "tiramisu").map((item) => item.name)).toEqual([
      "Tiramisù",
    ]);
  });

  it("procura também na descrição e só dentro da loja", () => {
    const found = searchStore("mercado-sol", "pão");
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((item) => item.storeSlug === "mercado-sol")).toBe(true);
    expect(searchStore("brasa-do-bairro", "lasanha")).toEqual([]);
  });
});

// Etapa C3 do plano das telas do cliente (docs/plano-cliente.md, 27/12/2026): o Início com uma
// categoria sem loja, sem nenhuma loja, o botão dos filtros e o sininho.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CATEGORY_WORDS, NO_STORES_ALL, noticesLabel } from "@/lib/palavras";

const inicio = readFileSync("src/routes/index.tsx", "utf8");

describe("Etapa C3: o Início", () => {
  it("cada categoria sem loja tem o título e a frase do plano", () => {
    expect([CATEGORY_WORDS.comida.noStores, CATEGORY_WORDS.comida.noStoresLine]).toEqual([
      "Ainda não há lojas de comida perto de você.",
      "Quando um restaurante da sua região entrar no Zupt, ele aparece aqui.",
    ]);
    expect([CATEGORY_WORDS.mercado.noStores, CATEGORY_WORDS.mercado.noStoresLine]).toEqual([
      "Ainda não há mercados perto de você.",
      "Quando um mercado da sua região entrar no Zupt, ele aparece aqui.",
    ]);
    expect([CATEGORY_WORDS.farmacia.noStores, CATEGORY_WORDS.farmacia.noStoresLine]).toEqual([
      "Ainda não há farmácias perto de você.",
      "Quando uma farmácia da sua região entrar no Zupt, ela aparece aqui.",
    ]);
    expect([CATEGORY_WORDS.pet.noStores, CATEGORY_WORDS.pet.noStoresLine]).toEqual([
      "Ainda não há pet shops perto de você.",
      "Quando um pet shop da sua região entrar no Zupt, ele aparece aqui.",
    ]);
  });

  it("sem categoria e sem loja, a frase não fala de comida", () => {
    expect(NO_STORES_ALL).toBe("Ainda não há lojas perto de você.");
    expect(inicio).toContain('{searching ? "Nenhuma loja com esse nome." : NO_STORES_ALL}');
    expect(inicio).not.toContain('?? "comida"} perto de você');
  });

  it("a categoria sem loja tem o desenho, o título, a frase e Ver todas as lojas", () => {
    expect(inicio).toContain("<NoStoresHere category={category} />");
    expect(inicio).toContain("{words.noStores}");
    expect(inicio).toContain("{words.noStoresLine}");
    expect(inicio).toContain("Ver todas as lojas");
  });

  it("o botão dos filtros leva o texto e a categoria para a Buscar (no topo e na faixa)", () => {
    expect(inicio).toContain("...(text.trim() ? { q: text.trim() } : {})");
    expect(inicio).toContain("...(category ? { categoria: category.id } : {})");
    expect(inicio.match(/search=\{toFilters\}/g)).toHaveLength(2);
  });

  it("o sininho fala o plural para o leitor de tela", () => {
    expect(noticesLabel(0)).toBe("Avisos");
    expect(noticesLabel(1)).toBe("Avisos, 1 aviso não lido");
    expect(noticesLabel(3)).toBe("Avisos, 3 avisos não lidos");
    expect(inicio).toContain("aria-label={noticesLabel(unread.length)}");
  });
});

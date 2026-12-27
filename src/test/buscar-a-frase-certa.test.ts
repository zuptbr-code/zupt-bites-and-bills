// Etapa C4 do plano das telas do cliente (docs/plano-cliente.md, 27/12/2026): a Buscar só com uma
// categoria, sem filtro, diz a mesma frase do Início; com filtro ou com texto, continua como antes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const buscar = readFileSync("src/routes/buscar.tsx", "utf8");

describe("Etapa C4: a frase da Buscar", () => {
  it("só com a categoria: a frase do Início (Ainda não há farmácias perto de você.)", () => {
    expect(buscar).toContain("wordsOf(category.id).noStores");
    expect(buscar).toMatch(
      /filters\.length > 0\s*\?\s*`Ainda não há lojas de \$\{category\.name\} com esses filtros\.`/,
    );
  });

  it("com texto e sem categoria, as frases de antes", () => {
    expect(buscar).toContain('`Não achamos lojas nem itens para "${text.trim()}".`');
    expect(buscar).toContain('"Nenhuma loja combina com esses filtros."');
  });
});

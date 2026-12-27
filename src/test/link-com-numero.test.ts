// Plano de polimento, Etapa F1 (docs/plano-polimento.md, 27/12/2026): um link escrito à mão com
// um número ("?q=123") não abre mais a tela de erro.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { linkText } from "@/lib/link-texto";

const search = z.object({ q: linkText, volta: linkText });

describe("Etapa F1: os campos de texto do link", () => {
  it("um texto continua o mesmo texto", () => {
    expect(search.parse({ q: "pizza", volta: "/pedidos" })).toEqual({
      q: "pizza",
      volta: "/pedidos",
    });
  });

  it("um número ou true/false viram o mesmo texto", () => {
    expect(search.parse({ q: 123 })).toEqual({ q: "123" });
    expect(search.parse({ q: true, volta: 5 })).toEqual({ q: "true", volta: "5" });
  });

  it("o que não é texto nem número fica de fora, sem erro", () => {
    for (const value of [null, {}, [], ["a"], { a: 1 }]) {
      expect(search.parse({ q: value }).q).toBeUndefined();
    }
    expect(search.parse({})).toEqual({});
  });

  it("as 13 telas usam a regra, e nenhuma lê o link com z.string() sem ela", () => {
    const files = [
      "admin.entrar.tsx",
      "avisos.tsx",
      "buscar.tsx",
      "enderecos.$id.tsx",
      "enderecos.index.tsx",
      "entrar.tsx",
      "entregador.entrar.tsx",
      "entregador.index.tsx",
      "index.tsx",
      "pagamento.tsx",
      "painel.$slug.tsx",
      "painel.entrar.tsx",
      "rachar.tsx",
    ];
    for (const file of files) {
      const source = readFileSync(`src/routes/${file}`, "utf8");
      expect(source, file).toContain('import { linkText } from "@/lib/link-texto";');
      expect(source, file).not.toContain("z.string().optional()");
    }
    const buscar = readFileSync("src/routes/buscar.tsx", "utf8");
    expect(buscar).toContain("q: linkText,");
    expect(buscar).toContain("todas: linkText,");
  });
});

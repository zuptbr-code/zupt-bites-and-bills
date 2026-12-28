// Plano de polimento, Etapa T3 (docs/plano-polimento.md, 27/12/2026): as outras telas do cliente
// e as telas de Entrar abrem com o desenho da tela enquanto o banco responde.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sketchOf } from "@/lib/esboco";

describe("Etapa T3: o desenho das outras telas", () => {
  it("as telas do cliente com o título e o voltar", () => {
    expect(sketchOf("/pagamento")).toEqual({
      kind: "tela",
      title: "Como vai pagar?",
      back: true,
      nav: null,
    });
    expect(sketchOf("/enderecos/novo")).toMatchObject({ title: "Novo endereço" });
    expect(sketchOf("/enderecos/abc")).toMatchObject({ title: "Editar endereço" });
    expect(sketchOf("/rachar")).toMatchObject({ title: "Rachar a conta" });
    expect(sketchOf("/pedido/1042/avaliar")).toMatchObject({ title: "Avaliar pedido" });
    expect(sketchOf("/pedido/1042/resumo")).toMatchObject({ title: null, back: true });
    expect(sketchOf("/termos/")).toMatchObject({ title: "Termos de uso" });
  });

  it("o Perfil com o menu de baixo", () => {
    expect(sketchOf("/perfil")).toEqual({
      kind: "tela",
      title: "Perfil",
      back: false,
      nav: "perfil",
    });
  });

  it("as telas de Entrar e Criar conta das quatro áreas, com o título de cada uma", () => {
    expect(sketchOf("/entrar")).toMatchObject({ kind: "entrar", title: "Entre para pedir" });
    expect(sketchOf("/criar-conta")).toMatchObject({ kind: "entrar", compact: true });
    expect(sketchOf("/painel/entrar")).toMatchObject({ title: "Painel da loja" });
    expect(sketchOf("/painel/criar-conta")).toMatchObject({ compact: true });
    expect(sketchOf("/entregador/entrar")).toMatchObject({ title: "App do entregador" });
    expect(sketchOf("/entregador/criar-conta")).toMatchObject({ compact: true });
    expect(sketchOf("/admin/entrar")).toMatchObject({ title: "Painel da Zupt" });
    expect(sketchOf("/esqueci-senha")).toMatchObject({ title: "Esqueceu a senha?" });
  });

  it("as telas com o desenho próprio não mudam", () => {
    for (const path of [
      "/",
      "/buscar",
      "/sacola",
      "/pedidos",
      "/pedido/1042",
      "/loja/brasa-do-bairro",
    ]) {
      expect(sketchOf(path)).toBeNull();
    }
  });

  it("o desenho é lido como Carregando e não esconde o Sem internet", () => {
    const sketch = readFileSync("src/components/ScreenSkeleton.tsx", "utf8");
    expect(sketch.match(/<span className="sr-only">Carregando…<\/span>/g)).toHaveLength(2);
    expect(sketch.match(/<div aria-hidden>/g)).toHaveLength(2);
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain("if (sketch) return <ScreenSkeleton sketch={sketch} />;");
    expect(provider).toContain("<NoConnection onRetry={retry} />");
  });
});

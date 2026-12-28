// Plano de polimento, Etapa T4 (docs/plano-polimento.md, 27/12/2026): o Painel da loja, o app do
// entregador e o Painel da Zupt abrem com o desenho da tela enquanto o banco responde.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { sketchOf } from "@/lib/esboco";

describe("Etapa T4: o desenho das outras áreas", () => {
  it("o Painel da loja: as quatro telas do menu e as telas com voltar", () => {
    expect(sketchOf("/painel/brasa-do-bairro")).toEqual({
      kind: "painel",
      title: null,
      tab: "pedidos",
    });
    expect(sketchOf("/painel/brasa-do-bairro/itens")).toMatchObject({ tab: "itens" });
    expect(sketchOf("/painel/brasa-do-bairro/vendas")).toMatchObject({ tab: "vendas" });
    expect(sketchOf("/painel/brasa-do-bairro/dados")).toMatchObject({ tab: "dados" });
    expect(sketchOf("/painel/brasa-do-bairro/horario")).toEqual({
      kind: "painel",
      title: "Horário",
      tab: null,
    });
    expect(sketchOf("/painel")).toMatchObject({ title: "Suas lojas" });
    expect(sketchOf("/painel/conta")).toMatchObject({ title: "Minha conta", tab: null });
    expect(sketchOf("/painel/nova")).toMatchObject({ kind: "painel", tab: null });
  });

  it("o Painel da Zupt com o título de cada tela", () => {
    expect(sketchOf("/admin")).toEqual({ kind: "zupt", title: "Visão geral" });
    expect(sketchOf("/admin/financeiro/comissoes")).toMatchObject({ title: "Comissões" });
    expect(sketchOf("/admin/lojas/brasa-do-bairro")).toMatchObject({ kind: "zupt", title: null });
  });

  it("o app do entregador com o menu de baixo", () => {
    expect(sketchOf("/entregador")).toMatchObject({
      kind: "entregador",
      tab: "entregas",
      back: false,
    });
    expect(sketchOf("/entregador/entrega/1042")).toMatchObject({ tab: "entregas", back: true });
    expect(sketchOf("/entregador/ganhos")).toMatchObject({ title: "Ganhos", tab: "ganhos" });
    expect(sketchOf("/entregador/lojas/procurar")).toMatchObject({ tab: "lojas", back: true });
    expect(sketchOf("/entregador/conta")).toMatchObject({ tab: "conta" });
  });

  it("as telas de Entrar das áreas continuam com o desenho de Entrar", () => {
    for (const path of [
      "/painel/entrar",
      "/painel/criar-conta",
      "/entregador/entrar",
      "/admin/entrar",
    ]) {
      expect(sketchOf(path)?.kind).toBe("entrar");
    }
  });

  it("o desenho é só desenho: sem som, sem aceitar sozinho e sem menu de verdade", () => {
    const sketch = readFileSync("src/components/AreaSkeleton.tsx", "utf8");
    expect(sketch).not.toContain("useApp");
    expect(sketch).not.toContain("<Link");
    expect(sketch).not.toContain("useNewOrderSound");
    expect(sketch.match(/<span className="sr-only">Carregando…<\/span>/g)).toHaveLength(2);
    expect(sketch.match(/<div aria-hidden>/g)).toHaveLength(2);
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain("if (sketch) return <AreaSkeleton sketch={sketch} />;");
  });
});

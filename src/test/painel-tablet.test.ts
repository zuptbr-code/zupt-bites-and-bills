// Plano de polimento, Etapa T7 (docs/plano-polimento.md, 27/12/2026; decisão D3): de 768 px em
// diante, o Painel da loja tem o menu verde do lado, como no computador, e o meio da tela como
// no celular. As quatro colunas dos pedidos continuam começando em 1024 px.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
const panel = read("src/components/Panel.tsx");

describe("Etapa T7: o Painel da loja no tablet em pé", () => {
  it("o menu do lado aparece de 768 px em diante, e o de baixo some", () => {
    expect(panel).toContain('<aside className="fixed inset-y-0 left-0 z-30 hidden w-64 md:block">');
    expect(panel).toContain('<div className="md:pl-64">');
    expect(panel).toMatch(/pb-\[max\(0\.625rem,env\(safe-area-inset-bottom\)\)\] md:hidden"/);
  });

  it("os botões de baixo ficam no meio da parte da tela ao lado do menu", () => {
    const bar = "md:left-[calc(50%+8rem)] md:max-w-[min(480px,calc(100%-16rem))]";
    expect(panel).toContain(bar);
    expect(read("src/routes/painel.$slug_.pedido.$numero.tsx")).toContain(bar);
  });

  it("no computador, igual: o cartão e as quatro colunas em 1024 px", () => {
    expect(panel).toContain('<div className="lg:px-8 lg:py-8">');
    expect(panel).toContain("lg:static lg:max-w-none lg:translate-x-0");
    const orders = read("src/routes/painel.$slug.tsx");
    expect(orders).toContain('<main className="px-5 lg:hidden">');
    expect(orders).toContain('className="hidden gap-4 px-5 pb-4 lg:grid lg:grid-cols-4"');
  });

  it("o desenho de espera do Painel da loja segue o mesmo jeito; o da Zupt não muda", () => {
    const sketch = read("src/components/AreaSkeleton.tsx");
    expect(sketch).toContain('${panel ? "md:flex" : "lg:flex"}');
    expect(sketch).toContain('<div className={panel ? "md:pl-64" : "lg:pl-64"}>');
  });
});

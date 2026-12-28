// Plano de polimento, Etapa T6 (docs/plano-polimento.md, 27/12/2026): no celular e no tablet, cada
// aba vazia do Painel da loja mostra no meio o desenho, a frase de hoje e uma segunda frase, como
// no app do entregador. No computador, as quatro colunas iguais a antes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/routes/painel.$slug.tsx", "utf8");

describe("Etapa T6: o Painel da loja sem pedido", () => {
  it("as frases de hoje continuam letra por letra", () => {
    expect(page).toContain('novos: "Nenhum pedido novo agora.",');
    expect(page).toContain('preparo: "Nenhum pedido em preparo agora.",');
    expect(page).toContain('rua: "Nenhum pedido na rua agora.",');
    expect(page).toContain('concluidos: "Nenhum pedido concluído hoje.",');
  });

  it("cada aba tem o seu ícone e a segunda frase", () => {
    expect(page).toContain(
      'novos: { icon: BellRing, line: "Os pedidos novos aparecem aqui na hora." }',
    );
    expect(page).toContain(
      'preparo: { icon: Clock, line: "Os pedidos que você aceitar ficam aqui." }',
    );
    expect(page).toContain(
      'rua: { icon: Bike, line: "Os pedidos a caminho do cliente ficam aqui." }',
    );
    expect(page).toMatch(
      /concluidos: \{\s*icon: CircleCheck,\s*line: "Os pedidos entregues, recusados e cancelados de hoje ficam aqui\.",?\s*\}/,
    );
  });

  it("o celular e o tablet usam o desenho do app do entregador", () => {
    expect(page).toContain('import { CourierEmpty } from "@/components/Courier";');
    expect(page).toContain("<CourierEmpty icon={emptyLook[tab].icon} text={emptyText[tab]}>");
    const courier = readFileSync("src/components/Courier.tsx", "utf8");
    expect(courier).toContain("rounded-full bg-tint-mint text-brand");
  });

  it("o computador continua com a frase simples em cada coluna", () => {
    expect(page).toContain(
      '<p className="px-1 pb-2 text-[15px] text-muted-foreground">{emptyText[item.id]}</p>',
    );
  });
});

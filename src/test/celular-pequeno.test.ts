// Plano de polimento, Etapa T1 (docs/plano-polimento.md, 27/12/2026): no celular pequeno (320 px)
// nada fica cortado: o preço do "Adicionar", o nome do item na sacola, "Seu último pedido",
// "Entregador da loja" e o campo "Nome do amigo".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa T1: o celular pequeno", () => {
  it("o Adicionar fica mais justo só no celular pequeno, e mais ainda com preço comprido", () => {
    const item = read("src/routes/loja.$slug_.$itemId.tsx");
    expect(item).toContain("const longPrice = priceText.length >= 9;");
    expect(item).toContain("max-[359px]:gap-2 max-[359px]:px-4");
    expect(item).toContain('"max-[359px]:px-3.5 max-[359px]:text-[15px]"');
    expect(item).toContain("max-[359px]:gap-1.5 max-[359px]:text-[14px]");
    expect(item).toContain("<ChangingPrice text={priceText} />");
  });

  it("o nome do item na sacola em até duas linhas", () => {
    expect(read("src/routes/sacola.tsx")).toMatch(
      /<h2 className="line-clamp-2 text-\[17px\] leading-snug font-bold break-words">\s*\{item\.name\}/,
    );
  });

  it('"Seu último pedido" e "Entregador da loja" sem cortar', () => {
    expect(read("src/routes/index.tsx")).toContain(
      '<p className="text-sm text-muted-foreground">Seu último pedido</p>',
    );
    expect(read("src/routes/pedido.$numero.tsx")).toMatch(
      // Etapa 82: the vehicle with the plate can take the place of "Entregador da loja".
      /<p className="text-\[15px\] text-muted-foreground">\s*\{courier\s*\?\s*vehicleText\(courierSeen\?\.details \?\? null\) \|\| "Entregador da loja"/,
    );
  });

  it('o campo "Nome do amigo" em cima do botão, no celular pequeno', () => {
    const split = read("src/routes/rachar.tsx");
    expect(split).toContain('className="mt-4 flex gap-2 max-[389px]:flex-col"');
    expect(split).toContain("max-[389px]:flex-none");
  });
});

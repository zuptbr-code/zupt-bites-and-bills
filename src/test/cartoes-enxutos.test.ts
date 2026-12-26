import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 52 (7.90): cartões mais enxutos com vários pedidos em andamento.
describe("Vários pedidos em andamento mais enxutos (Polimento 52)", () => {
  const screen = readFileSync("src/routes/pedidos.tsx", "utf8");

  it("só com 2 ou mais pedidos em andamento", () => {
    expect(screen).toContain("const compact = active.length >= 2;");
  });

  it("o cartão enxuto: menos espaço, título menor e a barrinha sem os nomes à vista", () => {
    expect(screen).toContain('compact ? "mt-3 px-5 py-4" : "mt-4 p-5"');
    expect(screen).toContain('compact ? "text-[19px]" : "text-[22px]"');
    expect(screen).toContain('<span className={compact ? "sr-only" : undefined}>{name}</span>');
    // O Acompanhar continua do tamanho de um dedo.
    expect(screen).toContain('compact ? "h-11" : "h-[46px]"');
  });

  it("com 1 pedido só, o cartão continua como antes", () => {
    expect(screen).toContain('compact ? "pb-3.5" : "pt-1 pb-5"');
    expect(screen).toContain('compact ? "mt-0.5 text-[14px]" : "mt-1 text-[15px]"');
  });
});

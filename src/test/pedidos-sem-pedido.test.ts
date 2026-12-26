import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 49 (7.87): sem pedidos, uma tela simpática.
describe("Sem pedidos, uma tela simpática (Polimento 49)", () => {
  const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
  const empty = screen.slice(
    screen.indexOf("sorted.length === 0 ?"),
    screen.indexOf("Anteriores</h2>"),
  );

  it("a conta sem nenhum pedido vê o desenho, o texto e o botão Ver lojas, para o Início", () => {
    expect(empty).toContain('data-sem-pedidos=""');
    expect(empty).toContain("<ReceiptText");
    expect(empty).toContain("Você ainda não fez nenhum pedido");
    expect(empty).toMatch(/<Link\s+to="\/"[\s\S]*?Ver lojas/);
    expect(empty).toContain("motion-reduce:animate-none");
  });

  it("com algum pedido, a lista continua como antes", () => {
    expect(screen.indexOf("sorted.length === 0 ?")).toBeLessThan(screen.indexOf("Anteriores</h2>"));
    expect(screen).toContain("{active.map((current) => {");
    expect(screen).toContain("Repetir");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 57 (7.96): na sacola, sem endereço, um aviso claro acima do botão do pedido.
describe("Aviso claro de endereço na sacola (Polimento 57)", () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");
  const start = screen.indexOf('data-falta-endereco=""');
  const box = screen.slice(start, screen.indexOf("</div>", start));

  it("só aparece sem endereço, quando nada mais impede o pedido", () => {
    expect(screen).toContain(
      // Polimento 64: the store that blocked the account also stops the notice.
      // Polimento 67: picking up at the store needs no address.
      "!belowMinimum &&\n    !address &&\n    !pickup;",
    );
    expect(screen.slice(start - 200, start)).toContain("{needsAddress && (");
  });

  it("a página deixa espaço para o aviso, sem cobrir o fim da sacola", () => {
    // Etapa 112: also for "Escolha a cidade do endereço", the same notice with a button.
    expect(screen).toContain(
      '${needsAddress || cityAddress?.kind === "sem-cidade" ? "pb-52" : "pb-32"}',
    );
  });

  it("a frase fica mais forte, num fundo rosa, e continua sendo lida", () => {
    expect(box).toContain("bg-tint-pink");
    expect(box).toContain(
      '<p role="status" className="min-w-0 flex-1 text-sm leading-snug font-semibold">',
    );
    expect(box).toContain("Escolha o endereço de entrega para fazer o pedido.");
  });

  it('o botão "Escolher o endereço" abre "Onde entregar?", voltando para a sacola', () => {
    expect(box).toContain("Escolher o endereço");
    expect(box).toContain('to="/enderecos"');
    expect(box).toContain('search={{ de: "sacola" }}');
    expect(box).toContain("flex h-11 shrink-0");
  });
});

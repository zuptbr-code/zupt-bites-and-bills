import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 58 (7.97): na sacola, sem endereço, tocar em "Fazer pedido" explica o que falta.
describe("O botão do pedido explica quando falta o endereço (Polimento 58)", () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");
  const start = screen.indexOf("data-pede-endereco=");
  const button = screen.slice(start - 600, screen.indexOf("</button>", start));

  it("sem endereço, o botão continua com cara de apagado, mas pode ser tocado", () => {
    expect(button).toMatch(
      // Polimento 64: the store that blocked the account also stops the button (Etapa 112: and
      // the cities, on the next line).
      /placing \|\|\s*closed \|\|\s*refused \|\|\s*blocked\.length > 0 \|\|\s*!!notAccepted \|\|\s*belowMinimum/,
    );
    expect(button).toContain("aria-disabled={needsAddress || undefined}");
    expect(button).toContain(
      'needsAddress ? "bg-muted text-muted-foreground" : "bg-primary text-primary-foreground"',
    );
  });

  it('o toque avisa que falta o endereço e abre "Onde entregar?", antes de qualquer outra coisa', () => {
    const click = button.slice(button.indexOf("onClick={async () => {"));
    expect(click.indexOf("if (!address) {")).toBeLessThan(click.indexOf("if (!signedIn) {"));
    expect(click).toContain('"Falta o endereço de entrega"');
    expect(click).toContain('void navigate({ to: "/enderecos", search: { de: "sacola" } });');
  });
});

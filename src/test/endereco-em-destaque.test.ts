import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 56 (7.95): na sacola, sem endereço, a linha do endereço fica em destaque.
describe("Endereço em destaque na sacola (Polimento 56)", () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");
  const start = screen.indexOf('data-sem-endereco={address ? undefined : ""}');
  const row = screen.slice(start, screen.indexOf("</Link>", start));

  it("sem endereço, a linha fica rosa", () => {
    expect(start).toBeGreaterThan(-1);
    expect(row).toContain('address ? "" : "-mx-3 rounded-[18px] bg-tint-pink p-3"');
  });

  it('o botão diz "Adicionar endereço", grande, e leva para "Onde entregar?"', () => {
    expect(row).toContain('{address ? "Trocar" : "Adicionar endereço"}');
    expect(row).toContain("col-span-full flex h-11");
    expect(row).toContain('to="/enderecos"');
    expect(row).toContain('search={{ de: "sacola" }}');
  });

  it("com endereço, continua como antes", () => {
    expect(row).toContain('aria-label={address ? "Trocar o endereço" : undefined}');
    expect(row).toContain(
      '"flex h-11 items-center px-1 text-[15px] font-semibold text-secondary-foreground"',
    );
    expect(row).toContain('"bg-tint-mint text-brand"');
  });
});

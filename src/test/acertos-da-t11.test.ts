// Acertos da Etapa T11 do plano de polimento (pedido do dono em 28/12/2026: "Sim, pode arrumar as
// duas no automático"). Nenhuma cor nova: só as que o app já usa.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { waitingLabel } from "@/lib/orders";

describe("Acertos da Etapa T11", () => {
  it("o aviso 'Cliente esperando' do Painel usa o rosa dos outros avisos rosa, fácil de ler", () => {
    const panel = readFileSync("src/routes/painel.$slug.tsx", "utf8");
    expect(panel).toContain(
      '<span className="inline-flex h-7 items-center rounded-full bg-tint-pink px-3 text-sm font-semibold text-secondary-foreground">\n              {waitingLabel(waiting)}',
    );
    expect(panel).not.toMatch(/bg-tint-pink[^"]*text-destructive/);
    expect(waitingLabel(75)).toBe("Cliente esperando há mais de 1 hora");
    expect(waitingLabel(12)).toBe("Cliente esperando há 12 min");
  });

  it("no Perfil, o número do celular fica inteiro na mesma linha", () => {
    const profile = readFileSync("src/routes/perfil.tsx", "utf8");
    expect(profile).toContain(
      'Dos seus pedidos, no <span className="whitespace-nowrap">{profile.phone}</span>',
    );
  });

  it("as cores do app não mudaram", () => {
    const css = readFileSync("src/styles.css", "utf8");
    expect(css).toContain("--secondary-foreground: oklch(0.4918 0.1904 5.15);");
    expect(css).toContain("--tint-pink: oklch(0.9436 0.0322 353.31);");
    expect(css).toContain("--destructive: oklch(0.577 0.245 27.325);");
  });
});

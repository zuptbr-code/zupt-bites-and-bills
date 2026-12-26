import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { CARD_STEPS, cardStep } from "@/lib/etapas-do-cartao";
import { activeStatuses } from "@/lib/orders";

// Polimento 50 (7.88): o cartão em andamento mostra a etapa.
describe("O cartão em andamento mostra a etapa (Polimento 50)", () => {
  it("cinco etapas, na ordem do pedido", () => {
    expect([...CARD_STEPS]).toEqual(["Enviado", "Aceito", "Preparo", "Saiu", "Chegou"]);
  });

  it("cada situação em andamento cai na sua etapa; Pronto para retirar ainda é o Preparo", () => {
    expect(activeStatuses.map((status) => [status, cardStep(status)])).toEqual([
      ["aguardando", 0],
      ["aceito", 1],
      ["preparando", 2],
      ["pronto", 2],
      ["saiu", 3],
      ["chegou", 4],
    ]);
  });

  it("a barrinha fica no lugar do Z parado, com a etapa atual marcada para o leitor de tela", () => {
    const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
    const card = screen.slice(screen.indexOf("{active.map("), screen.indexOf("Acompanhar"));
    expect(card).not.toContain("<ZMark");
    expect(card).toContain('aria-label="Etapas do pedido"');
    expect(card).toContain('"aria-current": "step"');
    expect(card).toContain('index <= at ? "bg-brand-pink" : "bg-brand-mid"');
  });
});

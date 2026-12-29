import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TERMS_VERSION } from "@/lib/account";

// Polimento 60 (7.102): os Termos dizem com todas as letras quem responde pelo entregador.
describe("Termos de uso mais claros sobre os entregadores (Polimento 60)", () => {
  const terms = readFileSync("src/routes/termos.tsx", "utf8");
  const couriers = terms.slice(
    terms.indexOf('title: "Entregadores"'),
    terms.indexOf('title: "Avisos pelo WhatsApp"'),
  );

  it('a parte "Entregadores" traz a frase do plano, palavra por palavra', () => {
    expect(couriers).toContain(
      '"A loja escolhe e convida os seus entregadores e é a única responsável por conhecê-los e conferir quem são. A Zupz não confere documentos nem responde pelos entregadores."',
    );
  });

  it("o texto que já estava continua igual, antes da frase nova", () => {
    const old = couriers.indexOf(
      "O entregador combina o trabalho e o pagamento direto com cada loja.",
    );
    expect(old).toBeGreaterThan(-1);
    expect(old).toBeLessThan(couriers.indexOf("A loja escolhe e convida"));
  });

  it("a versão dos textos subiu, para o aceite novo ficar guardado com ela", () => {
    expect(TERMS_VERSION >= "2026-12-26").toBe(true);
  });
});

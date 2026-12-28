// Plano de polimento, Etapa T10 (docs/plano-polimento.md, 27/12/2026; decisão D2, opção b):
// enquanto o WhatsApp está desligado no app, o Perfil diz que os avisos começam em breve.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { WHATSAPP_ON } from "@/lib/whatsapp";

const profile = readFileSync("src/routes/perfil.tsx", "utf8");

describe("Etapa T10: Avisos pelo WhatsApp enquanto o WhatsApp está desligado", () => {
  it("a frase aparece só com o WhatsApp desligado e some sozinha quando ligar", () => {
    expect(WHATSAPP_ON).toBe(false);
    expect(profile).toMatch(
      /\{!WHATSAPP_ON && \(\s*<span[^>]*>\s*Os avisos pelo WhatsApp começam em breve\.\s*<\/span>\s*\)\}/,
    );
  });

  it("o interruptor continua e guarda a escolha, com a linha do celular", () => {
    expect(profile).toContain(
      'Dos seus pedidos, no <span className="whitespace-nowrap">{profile.phone}</span>',
    );
    expect(profile).toMatch(
      /<OnOff\s+on=\{customerWhatsapp\}\s+label="Avisos pelo WhatsApp"\s+onChange=\{setCustomerWhatsapp\}/,
    );
  });
});

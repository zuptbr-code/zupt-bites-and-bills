// Etapa 87 do plano da Vercel (docs/plano-vercel.md, 29/12/2026): o endereço da Vercel usa o
// banco de verdade, com a caixinha "Não sou um robô"; os links e QR codes continuam com o
// endereço do Lovable (decisão D4); as prévias continuam no banco de teste.
import { describe, expect, it } from "vitest";

import { BANCO_DE_TESTE, BANCO_DE_VERDADE, bancoFor } from "@/lib/bancos";
import { SITE } from "@/lib/head";
import { bancoOfHosts } from "@/lib/link-da-loja";
import { ROBOT_CHECK, robotHostOn } from "@/lib/robots";

const lovable = "zupt-bites-and-bills.lovable.app";
const vercel = "zupt-bites-and-bills.vercel.app";

describe("Etapa 87: o endereço da Vercel", () => {
  it("os dois endereços publicados usam o banco de verdade", () => {
    expect(bancoFor(lovable)).toBe(BANCO_DE_VERDADE);
    expect(bancoFor(vercel)).toBe(BANCO_DE_VERDADE);
    expect(bancoFor(" ZUPT-BITES-AND-BILLS.VERCEL.APP ")).toBe(BANCO_DE_VERDADE);
  });

  it("a página da loja, no servidor, também", () => {
    expect(bancoOfHosts([vercel])).toBe(BANCO_DE_VERDADE);
    expect(bancoOfHosts([`${vercel}:443`])).toBe(BANCO_DE_VERDADE);
  });

  it("as prévias da Vercel e do Lovable e o computador continuam no banco de teste", () => {
    for (const outro of [
      "zupt-bites-and-bills-git-main-zuptbr-code.vercel.app",
      "zupt-bites-and-bills-a1b2c3d4e-zuptbr-code.vercel.app",
      "zupt-bites-and-bills.vercel.app.outro.com",
      "outro-zupt-bites-and-bills.vercel.app",
      "id-preview--1234.lovable.app",
      "localhost",
      "127.0.0.1",
    ]) {
      expect(bancoFor(outro), outro).toBe(BANCO_DE_TESTE);
    }
  });

  it("a caixinha Não sou um robô aparece nos dois endereços, e não na prévia da Vercel", () => {
    expect(robotHostOn(ROBOT_CHECK, lovable)).toBe(true);
    expect(robotHostOn(ROBOT_CHECK, vercel)).toBe(true);
    expect(robotHostOn(ROBOT_CHECK, "zupt-bites-and-bills-git-main-zuptbr-code.vercel.app")).toBe(
      false,
    );
  });

  // Etapa 105 do plano final: desde 31/12/2026, por ordem do dono, a prévia do link e os links
  // e QR codes das lojas usam o domínio zupz.com.br, em qualquer endereço publicado.
  it("a prévia do link (foto e título) usa o domínio desde a Etapa 105 (antes, o Lovable, decisão D4)", () => {
    expect(SITE).toBe("https://zupz.com.br");
    expect(SITE).not.toBe(`https://${lovable}`);
  });
});

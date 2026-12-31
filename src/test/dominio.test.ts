// Etapa 90 do plano do domínio (docs/plano-dominio.md, 29/12/2026): o domínio do dono, com e sem
// www, usa o banco de verdade, com a caixinha "Não sou um robô". Endereços parecidos, os
// subdomínios que o app não usa (decisão DZ2) e as prévias continuam no banco de teste. O primeiro
// da lista (a prévia do link) continua o do Lovable até a Etapa 94, quando o dono mandar.
import { describe, expect, it } from "vitest";

import { BANCO_DE_TESTE, BANCO_DE_VERDADE, PUBLISHED_HOSTS, bancoFor } from "@/lib/bancos";
import { SITE } from "@/lib/head";
import { bancoOfHosts } from "@/lib/link-da-loja";
import { ROBOT_CHECK, robotHostOn } from "@/lib/robots";

const dominio = "zupz.com.br";
const www = "www.zupz.com.br";

describe("Etapa 90: o domínio do dono", () => {
  it("o domínio, com e sem www, usa o banco de verdade", () => {
    expect(bancoFor(dominio)).toBe(BANCO_DE_VERDADE);
    expect(bancoFor(www)).toBe(BANCO_DE_VERDADE);
    expect(bancoFor(" ZUPZ.COM.BR ")).toBe(BANCO_DE_VERDADE);
    expect(bancoFor("WWW.Zupz.Com.Br")).toBe(BANCO_DE_VERDADE);
  });

  it("a página da loja, no servidor, também", () => {
    expect(bancoOfHosts([dominio])).toBe(BANCO_DE_VERDADE);
    expect(bancoOfHosts([`${www}:443`])).toBe(BANCO_DE_VERDADE);
    expect(bancoOfHosts([null, ` ${dominio} `])).toBe(BANCO_DE_VERDADE);
  });

  it("endereços parecidos e os subdomínios que o app não usa continuam no banco de teste", () => {
    for (const outro of [
      "zupz.com.br.outro.com",
      "outrozupz.com.br",
      "outro-zupz.com.br",
      "zupz.com",
      "zupz.br",
      "zupt.com.br",
      "www.zupt.com.br",
      "loja.zupz.com.br",
      "entregador.zupz.com.br",
      "admin.zupz.com.br",
      "www.www.zupz.com.br",
      "zupz.com.br.vercel.app",
    ]) {
      expect(bancoFor(outro), outro).toBe(BANCO_DE_TESTE);
      expect(bancoOfHosts([outro]), outro).toBe(BANCO_DE_TESTE);
    }
  });

  it("as prévias e o computador de testes continuam no banco de teste", () => {
    for (const outro of [
      "zupt-bites-and-bills-git-main-zuptbr-code.vercel.app",
      "id-preview--1234.lovable.app",
      "localhost",
      "127.0.0.1",
    ]) {
      expect(bancoFor(outro), outro).toBe(BANCO_DE_TESTE);
    }
  });

  it("a caixinha Não sou um robô aparece no domínio, com e sem www, e não nos subdomínios", () => {
    expect(robotHostOn(ROBOT_CHECK, dominio)).toBe(true);
    expect(robotHostOn(ROBOT_CHECK, www)).toBe(true);
    expect(robotHostOn(ROBOT_CHECK, "loja.zupz.com.br")).toBe(false);
    expect(robotHostOn(ROBOT_CHECK, "zupz.com.br.outro.com")).toBe(false);
  });

  it("cada endereço publicado tem a caixinha, para ninguém ficar sem poder entrar", () => {
    for (const host of PUBLISHED_HOSTS) {
      expect(robotHostOn(ROBOT_CHECK, host), host).toBe(true);
    }
  });

  it("os endereços de antes continuam na lista; desde a Etapa 105, o primeiro é o domínio", () => {
    expect(PUBLISHED_HOSTS).toContain("zupt-bites-and-bills.lovable.app");
    expect(PUBLISHED_HOSTS).toContain("zupt-bites-and-bills.vercel.app");
    expect(PUBLISHED_HOSTS[0]).toBe(dominio);
    expect(SITE).toBe("https://zupz.com.br");
  });
});

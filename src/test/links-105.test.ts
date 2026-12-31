// Etapa 105 do plano final (a Etapa 94 do plano do domínio; o dono, em 31/12/2026: "Sim faz"): os
// links e os QR codes das lojas com zupz.com.br, em qualquer endereço publicado. Os endereços de
// antes continuam funcionando, com o banco de verdade.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import {
  BANCO_DE_TESTE,
  BANCO_DE_VERDADE,
  PUBLISHED_HOSTS,
  bancoFor,
  linkOrigin,
} from "@/lib/bancos";
import { storeLink } from "@/lib/catalog";
import { SITE, ZUPT_LINK_IMAGE, wholeAddress } from "@/lib/head";

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const ANTES = [
  "zupt-bites-and-bills.lovable.app",
  "zupt-bites-and-bills.vercel.app",
  "zupz.com.br",
  "www.zupz.com.br",
];

describe("o começo dos links (Etapa 105)", () => {
  it("em qualquer endereço publicado, é o domínio", () => {
    for (const host of PUBLISHED_HOSTS) {
      expect(linkOrigin(`https://${host}`), host).toBe("https://zupz.com.br");
    }
    expect(linkOrigin("https://ZUPZ.com.br")).toBe("https://zupz.com.br");
    expect(linkOrigin("https://zupt-bites-and-bills.lovable.app/")).toBe("https://zupz.com.br");
  });

  it("no computador de testes e nas prévias, continua o próprio endereço", () => {
    for (const origin of [
      "http://127.0.0.1:8091",
      "http://localhost:8080",
      "https://id-preview--1234.lovable.app",
      "https://zupt-bites-and-bills-git-etapa-105-zupt.vercel.app",
      "https://loja.zupz.com.br",
      "https://zupz.com.br.outro.com",
      "zupz.com.br",
      "",
    ]) {
      expect(linkOrigin(origin), origin).toBe(origin);
    }
  });
});

describe("o link da loja e o QR code do cartaz (Etapa 105)", () => {
  it("saem com o domínio, no domínio, na Vercel e no Lovable", () => {
    for (const host of ANTES) {
      expect(storeLink(`https://${host}`, "brasa-do-bairro"), host).toBe(
        "https://zupz.com.br/loja/brasa-do-bairro",
      );
    }
  });

  it("no computador de testes, com o próprio endereço", () => {
    expect(storeLink("http://127.0.0.1:8091/", "brasa-do-bairro")).toBe(
      "http://127.0.0.1:8091/loja/brasa-do-bairro",
    );
  });

  it("Compartilhar, Dados da loja e os dois cartazes usam a mesma regra", () => {
    for (const path of [
      "src/components/useShareStore.ts",
      "src/routes/painel.$slug_.dados.tsx",
      "src/routes/painel.$slug_.cartaz.tsx",
      "src/routes/admin.lojas_.$loja_.cartaz.tsx",
    ]) {
      expect(read(path), path).toContain("storeLink(window.location.origin, store.slug)");
    }
  });
});

describe("a prévia do link e os endereços de antes (Etapa 105)", () => {
  it("a foto do link sai do domínio", () => {
    expect(SITE).toBe("https://zupz.com.br");
    expect(ZUPT_LINK_IMAGE.url).toBe("https://zupz.com.br/zupz-link.png");
    expect(wholeAddress("/fotos/hamburguer.jpg")).toBe("https://zupz.com.br/fotos/hamburguer.jpg");
  });

  it("os endereços de antes continuam com o banco de verdade, e as prévias com o de teste", () => {
    expect([...PUBLISHED_HOSTS].sort()).toEqual([...ANTES].sort());
    for (const host of ANTES) expect(bancoFor(host), host).toBe(BANCO_DE_VERDADE);
    expect(bancoFor("id-preview--1234.lovable.app")).toBe(BANCO_DE_TESTE);
    expect(bancoFor("127.0.0.1")).toBe(BANCO_DE_TESTE);
  });
});

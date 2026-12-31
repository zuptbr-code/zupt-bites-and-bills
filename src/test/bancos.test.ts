import { describe, expect, it } from "vitest";

import { isOwnerEmail, OWNER_EMAIL } from "@/lib/admin";
import {
  BANCO_DE_TESTE,
  BANCO_DE_VERDADE,
  bancoFor,
  bancoUrl,
  currentBanco,
  PUBLISHED_HOSTS,
  sessionKeyOf,
  stateKeyOf,
  type Banco,
} from "@/lib/bancos";
import { PUSH_PUBLIC_KEY } from "@/lib/push";
import { loadSaved, saveSaved, STATE_KEY, type KeyStore } from "@/lib/storage";

// Um banco de verdade só para o teste (o de verdade nasce na Etapa F3).
const verdade: Banco = {
  kind: "verdade",
  project: "projetodeverdade000",
  publishableKey: "sb_publishable_exemplo",
  pushPublicKey: "BExemplo",
  ownerEmail: "Dono@Zupt.Exemplo ",
  devicePrefix: "zupt:verdade",
};
const publicado = "zupt-bites-and-bills.lovable.app";

describe("os dois bancos pelo endereço (Etapa F1)", () => {
  it("o endereço publicado é o do app no Lovable (e também o da Vercel, desde a Etapa 87, e o domínio do dono, desde a Etapa 90, o primeiro desde a Etapa 105)", () => {
    expect(PUBLISHED_HOSTS).toEqual([
      "zupz.com.br",
      "www.zupz.com.br",
      publicado,
      "zupt-bites-and-bills.vercel.app",
    ]);
  });

  it("sem o banco de verdade, todos os endereços usam o de teste", () => {
    expect(bancoFor(publicado, null)).toBe(BANCO_DE_TESTE);
    expect(bancoFor("localhost", null)).toBe(BANCO_DE_TESTE);
  });

  it("o banco de verdade montado na Etapa F3 vale só no endereço publicado", () => {
    expect(BANCO_DE_VERDADE).toEqual({
      kind: "verdade",
      project: "yihzxcrwzivmagmhvxpx",
      publishableKey: "sb_publishable_ojA5Mgpna4LjWh7QEJiHKA_dVxFXCC5",
      pushPublicKey:
        "BLmxUfB67bb2C-TV92ZI_oW5Bt2GG3_KOaQedLNcPXAc_hkklDdw2XqTvHP63oMmjxGXUKIu3eGU7wJeemx40Oo",
      ownerEmail: "zupt.br@gmail.com",
      devicePrefix: "zupt:verdade",
    });
    expect(bancoFor(publicado)).toBe(BANCO_DE_VERDADE);
    expect(bancoFor("id-preview--1234.lovable.app")).toBe(BANCO_DE_TESTE);
    expect(bancoFor("localhost")).toBe(BANCO_DE_TESTE);
    // Nos testes (jsdom, "localhost"), o banco é sempre o de teste.
    expect(currentBanco()).toBe(BANCO_DE_TESTE);
  });

  it("com o banco de verdade, só o endereço publicado usa ele", () => {
    expect(bancoFor(publicado, verdade)).toBe(verdade);
    expect(bancoFor(" ZUPT-BITES-AND-BILLS.LOVABLE.APP ", verdade)).toBe(verdade);
    for (const outro of [
      "id-preview--1234.lovable.app",
      "zupt-bites-and-bills.lovableproject.com",
      "localhost",
      "127.0.0.1",
      "",
    ]) {
      expect(bancoFor(outro, verdade)).toBe(BANCO_DE_TESTE);
    }
    expect(bancoFor(null, verdade)).toBe(BANCO_DE_TESTE);
    expect(bancoFor(undefined, verdade)).toBe(BANCO_DE_TESTE);
  });

  it("cada banco guarda as entradas e o estado com nomes próprios no aparelho", () => {
    // O banco de teste continua com os nomes de antes: quem já entrou continua dentro.
    expect(sessionKeyOf(BANCO_DE_TESTE, "cliente")).toBe("zupt:sessao:cliente");
    expect(sessionKeyOf(BANCO_DE_TESTE, "senha")).toBe("zupt:sessao:senha");
    expect(stateKeyOf(BANCO_DE_TESTE)).toBe(STATE_KEY);
    expect(STATE_KEY).toBe("zupt:estado");
    expect(sessionKeyOf(verdade, "cliente")).not.toBe(sessionKeyOf(BANCO_DE_TESTE, "cliente"));
    expect(stateKeyOf(verdade)).not.toBe(stateKeyOf(BANCO_DE_TESTE));
  });

  it("o endereço, a chave pública e a chave dos avisos de cada banco", () => {
    expect(bancoUrl(verdade)).toBe("https://projetodeverdade000.supabase.co");
    expect(PUSH_PUBLIC_KEY).toBe(BANCO_DE_TESTE.pushPublicKey);
  });

  it("o e-mail do dono é o do banco aberto", () => {
    expect(OWNER_EMAIL).toBe("dono@exemplo.com");
    expect(isOwnerEmail(" DONO@exemplo.com ")).toBe(true);
    expect(isOwnerEmail("dono@zupt.exemplo", verdade.ownerEmail)).toBe(true);
    expect(isOwnerEmail(OWNER_EMAIL, verdade.ownerEmail)).toBe(false);
  });

  it("nenhum banco tem chave secreta", () => {
    for (const banco of [BANCO_DE_TESTE, BANCO_DE_VERDADE].filter(Boolean) as Banco[]) {
      expect(banco.publishableKey).not.toMatch(/secret|service_role/);
    }
  });

  it("o estado de um banco não aparece no outro", () => {
    const kept = new Map<string, string>();
    const device: KeyStore = {
      getItem: (key) => kept.get(key) ?? null,
      setItem: (key, value) => void kept.set(key, value),
      removeItem: (key) => void kept.delete(key),
    };
    expect(saveSaved(device, { cart: "teste" })).toBe(true);
    expect(loadSaved(device, null, stateKeyOf(verdade))).toBeNull();
    expect(saveSaved(device, { cart: "verdade" }, stateKeyOf(verdade))).toBe(true);
    expect(loadSaved(device, null)).toBe('{"cart":"teste"}');
    expect(loadSaved(device, null, stateKeyOf(verdade))).toBe('{"cart":"verdade"}');
  });
});

import { describe, expect, it } from "vitest";

import {
  NOT_OWNER,
  OWNER_EMAIL_TAKEN,
  STORE_EMAIL_TAKEN,
  STORE_EMAIL_TAKEN_SIGN_UP,
  accountsAfterAreas,
  hasStoreAccount,
  ownerEmailError,
  panelReturn,
  saveStoreAccount,
  signInEmailError,
  storeAccountErrors,
  storeProfileAfterSignIn,
  storesOfAccount,
} from "@/lib/account";
import { createStore, sampleCatalog, type PlaceForm, type StoreForm } from "@/lib/catalog";
import { STORE_ACCOUNT_EMAIL, customer, storeAccount } from "@/lib/sample-data";

const form: StoreForm = {
  name: "Conta",
  kind: "Pizza",
  category: "comida",
  minutes: "45",
  delivery: "500",
  minimum: "",
};
const place: PlaceForm = {
  street: "Rua Nova",
  number: "12",
  complement: "",
  district: "Centro",
  city: "Pouso Alegre",
  // Etapa 111: a cidade escolhida na lista, com o número do IBGE.
  cityCode: 3152501,
  phone: "35999990000",
};
const novo = { name: "Ana", phone: "(35) 97777-0000", email: "ana@exemplo.com" };

describe("três áreas separadas (fonte da verdade, seção 14.8)", () => {
  it("o lojista de exemplo é dono das 5 lojas de exemplo (a farmácia e o pet shop desde a Etapa C1)", () => {
    expect(storeAccount).toEqual({
      name: "Paulo",
      phone: "(35) 98888-0000",
      email: "loja@exemplo.com",
    });
    expect(sampleCatalog.stores.every((s) => s.ownerEmail === STORE_ACCOUNT_EMAIL)).toBe(true);
    expect(storesOfAccount(sampleCatalog, " Loja@Exemplo.com ")).toHaveLength(5);
    expect(storesOfAccount(sampleCatalog, "ana@exemplo.com")).toHaveLength(0);
    expect(hasStoreAccount(sampleCatalog, STORE_ACCOUNT_EMAIL)).toBe(true);
    expect(hasStoreAccount(sampleCatalog, "ana@exemplo.com")).toBe(false);
  });

  it("o e-mail do dono só entra no Painel da Zupz", () => {
    expect(signInEmailError("dono@exemplo.com")).toBe(OWNER_EMAIL_TAKEN);
    expect(signInEmailError("marina@exemplo.com")).toBeNull();
    expect(signInEmailError("marina")).not.toBeNull();
    expect(ownerEmailError(" Dono@Exemplo.com ")).toBeNull();
    expect(ownerEmailError("loja@exemplo.com")).toBe(NOT_OWNER);
    expect(ownerEmailError("dono")).not.toBe(NOT_OWNER);
    expect(OWNER_EMAIL_TAKEN).toBe("Este e-mail é do Painel da Zupz.");
    expect(NOT_OWNER).toBe("Este e-mail não tem acesso ao Painel da Zupz.");
  });

  it("Criar conta de loja e Minha conta não pegam e-mail de outra conta", () => {
    expect(storeAccountErrors(novo, sampleCatalog)).toEqual({});
    expect(storeAccountErrors({ ...novo, email: "loja@exemplo.com" }, sampleCatalog).email).toBe(
      STORE_EMAIL_TAKEN_SIGN_UP,
    );
    expect(storeAccountErrors({ ...novo, email: "dono@exemplo.com" }, sampleCatalog).email).toBe(
      OWNER_EMAIL_TAKEN,
    );
    expect(storeAccountErrors({ ...novo, name: "" }, sampleCatalog).name).toBeTruthy();
    // Minha conta: the account's own e-mail is fine; another account's is not.
    expect(storeAccountErrors(storeAccount, sampleCatalog, STORE_ACCOUNT_EMAIL)).toEqual({});
    expect(
      storeAccountErrors({ ...novo, email: "loja@exemplo.com" }, sampleCatalog, novo.email).email,
    ).toBe(STORE_EMAIL_TAKEN);
    expect(STORE_EMAIL_TAKEN_SIGN_UP).toBe("Este e-mail já tem conta. Toque em Entrar.");
  });

  it("Entrar (loja) volta a mesma conta ou usa os dados de exemplo", () => {
    const ana = { ...novo };
    expect(storeProfileAfterSignIn(ana, " ANA@exemplo.com ")).toEqual(ana);
    expect(storeProfileAfterSignIn(ana, "outra@exemplo.com")).toEqual({
      ...storeAccount,
      email: "outra@exemplo.com",
    });
  });

  it("trocar o e-mail em Minha conta leva as lojas junto", () => {
    const saved = saveStoreAccount(sampleCatalog, storeAccount, {
      ...storeAccount,
      email: " Paulo@Exemplo.com ",
    });
    expect(saved.profile.email).toBe("paulo@exemplo.com");
    expect(storesOfAccount(saved.catalog, "paulo@exemplo.com")).toHaveLength(5);
    expect(storesOfAccount(saved.catalog, STORE_ACCOUNT_EMAIL)).toHaveLength(0);
  });

  it("loja nova é da conta de loja que cadastrou", () => {
    const made = createStore(sampleCatalog, form, place, " Ana@Exemplo.com ")!;
    expect(storesOfAccount(made.catalog, "ana@exemplo.com").map((s) => s.slug)).toEqual([
      made.slug,
    ]);
    // "conta", "entrar", "criar-conta" and "nova" are addresses of the Painel da loja.
    expect(made.slug).toBe("conta-2");
    for (const name of ["Entrar", "Criar conta", "Nova"]) {
      const other = createStore(sampleCatalog, { ...form, name }, place, "ana@exemplo.com")!;
      expect(other.slug).toMatch(/-2$/);
    }
  });

  it("o dono que estava no app vai para o Painel da Zupz e o app volta para a Marina", () => {
    const dono = { name: "Dono", phone: "", email: "dono@exemplo.com" };
    expect(accountsAfterAreas(dono, true, undefined)).toEqual({
      profile: customer,
      signedIn: true,
      ownerSignedIn: true,
    });
    expect(accountsAfterAreas(dono, false, undefined)).toEqual({
      profile: customer,
      signedIn: true,
      ownerSignedIn: false,
    });
    expect(accountsAfterAreas(customer, false, undefined)).toEqual({
      profile: customer,
      signedIn: false,
      ownerSignedIn: false,
    });
    expect(accountsAfterAreas(customer, true, true).ownerSignedIn).toBe(true);
  });

  it("depois de entrar, volta só para uma tela da mesma área", () => {
    expect(panelReturn(undefined, "/painel")).toBe("/painel");
    expect(panelReturn("/painel/brasa-do-bairro/itens", "/painel")).toBe(
      "/painel/brasa-do-bairro/itens",
    );
    expect(panelReturn("/painel/entrar", "/painel")).toBe("/painel");
    expect(panelReturn("/admin/lojas", "/painel")).toBe("/painel");
    expect(panelReturn("//site.com/admin", "/admin")).toBe("/admin");
    expect(panelReturn("/admin/pedidos?filtro=hoje", "/admin")).toBe("/admin/pedidos?filtro=hoje");
    expect(panelReturn("/administrar", "/admin")).toBe("/admin");
    expect(panelReturn("/entregador/lojas", "/entregador")).toBe("/entregador/lojas");
    expect(panelReturn("/entregador/entrar", "/entregador")).toBe("/entregador");
    expect(panelReturn("/painel", "/entregador")).toBe("/entregador");
  });
});

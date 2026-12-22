import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  ACCOUNT_EXISTS,
  NO_CONNECTION,
  TOO_MANY,
  WRONG_LOGIN,
  addressRows,
  addressesOfRows,
  authMessage,
  isGoogleReturn,
  isPasswordLink,
  profileOfRow,
} from "@/lib/auth";
import { enterCourierAccount } from "@/lib/courier";
import { sampleAddresses, sampleCourierState } from "@/lib/sample-data";
import { TEST_PASSWORD, exampleAccounts, seedSql } from "@/lib/test-seed";

describe("Etapa 49: contas de verdade", () => {
  it("diz em palavras simples por que não entrou", () => {
    expect(authMessage(null)).toBeNull();
    expect(authMessage({ code: "invalid_credentials", message: "Invalid login credentials" })).toBe(
      WRONG_LOGIN,
    );
    expect(authMessage({ code: "user_already_exists", message: "User already registered" })).toBe(
      ACCOUNT_EXISTS,
    );
    expect(authMessage({ status: 429, message: "rate limit" })).toBe(TOO_MANY);
    expect(authMessage({ message: "Failed to fetch" })).toBe(NO_CONNECTION);
  });

  it("os endereços vão e voltam do banco iguais, na mesma ordem", () => {
    const rows = addressRows("pessoa", sampleAddresses).reverse();
    expect(rows.every((row) => row.user_id === "pessoa")).toBe(true);
    expect(addressesOfRows(rows)).toEqual(sampleAddresses);
  });

  it("o perfil do banco nunca fica sem campo", () => {
    expect(profileOfRow(null, " Ana@Exemplo.com ")).toEqual({
      name: "",
      phone: "",
      email: "ana@exemplo.com",
    });
    expect(profileOfRow({ name: "Ana", phone: "1", email: "a@b.com" }, "x@y.com")).toEqual({
      name: "Ana",
      phone: "1",
      email: "a@b.com",
    });
  });

  it("reconhece o link do e-mail de Esqueci a senha", () => {
    expect(isPasswordLink("#access_token=abc&type=recovery")).toBe(true);
    expect(isPasswordLink("#type=signup")).toBe(false);
    expect(isPasswordLink("")).toBe(false);
  });

  it("Entrar com Google: reconhece a volta da tela do Google", () => {
    expect(isGoogleReturn("#access_token=abc&refresh_token=def")).toBe(true);
    expect(isGoogleReturn("#error_description=Cancelado")).toBe(true);
    expect(isGoogleReturn("")).toBe(false);
    expect(isGoogleReturn("#secao")).toBe(false);
  });

  it("a conta de entregador do banco entra no lugar da guardada no aparelho", () => {
    const account = {
      name: "Rafael Souza",
      phone: "(35) 99812-3401",
      email: "entregador@exemplo.com",
      available: false,
      screenOn: true,
    };
    const next = enterCourierAccount(sampleCourierState, account);
    expect(next.session).toBe("entregador@exemplo.com");
    expect(next.accounts.filter((one) => one.email === account.email)).toEqual([account]);
  });
});

describe("contas de exemplo do banco de teste", () => {
  it("são as quatro áreas, com a senha de teste 123456", () => {
    const emails = exampleAccounts().map((one) => one.email);
    expect(emails).toEqual([
      "marina@exemplo.com",
      "loja@exemplo.com",
      "entregador@exemplo.com",
      "dono@exemplo.com",
    ]);
    expect(TEST_PASSWORD).toBe("123456");
  });

  it("o arquivo do banco está igual aos dados de exemplo do app", () => {
    const file = readFileSync(resolve(process.cwd(), "supabase/dados-de-teste.sql"), "utf8");
    expect(file).toBe(seedSql());
    expect(file).not.toContain("123456");
  });

  it("a função do banco usa a mesma senha de teste", () => {
    const migration = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261221220000_contas.sql"),
      "utf8",
    );
    expect(migration).toContain(`crypt('${TEST_PASSWORD}'`);
    expect(migration).toContain("só no banco de teste");
  });
});

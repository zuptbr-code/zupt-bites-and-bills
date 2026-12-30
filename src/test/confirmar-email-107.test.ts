import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// Etapa 107 do plano final: a conta nova confirma o e-mail. O Supabase é trocado por um falso
// que guarda o que cada chamada recebeu.
const calls: { name: string; args: unknown[] }[] = [];
let signUpData: unknown = { session: null };
let signInError: { code: string; message: string } | null = null;

vi.mock("@/lib/supabase", () => {
  const record =
    (name: string, result: () => unknown) =>
    async (...args: unknown[]) => {
      calls.push({ name, args });
      return result();
    };
  const fake = {
    auth: {
      signInWithPassword: record("signInWithPassword", () => ({ data: {}, error: signInError })),
      signUp: record("signUp", () => ({ data: signUpData, error: null })),
      resend: record("resend", () => ({ data: {}, error: null })),
      getSession: async () => ({ data: { session: null } }),
      signOut: async () => ({ error: null }),
    },
    rpc: record("rpc", () => ({ data: false, error: null })),
  };
  return { supabaseFor: () => fake, recoveryClient: () => fake };
});

import {
  CONFIRM_RETURN,
  EMAIL_NOT_CONFIRMED,
  GOOGLE_FAILED,
  LINK_EXPIRED,
  authMessage,
  returnFailed,
  signInArea,
  signInCourier,
  signUpArea,
} from "@/lib/auth";

const form = { name: "Ana", phone: "(11) 91234-5678", email: "Ana@Exemplo.com" };
const names = () => calls.map((call) => call.name);

describe("Etapa 107: confirmar o e-mail no cadastro", () => {
  beforeEach(() => {
    calls.length = 0;
    signUpData = { session: null };
    signInError = null;
  });

  it("a conta nova sem entrada espera o link do e-mail, sem tentar entrar", async () => {
    signUpData = { session: null, user: { id: "u1", identities: [{ id: "i1" }] } };
    const result = await signUpArea("loja", form, "senha123", { phoneTaken: "x" });
    expect(result).toEqual({ confirm: "ana@exemplo.com" });
    // Sem entrada, sem aceite dos termos agora: o link traz de volta ao Entrar, que termina.
    expect(names()).toEqual(["signUp"]);
    const sent = calls[0]?.args[0] as { options: { emailRedirectTo: string } };
    expect(sent.options.emailRedirectTo).toBe(`${window.location.origin}/painel/entrar`);
  });

  it("cada área volta para o próprio Entrar", () => {
    expect(CONFIRM_RETURN).toEqual({
      cliente: "/entrar",
      loja: "/painel/entrar",
      entregador: "/entregador/entrar",
    });
  });

  it("o e-mail que já tem conta continua entrando com a senha dele, como antes", async () => {
    // O Supabase responde sem identidade quando o e-mail já existe (não diz que existe).
    signUpData = { session: null, user: { id: "u1", identities: [] } };
    await signUpArea("cliente", form, "senha123", { phoneTaken: "x" });
    expect(names().slice(0, 2)).toEqual(["signUp", "signInWithPassword"]);
  });

  it("com a confirmação desligada (entrada na hora), segue como antes", async () => {
    signUpData = { session: { access_token: "a" }, user: { id: "u1", identities: [{}] } };
    await signUpArea("cliente", form, "senha123", { phoneTaken: "x" });
    expect(names()).not.toContain("signInWithPassword");
    expect(names()).toContain("rpc");
  });

  it("entrar sem ter confirmado diz o que fazer e manda o link de novo", async () => {
    signInError = { code: "email_not_confirmed", message: "Email not confirmed" };
    const result = await signInCourier(" Ana@Exemplo.com ", "senha123", "sem conta");
    expect(result).toEqual({ error: EMAIL_NOT_CONFIRMED });
    const resend = calls.find((call) => call.name === "resend");
    expect(resend?.args).toEqual([
      {
        type: "signup",
        email: "ana@exemplo.com",
        options: { emailRedirectTo: `${window.location.origin}/entregador/entrar` },
      },
    ]);
  });

  it("senha errada não manda link nenhum", async () => {
    signInError = { code: "invalid_credentials", message: "Invalid login credentials" };
    await signInArea("cliente", "ana@exemplo.com", "errada");
    expect(names()).not.toContain("resend");
  });

  it("as mensagens em palavras simples", () => {
    expect(authMessage({ code: "email_not_confirmed", message: "Email not confirmed" })).toBe(
      EMAIL_NOT_CONFIRMED,
    );
    expect(authMessage({ message: "Email not confirmed" })).toBe(EMAIL_NOT_CONFIRMED);
    // O link vencido diz para entrar de novo; a volta do Google que falhou continua igual.
    expect(returnFailed("#error=access_denied&error_code=otp_expired")).toBe(LINK_EXPIRED);
    expect(returnFailed("#error=access_denied&error_description=x")).toBe(GOOGLE_FAILED);
  });

  it("as três telas de Criar conta mostram Confirme o seu e-mail", () => {
    for (const file of ["criar-conta", "painel.criar-conta", "entregador.criar-conta"]) {
      const source = readFileSync(`src/routes/${file}.tsx`, "utf8");
      expect(source).toContain("error === CHECK_EMAIL");
      expect(source).toContain("<CheckEmail");
    }
  });
});

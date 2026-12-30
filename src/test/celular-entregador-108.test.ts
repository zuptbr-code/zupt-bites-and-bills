import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

// Etapa 108 do plano final: a pergunta "este celular é de entregador?" só para quem entrou. O
// Supabase é trocado por um falso que guarda o que cada chamada recebeu.
const calls: { name: string; args: unknown[] }[] = [];
let signUpResult: { data: unknown; error: unknown } = { data: { session: null }, error: null };
let phoneTaken: { data: unknown; error: unknown } = { data: false, error: null };

vi.mock("@/lib/supabase", () => {
  const record =
    (name: string, result: (...args: unknown[]) => unknown) =>
    async (...args: unknown[]) => {
      calls.push({ name, args });
      return result(...args);
    };
  const fake = {
    auth: {
      signInWithPassword: record("signInWithPassword", () => ({ data: {}, error: null })),
      signUp: record("signUp", () => signUpResult),
      resend: record("resend", () => ({ data: {}, error: null })),
      getSession: async () => ({ data: { session: null } }),
      signOut: record("signOut", () => ({ error: null })),
    },
    rpc: record("rpc", (name) =>
      name === "courier_phone_taken" ? phoneTaken : { data: null, error: null },
    ),
  };
  return { supabaseFor: () => fake, recoveryClient: () => fake };
});

import { COURIER_PHONE_REFUSED, NO_CONNECTION, isCourierPhoneTaken, signUpArea } from "@/lib/auth";
import { COURIER_PHONE_TAKEN } from "@/lib/courier";

const form = { name: "Ana", phone: "(11) 91234-5678", email: "ana@exemplo.com" };
const messages = { phoneTaken: COURIER_PHONE_TAKEN };
const rpcs = () =>
  calls.filter((call) => call.name === "rpc").map((call) => call.args[0] as string);
const names = () => calls.map((call) => call.name);

describe("Etapa 108: a pergunta do celular do entregador só para quem entrou", () => {
  beforeEach(() => {
    calls.length = 0;
    signUpResult = { data: { session: null }, error: null };
    phoneTaken = { data: false, error: null };
  });

  it("Criar conta de entregador não pergunta nada antes de a conta existir", async () => {
    signUpResult = { data: { session: null, user: { identities: [{ id: "i" }] } }, error: null };
    const result = await signUpArea("entregador", form, "senha1234", messages);
    expect(names()[0]).toBe("signUp");
    expect(rpcs()).not.toContain("courier_phone_taken");
    expect(result).toEqual({ confirm: "ana@exemplo.com" });
  });

  it("o banco recusa a conta nova com o celular de outro entregador: o aviso de sempre", async () => {
    // A resposta do banco de teste, como ela chega (409, "courier_phone_taken").
    signUpResult = {
      data: { session: null, user: null },
      error: { status: 409, code: "unknown", message: "courier_phone_taken" },
    };
    const result = await signUpArea("entregador", form, "senha1234", messages);
    expect(result).toEqual({ error: COURIER_PHONE_TAKEN });
    expect(names()).toEqual(["signUp"]);
  });

  it("a conta que já existe pergunta depois de entrar e sai se o celular é de outro", async () => {
    signUpResult = { data: { session: null, user: { identities: [] } }, error: null };
    phoneTaken = { data: true, error: null };
    const result = await signUpArea("entregador", form, "senha1234", messages);
    expect(result).toEqual({ error: COURIER_PHONE_TAKEN });
    expect(names().slice(0, 3)).toEqual(["signUp", "signInWithPassword", "rpc"]);
    expect(rpcs()).toEqual(["courier_phone_taken"]);
    expect(names()).toContain("signOut");
  });

  it("a conta que já existe, com celular livre, vira entregador como antes", async () => {
    signUpResult = { data: { session: null, user: { identities: [] } }, error: null };
    await signUpArea("entregador", form, "senha1234", messages);
    expect(rpcs().slice(0, 3)).toEqual(["courier_phone_taken", "become_courier", "accept_terms"]);
    expect(names()).not.toContain("signOut");
  });

  it("sem resposta da pergunta, não vira entregador e diz sem conexão", async () => {
    signUpResult = { data: { session: null, user: { identities: [] } }, error: null };
    phoneTaken = { data: null, error: { message: "falhou" } };
    const result = await signUpArea("entregador", form, "senha1234", messages);
    expect(result).toEqual({ error: NO_CONNECTION });
    expect(rpcs()).not.toContain("become_courier");
    expect(names()).toContain("signOut");
  });

  it("cliente e loja nunca fazem a pergunta", async () => {
    signUpResult = { data: { session: null, user: { identities: [] } }, error: null };
    await signUpArea("cliente", form, "senha1234", messages);
    await signUpArea("loja", form, "senha1234", messages);
    expect(rpcs()).not.toContain("courier_phone_taken");
  });

  it("só a recusa do celular vira o aviso do celular", () => {
    expect(isCourierPhoneTaken({ message: "courier_phone_taken" })).toBe(true);
    expect(isCourierPhoneTaken({ message: "Database error saving new user" })).toBe(false);
    expect(isCourierPhoneTaken(null)).toBe(false);
  });

  it("o banco: a conferência do cadastro e a pergunta fechada para quem não entrou", () => {
    const sql = readFileSync(
      "supabase/migrations/20261230070000_celular_do_entregador.sql",
      "utf8",
    );
    expect(sql).toContain("create or replace function private.before_user_created(event jsonb)");
    expect(sql).toContain(`'message', '${COURIER_PHONE_REFUSED}'`);
    expect(sql).toContain("data ->> 'area' = 'entregador'");
    expect(sql).toContain(
      "grant execute on function private.before_user_created(jsonb) to supabase_auth_admin;",
    );
    expect(sql).toContain("revoke execute on function public.courier_phone_taken(text) from anon;");
    expect(sql).toContain(
      "revoke execute on function private.courier_phone_taken(text) from anon;",
    );
  });
});

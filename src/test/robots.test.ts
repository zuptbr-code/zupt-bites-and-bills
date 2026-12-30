import { beforeEach, describe, expect, it, vi } from "vitest";

// Etapa 57: the Supabase is replaced by a fake that keeps what each call received.
const calls: { name: string; args: unknown[] }[] = [];
let signUpError: { code: string; message: string } | null = null;

vi.mock("@/lib/supabase", () => {
  const record =
    (name: string, result: () => unknown) =>
    async (...args: unknown[]) => {
      calls.push({ name, args });
      return result();
    };
  const fake = {
    auth: {
      signInWithPassword: record("signInWithPassword", () => ({ data: {}, error: null })),
      signUp: record("signUp", () => ({ data: { session: null }, error: signUpError })),
      resetPasswordForEmail: record("resetPasswordForEmail", () => ({ data: {}, error: null })),
      getSession: async () => ({ data: { session: null } }),
      signOut: async () => ({ error: null }),
    },
    rpc: record("rpc", () => ({ data: false, error: null })),
  };
  return { supabaseFor: () => fake, recoveryClient: () => fake };
});

import { authMessage, sendPasswordReset, signInArea, signUpArea } from "@/lib/auth";
import {
  ROBOT_CHECK,
  ROBOT_FAILED,
  isRobotError,
  robotBoxSize,
  robotCheckOn,
  robotHostOn,
  robotScriptUrl,
} from "@/lib/robots";

const form = { name: "Ana", phone: "(11) 91234-5678", email: "Ana@Exemplo.com" };

function tokens(...values: string[]) {
  const left = [...values];
  return vi.fn(async () => left.shift());
}

describe("Etapa 57: caixinha Não sou um robô", () => {
  beforeEach(() => {
    calls.length = 0;
    signUpError = null;
  });

  it("ligada com a chave pública do dono, só nos endereços publicados do app", () => {
    expect(ROBOT_CHECK).toEqual({
      provider: "turnstile",
      siteKey: "0x4AAAAAAG8vUDerFRO8QA42",
      hosts: [
        "zupt-bites-and-bills.lovable.app",
        "zupt-bites-and-bills.vercel.app",
        "zupz.com.br",
        "www.zupz.com.br",
      ],
    });
    expect(robotHostOn(ROBOT_CHECK, "zupt-bites-and-bills.lovable.app")).toBe(true);
    // A prévia do Lovable e o computador de quem programa continuam sem a caixinha.
    expect(robotHostOn(ROBOT_CHECK, "id-preview--abc.lovable.app")).toBe(false);
    expect(robotHostOn(ROBOT_CHECK, "localhost")).toBe(false);
    expect(robotHostOn(null, "zupt-bites-and-bills.lovable.app")).toBe(false);
  });

  it("sem a chave, fica desligada e invisível", () => {
    expect(robotCheckOn(null)).toBe(false);
    expect(robotCheckOn({ provider: "turnstile", siteKey: "  " })).toBe(false);
    expect(robotCheckOn({ provider: "hcaptcha", siteKey: "chave" })).toBe(true);
  });

  it("carrega a caixinha do serviço escolhido, em português", () => {
    expect(robotScriptUrl("turnstile")).toBe(
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
    );
    expect(robotScriptUrl("hcaptcha")).toContain("https://js.hcaptcha.com/1/api.js");
    expect(robotScriptUrl("hcaptcha")).toContain("hl=pt");
  });

  it("usa a caixinha pequena no celular estreito (320 px)", () => {
    expect(robotBoxSize("turnstile", 272)).toBe("compact");
    expect(robotBoxSize("hcaptcha", 272)).toBe("compact");
    expect(robotBoxSize("turnstile", 432)).toBe("flexible");
    expect(robotBoxSize("hcaptcha", 432)).toBe("normal");
  });

  it("diz em palavras simples quando o Supabase recusou a caixinha", () => {
    const refused = { code: "captcha_failed", message: "captcha protection: request disallowed" };
    expect(isRobotError(refused)).toBe(true);
    expect(authMessage(refused)).toBe(ROBOT_FAILED);
    expect(
      isRobotError({ code: "invalid_credentials", message: "Invalid login credentials" }),
    ).toBe(false);
  });

  it("sem a caixinha, Entrar manda ao Supabase só o e-mail e a senha, como antes", async () => {
    await signInArea("cliente", " Ana@Exemplo.com ", "123456");
    const sent = calls.find((call) => call.name === "signInWithPassword");
    expect(sent?.args).toEqual([{ email: "ana@exemplo.com", password: "123456" }]);
  });

  it("com a caixinha, Entrar manda também a confirmação", async () => {
    await signInArea("loja", "loja@exemplo.com", "123456", tokens("t1"));
    const sent = calls.find((call) => call.name === "signInWithPassword");
    expect(sent?.args).toEqual([
      { email: "loja@exemplo.com", password: "123456", options: { captchaToken: "t1" } },
    ]);
  });

  it("sem a caixinha, Criar conta manda o mesmo de antes", async () => {
    signUpError = { code: "user_already_exists", message: "User already registered" };
    await signUpArea("cliente", form, "123456", { phoneTaken: "x" });
    const signUp = calls.find((call) => call.name === "signUp");
    expect(signUp?.args).toEqual([
      {
        email: "ana@exemplo.com",
        password: "123456",
        // Etapa 107 do plano final: o link do e-mail de confirmação volta para o Entrar.
        options: {
          data: { area: "cliente", name: "Ana", phone: "(11) 91234-5678" },
          emailRedirectTo: `${window.location.origin}/entrar`,
        },
      },
    ]);
    const enter = calls.find((call) => call.name === "signInWithPassword");
    expect(enter?.args).toEqual([{ email: "ana@exemplo.com", password: "123456" }]);
  });

  it("com a caixinha, a conta que já existe usa uma confirmação nova para entrar", async () => {
    signUpError = { code: "user_already_exists", message: "User already registered" };
    const robot = tokens("t1", "t2");
    await signUpArea("loja", form, "123456", { phoneTaken: "x" }, robot);
    const signUp = calls.find((call) => call.name === "signUp");
    expect((signUp?.args[0] as { options: { captchaToken: string } }).options.captchaToken).toBe(
      "t1",
    );
    const enter = calls.find((call) => call.name === "signInWithPassword");
    expect((enter?.args[0] as { options: { captchaToken: string } }).options.captchaToken).toBe(
      "t2",
    );
    expect(robot).toHaveBeenCalledTimes(2);
  });

  it("Esqueci a senha manda a confirmação só com a caixinha ligada", async () => {
    await sendPasswordReset("ana@exemplo.com", "https://zupt/esqueci-senha");
    await sendPasswordReset("ana@exemplo.com", "https://zupt/esqueci-senha", tokens("t3"));
    const sent = calls.filter((call) => call.name === "resetPasswordForEmail");
    expect(sent.map((call) => call.args[1])).toEqual([
      { redirectTo: "https://zupt/esqueci-senha" },
      { redirectTo: "https://zupt/esqueci-senha", captchaToken: "t3" },
    ]);
  });
});

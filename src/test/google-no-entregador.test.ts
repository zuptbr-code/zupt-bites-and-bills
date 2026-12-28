// Entrar com Google no app do entregador (pedido do dono, 28/12/2026: "Sim, pode fazer o Entrar
// com Google no automático"). Quem já é entregador entra; quem é novo completa o nome e o celular
// em "Falta pouco". A ida e a volta usam a entrada do entregador; o cliente e a loja não mudam.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { area: string; what: string; args: unknown }[] = [];
let email = "joao@exemplo.com";
let courier: { name: string; phone: string; available: boolean; screen_on: boolean } | null = null;
let phoneTaken = false;
let meta: Record<string, unknown> = { full_name: "João da Silva" };

function table(name: string) {
  const rows: Record<string, unknown> = {
    profiles: { data: { name: "", phone: "", email }, error: null },
    user_roles: { data: [{ role: "cliente" }], error: null },
    addresses: { data: [], error: null },
    consents: { data: null, error: null },
    courier_profiles: { data: courier, error: null },
    favorite_stores: { data: [], error: null },
    phone_confirmations: { data: null, error: null },
  };
  const result = rows[name] ?? { data: null, error: null };
  const chain: Record<string, unknown> = {};
  for (const step of ["select", "eq", "order"]) chain[step] = () => chain;
  chain["maybeSingle"] = async () => result;
  chain["then"] = (done: (value: unknown) => unknown) => Promise.resolve(result).then(done);
  return chain;
}

vi.mock("@/lib/supabase", () => ({
  recoveryClient: () => ({}),
  supabaseFor: (area: string) => ({
    auth: {
      signInWithOAuth: async (args: unknown) => {
        calls.push({ area, what: "google", args });
        return { error: null };
      },
      setSession: async () => {
        calls.push({ area, what: "entrada", args: null });
        return { data: { user: { id: "u1", email, user_metadata: meta } }, error: null };
      },
      signOut: async () => {
        calls.push({ area, what: "sair", args: null });
        return { error: null };
      },
      getSession: async () => ({
        data: { session: { user: { id: "u1", email, user_metadata: meta } } },
      }),
    },
    from: (name: string) => table(name),
    rpc: async (name: string, args: unknown) => {
      calls.push({ area, what: name, args });
      if (name === "courier_phone_taken") return { data: phoneTaken, error: null };
      if (name === "become_courier") {
        const given = args as { p_name: string; p_phone: string };
        courier = { name: given.p_name, phone: given.p_phone, available: true, screen_on: false };
      }
      return { data: null, error: null };
    },
  }),
}));

const { completeCourierGoogle, finishCourierGoogle, finishGoogle, startGoogle } =
  await import("@/lib/auth");
const { OWNER_EMAIL_TAKEN } = await import("@/lib/account");
const { COURIER_PHONE_TAKEN } = await import("@/lib/courier");
const back = "#access_token=abc&refresh_token=def";
const rpcs = () => calls.filter((one) => one.what !== "entrada").map((one) => [one.area, one.what]);

beforeEach(() => {
  calls.length = 0;
  email = "joao@exemplo.com";
  courier = null;
  phoneTaken = false;
  meta = { full_name: "João da Silva" };
});

describe("Entrar com Google no app do entregador", () => {
  it("a ida: a tela do Google pela entrada do entregador, voltando para onde estava", async () => {
    expect(await startGoogle("https://zupt.app/entregador/entrar", "entregador")).toBeNull();
    expect(calls).toEqual([
      {
        area: "entregador",
        what: "google",
        args: {
          provider: "google",
          options: {
            redirectTo: "https://zupt.app/entregador/entrar",
            queryParams: { prompt: "select_account" },
          },
        },
      },
    ]);
  });

  it("quem já é entregador entra direto, com o aceite dos termos e sem pedir nada", async () => {
    courier = { name: "Carlos", phone: "(35) 99999-1111", available: true, screen_on: false };
    const result = await finishCourierGoogle(back, "dono@zupt.app");
    expect("account" in result && result.account.courier?.phone).toBe("(35) 99999-1111");
    expect(rpcs()).toEqual([["entregador", "accept_terms"]]);
  });

  it("quem é novo fica em Falta pouco, com o nome do Google para conferir", async () => {
    expect(await finishCourierGoogle(back, "dono@zupt.app")).toEqual({
      missing: { name: "João da Silva" },
    });
    expect(calls.some((one) => one.what === "sair")).toBe(false);
    meta = {};
    expect(await finishCourierGoogle(back, "dono@zupt.app")).toEqual({ missing: { name: "" } });
  });

  it("Falta pouco: o celular de outro entregador não serve, como em Criar conta", async () => {
    phoneTaken = true;
    const messages = { phoneTaken: COURIER_PHONE_TAKEN };
    const form = { name: " João ", phone: "35999992222" };
    expect(await completeCourierGoogle(form, messages)).toEqual({
      error: COURIER_PHONE_TAKEN,
    });
    expect(calls.some((one) => one.what === "become_courier")).toBe(false);
  });

  it("Falta pouco: vira entregador com o nome e o celular arrumados, e entra", async () => {
    const messages = { phoneTaken: COURIER_PHONE_TAKEN };
    const result = await completeCourierGoogle({ name: " João ", phone: "35999992222" }, messages);
    expect(calls.find((one) => one.what === "become_courier")?.args).toEqual({
      p_name: "João",
      p_phone: "(35) 99999-2222",
    });
    expect("account" in result && result.account.courier?.name).toBe("João");
  });

  it("o e-mail do dono do Zupt continua só para o Painel da Zupt", async () => {
    email = "Dono@Zupt.app";
    expect(await finishCourierGoogle(back, "dono@zupt.app")).toEqual({ error: OWNER_EMAIL_TAKEN });
    expect(calls.map((one) => [one.area, one.what])).toEqual([
      ["entregador", "entrada"],
      ["entregador", "sair"],
    ]);
  });

  it("o cliente e a loja continuam com a entrada deles", async () => {
    await startGoogle("https://zupt.app/entrar");
    await startGoogle("https://zupt.app/painel/entrar", "loja");
    expect(calls.map((one) => one.area)).toEqual(["cliente", "loja"]);
    calls.length = 0;
    await finishGoogle(back, "dono@zupt.app", "loja");
    expect(calls.map((one) => one.area)).toEqual(["loja", "loja", "loja"]);
  });

  it("a tela de entrar do entregador: o botão só com o Google ligado, a frase e Falta pouco", () => {
    const screen = readFileSync("src/routes/entregador.entrar.tsx", "utf8");
    expect(screen).toContain("googleReady().then((on) => alive && setGoogle(on))");
    expect(screen).toContain("{google && (");
    expect(screen).toContain("<GoogleButton");
    expect(screen).toContain("Ao entrar com o Google, você aceita os");
    expect(screen).toContain('<LegalLinks from="entrar-entregador" className={authLink} />');
    expect(screen).toContain('title="Falta pouco"');
    expect(screen).toContain("hint={COURIER_PHONE_HINT}");
    expect(screen).toContain("Entrar com outra conta");
    expect(screen).toContain('router.history.push(panelReturn(volta, "/entregador"))');
    const legal = readFileSync("src/components/LegalPage.tsx", "utf8");
    expect(legal).toContain('"entrar-entregador": "/entregador/entrar"');
  });
});

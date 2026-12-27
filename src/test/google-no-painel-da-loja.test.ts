// Acerto A5 (docs/plano-cliente.md, seção 9, 27/12/2026): "Entrar com Google" no Painel da loja.
// A ida e a volta usam a entrada da loja; o cliente continua com a dele, como antes.
import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const calls: { area: string; what: string; args: unknown }[] = [];
let email = "dona@exemplo.com";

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
        return { data: { user: { id: "u1", email } }, error: null };
      },
      signOut: async () => {
        calls.push({ area, what: "sair", args: null });
        return { error: null };
      },
      getSession: async () => ({ data: { session: null } }),
    },
    rpc: async (name: string, args: unknown) => {
      calls.push({ area, what: name, args });
      return { data: null, error: null };
    },
  }),
}));

const { finishGoogle, startGoogle } = await import("@/lib/auth");
const { OWNER_EMAIL_TAKEN } = await import("@/lib/account");
const back = "#access_token=abc&refresh_token=def";

beforeEach(() => {
  calls.length = 0;
  email = "dona@exemplo.com";
});

describe("Acerto A5: Entrar com Google no Painel da loja", () => {
  it("a ida: a tela do Google pela entrada da loja, voltando para onde estava", async () => {
    expect(await startGoogle("https://zupt.app/painel/entrar?volta=x", "loja")).toBeNull();
    expect(calls).toEqual([
      {
        area: "loja",
        what: "google",
        args: {
          provider: "google",
          options: {
            redirectTo: "https://zupt.app/painel/entrar?volta=x",
            queryParams: { prompt: "select_account" },
          },
        },
      },
    ]);
  });

  it("o cliente continua com a entrada dele (sem dizer a área)", async () => {
    await startGoogle("https://zupt.app/entrar");
    expect(calls[0]?.area).toBe("cliente");
    await finishGoogle(back, "dono@zupt.app");
    expect(calls.filter((one) => one.what === "add_my_role")).toEqual([
      { area: "cliente", what: "add_my_role", args: { area: "cliente" } },
    ]);
  });

  it("a volta: a conta ganha a área da loja e o aceite dos termos, tudo na entrada da loja", async () => {
    await finishGoogle(back, "dono@zupt.app", "loja");
    expect(calls.map((one) => [one.area, one.what])).toEqual([
      ["loja", "entrada"],
      ["loja", "add_my_role"],
      ["loja", "accept_terms"],
    ]);
    expect(calls[1]?.args).toEqual({ area: "loja" });
  });

  it("o e-mail do dono do Zupt continua só para o Painel da Zupt", async () => {
    email = "Dono@Zupt.app";
    expect(await finishGoogle(back, "dono@zupt.app", "loja")).toEqual({ error: OWNER_EMAIL_TAKEN });
    expect(calls.map((one) => [one.area, one.what])).toEqual([
      ["loja", "entrada"],
      ["loja", "sair"],
    ]);
  });

  it("a tela de entrar do Painel: o botão só com o Google ligado, a frase e a volta para o Painel", () => {
    const screen = readFileSync("src/routes/painel.entrar.tsx", "utf8");
    expect(screen).toContain("googleReady().then((on) => alive && setGoogle(on))");
    expect(screen).toContain("{google && (");
    expect(screen).toContain("<GoogleButton");
    expect(screen).toContain("Ao entrar com o Google, você aceita os");
    expect(screen).toContain('<LegalLinks from="entrar-loja" className={authLink} />');
    expect(screen).toContain('router.history.push(panelReturn(volta, "/painel"))');
    const legal = readFileSync("src/components/LegalPage.tsx", "utf8");
    expect(legal).toContain('"entrar-loja": "/painel/entrar"');
  });
});

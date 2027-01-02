// Ajuste dos avisos (conferência de 02/01/2027, fonte da verdade 7.282; o dono aprovou em
// 02/01/2027: "Pode fazer o ajuste dos avisos sim"): no banco, o celular passa para a conta que
// está usando o app nele; no app, o Sair do Painel da loja e o do app do cliente soltam o celular,
// como o do app do entregador (Etapa 95 do plano do aviso do entregador).
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Answer = { error: null | { message: string } };

const banco = vi.hoisted(() => {
  const calls: { area: string; table: string; filters: [string, string][] }[] = [];
  const state = { answer: async (): Promise<Answer> => ({ error: null }) };
  const supabaseFor = vi.fn((area: string) => ({
    from: (table: string) => ({
      delete: () => {
        const call = { area, table, filters: [] as [string, string][] };
        calls.push(call);
        const chain = {
          eq(column: string, value: string) {
            call.filters.push([column, value]);
            return chain;
          },
          then(done: (value: Answer) => unknown, failed: (reason: unknown) => unknown) {
            return state.answer().then(done, failed);
          },
        };
        return chain;
      },
    }),
  }));
  return { calls, state, supabaseFor };
});
vi.mock("@/lib/supabase", async (original) => ({
  ...(await original<typeof import("@/lib/supabase")>()),
  supabaseFor: banco.supabaseFor,
}));

import { TERMS_VERSION } from "@/lib/account";
import { LEAVE_PUSH_WAIT_MS, leavePush } from "@/lib/push";

const read = (path: string) => readFileSync(path, "utf8");
const CELULAR = "https://exemplo.invalid/celular-do-teste";

/** This phone: the aviso allowed and, when `subscribed`, an aviso address. */
function phone(subscribed: boolean) {
  vi.stubGlobal("Notification", { permission: "granted" });
  vi.stubGlobal("PushManager", function PushManager() {});
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: {
      getRegistration: vi.fn(async () => ({
        pushManager: { getSubscription: async () => (subscribed ? { endpoint: CELULAR } : null) },
      })),
    },
  });
}

beforeEach(() => {
  banco.calls.length = 0;
  banco.state.answer = async () => ({ error: null });
  phone(true);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("Ajuste dos avisos: o Sair solta o celular", () => {
  it("o Sair do Painel da loja tira só a linha da loja deste celular", async () => {
    await leavePush("loja");
    expect(banco.calls).toEqual([
      {
        area: "loja",
        table: "push_subscriptions",
        filters: [
          ["endpoint", CELULAR],
          ["area", "loja"],
        ],
      },
    ]);
  });

  it("o Sair do app do cliente tira só a linha do cliente deste celular", async () => {
    await leavePush("cliente");
    expect(banco.calls).toEqual([
      {
        area: "cliente",
        table: "push_subscriptions",
        filters: [
          ["endpoint", CELULAR],
          ["area", "cliente"],
        ],
      },
    ]);
  });

  it("sem internet, não prende ninguém: espera no máximo 4 segundos", async () => {
    expect(LEAVE_PUSH_WAIT_MS).toBe(4000);
    vi.useFakeTimers();
    banco.state.answer = () => new Promise<Answer>(() => {});
    let left = false;
    const leaving = leavePush("loja").then(() => (left = true));
    await vi.advanceTimersByTimeAsync(3900);
    expect(left).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    await leaving;
    expect(left).toBe(true);
  });

  it("se o banco recusar ou a internet cair, a pessoa sai do mesmo jeito, sem erro", async () => {
    banco.state.answer = async () => ({ error: { message: "recusado" } });
    await expect(leavePush("loja")).resolves.toBeUndefined();
    banco.state.answer = () => Promise.reject(new Error("sem internet"));
    await expect(leavePush("cliente")).resolves.toBeUndefined();
  });

  it("sem aviso neste celular, nada vai ao banco", async () => {
    phone(false);
    await leavePush("loja");
    expect(banco.calls).toEqual([]);
  });

  it("num navegador sem aviso, nada vai ao banco", async () => {
    vi.unstubAllGlobals();
    await leavePush("cliente");
    expect(banco.calls).toEqual([]);
  });
});

describe("Ajuste dos avisos: o Sair de cada área no app", () => {
  const app = read("src/components/AppProvider.tsx");

  it("a loja e o cliente soltam o celular antes de a entrada sair do aparelho", () => {
    expect(app).toContain('void leavePush("loja").then(() => signOutArea("loja"));');
    expect(app).toContain('void leavePush("cliente").then(() => signOutArea("cliente"));');
    expect(app).not.toContain('void signOutArea("loja");');
    expect(app).not.toContain('void signOutArea("cliente");');
  });

  it("o do entregador e o do Painel da Zupt continuam iguais", () => {
    expect(app).toContain('void leaveCourierPush().then(() => signOutArea("entregador"));');
    expect(app).toContain('void signOutArea("dono");');
  });

  it("a tela some na hora: a entrada sai do app antes de esperar o banco", () => {
    for (const [name, line] of [
      ["storeSignOut", "storeSignedIn: false"],
      ["signOut", "signedIn: false"],
    ] as const) {
      const start = app.indexOf(`const ${name} = useCallback(() => {`);
      const end = app.indexOf("}, []);", start);
      const body = app.slice(start, end);
      expect(start).toBeGreaterThan(0);
      expect(body.indexOf(line)).toBeGreaterThan(0);
      expect(body.indexOf(line)).toBeLessThan(body.indexOf("void leavePush("));
    }
  });
});

describe("Ajuste dos avisos: a Política e a versão dos textos", () => {
  it("a Política diz que o Sair também apaga o endereço de aviso", () => {
    const policy = read("src/routes/privacidade.tsx");
    expect(policy).toContain("Desligando ou tocando em Sair, ele é apagado.");
    expect(policy).not.toContain("no app do entregador, também ao tocar em Sair");
  });

  it("texto novo, versão nova", () => {
    expect(TERMS_VERSION).toBe("2027-01-02.1");
  });
});

describe("Ajuste dos avisos: a mudança do banco", () => {
  const sql = read("supabase/migrations/20270102120000_aviso_passa_de_conta.sql");

  it("a linha antiga do mesmo celular, na mesma área, sai quando a própria conta guarda", () => {
    expect(sql).toContain("before insert on public.push_subscriptions");
    expect(sql).toContain("if me is not null and new.user_id = me then");
    expect(sql).toContain("where endpoint = new.endpoint");
    expect(sql).toContain("and area = new.area");
    expect(sql).toContain("and user_id <> me;");
  });

  it("só acrescenta: nenhuma tabela nem regra muda, e a função fica fechada", () => {
    expect(sql).not.toMatch(/\b(drop|alter|truncate|update)\b/i);
    expect(sql).toContain("security definer");
    expect(sql).toContain("set search_path = ''");
    expect(sql).toContain(
      "revoke all on function private.push_subscription_changes_account() from public, anon, authenticated;",
    );
  });

  it("os testes do banco de teste estão guardados", () => {
    expect(read("supabase/tests/aviso-passa-de-conta.sql")).toContain("rollback;");
    expect(read("supabase/tests/aviso-passa-de-conta.ts")).toContain(
      'upsert(row, { onConflict: "endpoint,area" })',
    );
  });
});

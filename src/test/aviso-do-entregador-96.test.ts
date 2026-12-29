// Etapa 96 do plano do aviso do entregador (docs/plano-aviso-entregador.md; o dono mandou começar
// em 29/12/2026, com as recomendações: "Pode começar"): o "Testar o aviso" na Conta, o "Chamar de
// novo" da loja que manda o aviso de novo para os mesmos entregadores, e o aviso de novo que toca
// de novo. A função de avisos confere quem pede (supabase/tests/avisos-entregador.ts, no banco de
// teste). O que o banco pede, o aviso da loja e o do cliente continuam iguais.
import { readdirSync, readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.hoisted(() => ({
  pushSupported: vi.fn(() => true),
  readPushState: vi.fn(async () => "ligado" as string | null),
  turnOnPush: vi.fn(async () => true),
  turnOffPush: vi.fn(async () => true),
  pushEndpoint: vi.fn(async () => "https://push.exemplo/este-celular" as string | null),
  dropPushSubscription: vi.fn(async () => undefined),
}));
vi.mock("@/lib/push", async (original) => ({
  ...(await original<typeof import("@/lib/push")>()),
  ...push,
}));
const invoke = vi.hoisted(() => ({
  areas: [] as string[],
  fn: vi.fn(async (): Promise<{ data: unknown; error: unknown }> => ({
    data: { ok: true, seconds: 10 },
    error: null,
  })),
}));
vi.mock("@/lib/supabase", async (original) => {
  const real = await original<typeof import("@/lib/supabase")>();
  return {
    ...real,
    supabaseFor: (area: string) => {
      invoke.areas.push(area);
      return { functions: { invoke: invoke.fn } };
    },
  };
});

import {
  calledCouriers,
  callAgainRefusal,
  courierAviso,
  courierCallOf,
  TEST_AVISO,
  TEST_DELAY_MS,
  type CourierOrder,
} from "../../supabase/functions/avisos/entregador";
import {
  COURIER_PUSH_TEXT,
  courierPushNow,
  forgetCourierPush,
  markTurnedOff,
  readCourierPush,
  sendCourierPushTest,
  TEST_READ_AGAIN_MS,
  TEST_WINDOW_MS,
  turnOnCourierPush,
} from "@/lib/aviso-do-entregador";
import { callCouriersAgainDb, callsTheSameAgain } from "@/lib/orders-db";
import type { Called, Order } from "@/lib/orders";
import { sampleOrdersFor } from "@/lib/sample-data";

const read = (path: string) => readFileSync(path, "utf8");
const permission = (value: NotificationPermission) =>
  vi.stubGlobal("Notification", { permission: value });
const row = (status: string, data: CourierOrder["data"]): CourierOrder => ({
  number: 1050,
  store_slug: "brasa-do-bairro",
  status,
  data,
});
const rafael = { name: "Rafael", phone: "(35) 99812-3401" };

describe("Etapa 96: o aviso do entregador na função de avisos", () => {
  it("o chamado continua com as mesmas frases, e abre a entrega", () => {
    expect(courierAviso({ number: 1050 }, "Brasa do Bairro")).toEqual({
      title: "Pedido pronto",
      body: "Pedido 1050 na Brasa do Bairro",
      url: "/entregador/entrega/1050",
      tag: "zupt-entregador-1050",
    });
  });

  it("o aviso de teste, como no plano, abre a Conta e chega uns 10 segundos depois", () => {
    expect(TEST_AVISO).toEqual({
      title: "Aviso de teste",
      body: "Tudo certo: o chamado vai chegar neste celular, mesmo com o app fechado.",
      url: "/entregador/conta",
      tag: "zupt-entregador-teste",
    });
    expect(TEST_DELAY_MS).toBe(10_000);
  });

  it("quem o pedido chama: todos, um entregador ou ninguém", () => {
    expect(courierCallOf(row("pronto", { called: "todos" }))).toBe("todos");
    expect(courierCallOf(row("pronto", { called: rafael }))).toEqual({ phone: rafael.phone });
    expect(courierCallOf(row("pronto", { called: "ninguem" }))).toBeNull();
    expect(courierCallOf(row("pronto", {}))).toBeNull();
    expect(courierCallOf(row("pronto", null))).toBeNull();
    // Something damaged in the order calls nobody (before, the function stopped with an error).
    expect(courierCallOf(row("pronto", { called: { name: "Rafael" } }))).toBeNull();
    expect(courierCallOf(row("pronto", { called: { phone: "" } }))).toBeNull();
  });

  it("chamar de novo: só o dono da loja do pedido, com o pedido pronto para entrega", () => {
    const ready = row("pronto", { called: "todos" });
    expect(callAgainRefusal(ready, "dono-da-loja", "dono-da-loja")).toBeNull();
    expect(callAgainRefusal(null, "dono-da-loja", "dono-da-loja")).toBe("pedido");
    expect(callAgainRefusal(ready, "dono-da-loja", "outra-conta")).toBe("loja");
    expect(callAgainRefusal(ready, null, "outra-conta")).toBe("loja");
    expect(callAgainRefusal(ready, undefined, "outra-conta")).toBe("loja");
    for (const status of ["aguardando", "aceito", "preparando", "saiu", "entregue", "cancelado"]) {
      expect(callAgainRefusal(row(status, { called: "todos" }), "dono", "dono")).toBe("etapa");
    }
    expect(callAgainRefusal(row("pronto", { called: "todos", pickup: true }), "dono", "dono")).toBe(
      "etapa",
    );
    expect(callAgainRefusal(row("pronto", { called: "ninguem" }), "dono", "dono")).toBe("ninguem");
  });

  it("o chamado vai só para os chamados que estão Disponíveis", () => {
    const couriers = [
      { user_id: "rafael", phone: "(35) 99812-3401", available: true },
      { user_id: "bruno", phone: "35 99700-0002", available: true },
      { user_id: "carla", phone: "(35) 99700-0003", available: false },
      { user_id: "sem-celular", phone: null, available: true },
      { user_id: "vazio", phone: "", available: true },
    ];
    const linked = ["35998123401", "35997000002", "35997000003"];
    expect(calledCouriers("todos", linked, couriers)).toEqual(["rafael", "bruno"]);
    expect(calledCouriers({ phone: "(35) 99812-3401" }, linked, couriers)).toEqual(["rafael"]);
    expect(calledCouriers({ phone: "(35) 99700-0003" }, linked, couriers)).toEqual([]);
    expect(calledCouriers("todos", [], couriers)).toEqual([]);
    expect(calledCouriers("todos", [""], couriers)).toEqual([]);
  });
});

describe("Etapa 96: a função confere quem pede", () => {
  const fn = read("supabase/functions/avisos/index.ts");

  it("o navegador pode chamar (OPTIONS e as respostas com CORS)", () => {
    expect(fn).toContain(
      'if (req.method === "OPTIONS") return new Response("ok", { headers: cors });',
    );
    expect(fn).toContain('headers: { ...cors, "Content-Type": "application/json" }');
  });

  it("o teste e o chamar de novo precisam da entrada da pessoa", () => {
    expect(fn).toContain('if (kind === "teste" || kind === "chamar-de-novo")');
    expect(fn).toContain("await db.auth.getUser(token)");
    expect(fn).toContain('if (!who) return json({ error: "entrar" }, 401);');
  });

  it("o teste vai só para o celular de quem pede, e uns 10 segundos depois", () => {
    expect(fn).toMatch(
      /\.eq\("endpoint", endpoint\)\s*\.eq\("area", "entregador"\)\s*\.eq\("user_id", who\)/,
    );
    expect(fn).toContain("setTimeout(done, TEST_DELAY_MS)");
    expect(fn).toContain("runtime.waitUntil(later)");
    expect(fn).toContain("sendTo([phone], JSON.stringify(TEST_AVISO))");
  });

  it("o chamar de novo confere a loja do pedido e manda como o chamado de sempre", () => {
    expect(fn).toContain("callAgainRefusal(order, store?.owner_id, who)");
    expect(fn).toContain('why === "loja" ? 403 : 200');
    expect(fn).toContain("return json(await toCouriers(order!, store!.name));");
    expect(fn).toMatch(/\.eq\("area", "entregador"\)\s*\.in\("user_id", users\)/);
  });

  it("o que o banco pede continua sem entrada: pedido novo, chamado e cliente", () => {
    const appAsks = fn.indexOf('if (kind === "teste" || kind === "chamar-de-novo")');
    const bancoAsks = fn.indexOf('if (kind === "cliente")');
    expect(appAsks).toBeGreaterThan(0);
    expect(bancoAsks).toBeGreaterThan(appAsks);
    expect(fn.slice(bancoAsks)).not.toContain("whoCalls");
    expect(fn).toContain('if (order.status === "pronto" && courierCallOf(order))');
    expect(fn).toContain('title: "Pedido novo"');
    expect(fn).toContain("tag: `zupt-loja-${order.number}`");
  });

  it("nenhuma tabela muda: nenhuma mudança do banco nesta etapa", () => {
    const migrations = readdirSync("supabase/migrations").filter((name) =>
      read(`supabase/migrations/${name}`).includes("plano do aviso do entregador"),
    );
    expect(migrations).toEqual([]);
  });

  it("o teste da função no banco de teste cobre os casos do plano", () => {
    const test = read("supabase/tests/avisos-entregador.ts");
    for (const name of [
      "teste sem entrar: não manda nada",
      "um entregador não testa o celular de outra pessoa",
      "a cliente não chama de novo (não é a dona da loja)",
      "a loja: o pedido que não está pronto não chama ninguém",
      "o banco ainda chama sem entrada",
    ]) {
      expect(test).toContain(name);
    }
  });
});

describe("Etapa 96: o Chamar de novo da loja", () => {
  const base = sampleOrdersFor(new Date(2026, 11, 19, 20, 0)).find((order) => !order.pickup)!;
  const ready = (called: Called, extra: Partial<Order> = {}): Order => ({
    ...base,
    status: "pronto",
    called,
    ...extra,
  });

  it("os mesmos de antes: o app pede à função (o banco não vê mudança)", () => {
    expect(callsTheSameAgain(ready("todos"), ready("todos"))).toBe(true);
    expect(callsTheSameAgain(ready(rafael), ready({ ...rafael }))).toBe(true);
  });

  it("mudando quem é chamado, quem avisa é o banco, uma vez só", () => {
    expect(callsTheSameAgain(ready("todos"), ready(rafael))).toBe(false);
    expect(callsTheSameAgain(ready(rafael), ready("todos"))).toBe(false);
    const bruno = { name: "Bruno", phone: "(35) 99700-0002" };
    expect(callsTheSameAgain(ready(rafael), ready(bruno))).toBe(false);
  });

  it("ninguém chamado, retirada na loja ou fora do Pronto: nada", () => {
    expect(callsTheSameAgain(ready("ninguem"), ready("ninguem"))).toBe(false);
    const pickup = ready("ninguem", { pickup: true });
    expect(callsTheSameAgain(pickup, pickup)).toBe(false);
    const out = ready("todos", { status: "saiu" });
    expect(callsTheSameAgain(out, out)).toBe(false);
  });

  it("a loja pede à função de avisos, com a entrada da loja", async () => {
    invoke.areas = [];
    invoke.fn.mockClear();
    expect(await callCouriersAgainDb("1050")).toBe(true);
    expect(invoke.areas).toEqual(["loja"]);
    expect(invoke.fn).toHaveBeenCalledWith("avisos", {
      body: { kind: "chamar-de-novo", number: 1050 },
    });
    invoke.fn.mockResolvedValueOnce({ data: null, error: new Error("sem internet") });
    expect(await callCouriersAgainDb("1050")).toBe(false);
  });

  it("o Painel chama de novo como antes, e o app pede à função só com os mesmos", () => {
    const provider = read("src/components/AppProvider.tsx");
    expect(provider).toContain("if (before && changed && callsTheSameAgain(before, changed)) {");
    expect(provider).toContain("void callCouriersAgainDb(orderNumber);");
    const page = read("src/routes/painel.$slug_.pedido.$numero.tsx");
    expect(page).toContain("? callOrder(numero, called)");
  });
});

describe("Etapa 96: o Testar o aviso na Conta", () => {
  beforeEach(() => {
    localStorage.clear();
    permission("granted");
    forgetCourierPush();
    vi.clearAllMocks();
    push.readPushState.mockResolvedValue("ligado");
    push.pushEndpoint.mockResolvedValue("https://push.exemplo/este-celular");
    invoke.fn.mockResolvedValue({ data: { ok: true, seconds: 10 }, error: null });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("as frases, como no plano", () => {
    expect(COURIER_PUSH_TEXT.testButton).toBe("Testar o aviso");
    expect(COURIER_PUSH_TEXT.testSent).toBe(
      "Pronto. Apague a tela e espere: o aviso de teste chega em uns 10 segundos.",
    );
    expect(COURIER_PUSH_TEXT.testTip).toBe(
      "Não chegou? Veja se o celular não está no Não perturbe ou na economia de bateria.",
    );
  });

  it("manda o endereço deste celular, com a entrada do entregador", async () => {
    invoke.areas = [];
    expect(await sendCourierPushTest()).toBe("ok");
    expect(invoke.areas).toEqual(["entregador"]);
    expect(invoke.fn).toHaveBeenCalledWith("avisos", {
      body: { kind: "teste", endpoint: "https://push.exemplo/este-celular" },
    });
  });

  it("sem o aviso neste celular, ou sem resposta, não diz que mandou", async () => {
    push.pushEndpoint.mockResolvedValueOnce(null);
    expect(await sendCourierPushTest()).toBe("celular");
    expect(invoke.fn).not.toHaveBeenCalled();
    invoke.fn.mockResolvedValueOnce({ data: { sent: 0, why: "celular" }, error: null });
    expect(await sendCourierPushTest()).toBe("celular");
    invoke.fn.mockResolvedValueOnce({ data: null, error: new Error("sem internet") });
    expect(await sendCourierPushTest()).toBe("falhou");
    invoke.fn.mockRejectedValueOnce(new Error("sem internet"));
    expect(await sendCourierPushTest()).toBe("falhou");
  });

  it("lê a linha de novo depois que o teste vai", async () => {
    vi.useFakeTimers();
    expect(await sendCourierPushTest()).toBe("ok");
    push.readPushState.mockClear();
    await vi.advanceTimersByTimeAsync(TEST_READ_AGAIN_MS - 1000);
    expect(push.readPushState).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(push.readPushState).toHaveBeenCalledWith("entregador");
  });

  it("o endereço venceu: a linha volta para Desligado e o Ligar pega um endereço novo", async () => {
    expect(await sendCourierPushTest()).toBe("ok");
    // The function took the address out of the banco: the line reads off.
    push.readPushState.mockResolvedValue("desligado");
    expect(await readCourierPush()).toBe("desligado");
    expect(courierPushNow()).toBe("desligado");
    expect(await turnOnCourierPush()).toBe(true);
    expect(push.dropPushSubscription).toHaveBeenCalledWith("https://push.exemplo/este-celular");
    expect(push.dropPushSubscription.mock.invocationCallOrder[0]).toBeLessThan(
      push.turnOnPush.mock.invocationCallOrder[0]!,
    );
    // Only once: the new address is not let go.
    await turnOnCourierPush();
    expect(push.dropPushSubscription).toHaveBeenCalledTimes(1);
  });

  it("desligado por ele, depois do teste: o endereço não é trocado", async () => {
    expect(await sendCourierPushTest()).toBe("ok");
    markTurnedOff(true);
    push.readPushState.mockResolvedValue("desligado");
    await readCourierPush();
    markTurnedOff(false);
    await turnOnCourierPush();
    expect(push.dropPushSubscription).not.toHaveBeenCalled();
  });

  it("o teste chegou (a linha continua ligada): depois de um tempo, nada muda", async () => {
    vi.useFakeTimers();
    expect(await sendCourierPushTest()).toBe("ok");
    await vi.advanceTimersByTimeAsync(TEST_WINDOW_MS + 1000);
    expect(courierPushNow()).toBe("ligado");
    push.readPushState.mockResolvedValue("desligado");
    await readCourierPush();
    await turnOnCourierPush();
    expect(push.dropPushSubscription).not.toHaveBeenCalled();
  });

  it("Sair esquece o teste deste celular", async () => {
    expect(await sendCourierPushTest()).toBe("ok");
    forgetCourierPush();
    push.readPushState.mockResolvedValue("desligado");
    await readCourierPush();
    await turnOnCourierPush();
    expect(push.dropPushSubscription).not.toHaveBeenCalled();
  });

  it("o botão só aparece com o aviso ligado, e a frase do Pronto aparece depois do toque", () => {
    const row = read("src/components/CourierPush.tsx");
    expect(row).toContain('{state === "ligado" && (');
    expect(row).toContain("{COURIER_PUSH_TEXT.testButton}");
    expect(row).toContain('<div role="status"');
    expect(row).toMatch(/\{sent && \([\s\S]*testSent[\s\S]*testTip/);
    const hook = read("src/components/useCourierPush.ts");
    expect(hook).toContain("const ok = await turnOnCourierPush().catch(() => false);");
    expect(hook).toContain(
      "notify(COURIER_PUSH_TEXT.testFailed, COURIER_PUSH_TEXT.testTurnOnAgain)",
    );
  });
});

describe("Etapa 96: o aviso de novo toca de novo", () => {
  type Shown = { title: string; options: Record<string, unknown> };
  function serviceWorker() {
    const handlers: Record<string, (event: unknown) => void> = {};
    const shown: Shown[] = [];
    const self = {
      addEventListener: (name: string, handler: (event: unknown) => void) => {
        handlers[name] = handler;
      },
      registration: {
        showNotification: async (title: string, options: Record<string, unknown>) => {
          shown.push({ title, options });
        },
      },
    };
    runInNewContext(read("public/sw.js"), { self });
    const arrive = (aviso: unknown) =>
      handlers["push"]!({
        data: { json: () => aviso },
        waitUntil: () => undefined,
      });
    return { arrive, shown };
  }

  it("o chamado e o teste tocam e vibram de novo", () => {
    const { arrive, shown } = serviceWorker();
    arrive({ title: "Pedido pronto", body: "Pedido 1050", tag: "zupt-entregador-1050" });
    arrive({ title: "Aviso de teste", body: "Tudo certo", tag: "zupt-entregador-teste" });
    for (const one of shown) {
      expect(one.options["renotify"]).toBe(true);
      expect(one.options["vibrate"]).toEqual([300, 150, 300, 150, 300]);
    }
    expect(shown[0]?.options["data"]).toEqual({ url: "/" });
  });

  it("o aviso da loja e o do cliente continuam como antes", () => {
    const { arrive, shown } = serviceWorker();
    arrive({ title: "Pedido novo", tag: "zupt-loja-1050", url: "/painel/brasa/pedido/1050" });
    arrive({ title: "Pedido aceito", tag: "zupt-cliente-1050", url: "/pedido/1050" });
    arrive({ title: "Sem marca" });
    for (const one of shown) {
      expect(one.options).not.toHaveProperty("renotify");
      expect(one.options).not.toHaveProperty("vibrate");
    }
    expect(shown.map((one) => one.title)).toEqual(["Pedido novo", "Pedido aceito", "Sem marca"]);
    expect(shown[0]?.options["data"]).toEqual({ url: "/painel/brasa/pedido/1050" });
  });
});

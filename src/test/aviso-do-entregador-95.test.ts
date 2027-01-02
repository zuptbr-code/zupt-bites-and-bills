// Etapa 95 do plano do aviso do entregador (docs/plano-aviso-entregador.md; o dono mandou começar
// em 29/12/2026, com as recomendações D1 e D2): a linha "Aviso com o app fechado" na Conta, a frase
// com "Ligar aviso" em Entregas, o celular pergunta só no "Ligar aviso", o Desligar fica desligado
// e o Sair desliga o aviso deste celular. O aviso da loja e o do cliente não mudam.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.hoisted(() => ({
  pushSupported: vi.fn(() => true),
  readPushState: vi.fn(async () => "ligado" as string | null),
  turnOnPush: vi.fn(async () => true),
  turnOffPush: vi.fn(async () => true),
}));
vi.mock("@/lib/push", async (original) => ({
  ...(await original<typeof import("@/lib/push")>()),
  ...push,
}));

import {
  COURIER_PUSH_TEXT,
  courierPushHasSwitch,
  courierPushNow,
  courierPushNudge,
  courierPushRowText,
  courierWaitingText,
  forgetCourierPush,
  keepCourierPush,
  leaveCourierPush,
  markTurnedOff,
  onCourierPush,
  readCourierPush,
  refreshCourierPush,
  turnedOffHere,
  turnedOffKey,
  turnsOnByItself,
} from "@/lib/aviso-do-entregador";
import { TERMS_VERSION } from "@/lib/account";
import { BANCO_DE_TESTE, BANCO_DE_VERDADE } from "@/lib/bancos";
import type { PushState } from "@/lib/push";

const read = (path: string) => readFileSync(path, "utf8");
const permission = (value: NotificationPermission) =>
  vi.stubGlobal("Notification", { permission: value });

describe("Etapa 95: a linha da Conta, em cada caso deste celular", () => {
  it("as frases de cada caso", () => {
    expect(COURIER_PUSH_TEXT.rowTitle).toBe("Aviso com o app fechado");
    expect(courierPushRowText("ligado")).toBe("Ligado neste celular");
    expect(courierPushRowText("desligado")).toBe("Desligado: o chamado só toca com o app aberto");
    expect(courierPushRowText("bloqueado")).toBe("Bloqueado nas configurações do celular");
    expect(courierPushRowText("iphone")).toBe(
      "No iPhone, o aviso só chega com o Zupz instalado na tela de início",
    );
    expect(courierPushRowText("sem-aviso")).toBe(
      "Este navegador não manda aviso. No Android, abra o Zupz pelo Chrome.",
    );
    expect(COURIER_PUSH_TEXT.whenAvailable).toBe("O chamado chega quando você está Disponível.");
  });

  it("Ligar e Desligar só onde o celular deixa; nos outros, o passo a passo", () => {
    expect(courierPushHasSwitch("ligado")).toBe(true);
    expect(courierPushHasSwitch("desligado")).toBe(true);
    for (const state of ["bloqueado", "iphone", "sem-aviso"] as PushState[]) {
      expect(courierPushHasSwitch(state)).toBe(false);
    }
    expect(COURIER_PUSH_TEXT.howToFree).toBe("Como liberar");
    expect(COURIER_PUSH_TEXT.freeAndroid).toContain("Informações do app");
    expect(COURIER_PUSH_TEXT.freeAndroid).toContain("Notificações e em Permitir");
    expect(COURIER_PUSH_TEXT.freeIphone).toContain("Ajustes");
    expect(COURIER_PUSH_TEXT.installIphone[0]).toBe(
      "Toque em Compartilhar e depois em Adicionar à Tela de Início.",
    );
    // No iPhone, o app da tela de início tem a sua própria entrada.
    expect(COURIER_PUSH_TEXT.installIphone[1]).toContain("entre na sua conta");
  });
});

describe("Etapa 95 (D1): a frase de Entregas, Disponível e sem nada para pegar", () => {
  it("com o aviso ligado (ou ainda lendo), a frase de antes", () => {
    const before = "Nenhuma entrega para pegar agora. Quando uma loja chamar, o celular toca.";
    expect(courierWaitingText("ligado")).toBe(before);
    expect(courierWaitingText(null)).toBe(before);
    expect(courierPushNudge("ligado")).toBeNull();
    expect(courierPushNudge(null)).toBeNull();
  });

  it("desligado: a frase e o botão Ligar aviso", () => {
    expect(courierWaitingText("desligado")).toBe(
      "Nenhuma entrega para pegar agora. Com o aviso desligado, o chamado só toca com o app aberto.",
    );
    expect(courierPushNudge("desligado")?.button).toBe("ligar");
    expect(COURIER_PUSH_TEXT.turnOn).toBe("Ligar aviso");
  });

  it("bloqueado, iPhone sem o app e navegador sem aviso: Como ligar abre a linha da Conta", () => {
    for (const state of ["bloqueado", "iphone", "sem-aviso"] as PushState[]) {
      expect(courierPushNudge(state)?.button).toBe("como-ligar");
    }
    expect(COURIER_PUSH_TEXT.howToTurnOn).toBe("Como ligar");
    const component = read("src/components/CourierPush.tsx");
    expect(component).toContain('to="/entregador/conta"');
    expect(component).toContain("hash={COURIER_PUSH_ROW_ID}");
    expect(component).toContain('export const COURIER_PUSH_ROW_ID = "aviso"');
  });

  it("Entregas usa a frase só no vazio de Para pegar; com pedidos e Indisponível, como antes", () => {
    const page = read("src/routes/entregador.index.tsx");
    expect(page).toContain("<CourierWaiting />");
    expect(page).toContain("Você está indisponível. Ligue o Disponível para receber chamados.");
    expect(page).toMatch(/<PickUpCard\s+key=\{order\.number\}/);
    expect(page).not.toContain("Quando uma loja chamar, o celular toca.");
  });
});

describe("Etapa 95 (D2): o celular pergunta só no Ligar aviso", () => {
  it("o app guarda o aviso sozinho só com o celular já deixando e sem o Desligar", () => {
    expect(turnsOnByItself("granted", false)).toBe(true);
    expect(turnsOnByItself("granted", true)).toBe(false);
    expect(turnsOnByItself("default", false)).toBe(false);
    expect(turnsOnByItself("denied", false)).toBe(false);
    expect(turnsOnByItself(null, false)).toBe(false);
  });

  it("o app do entregador não pergunta mais no primeiro toque; o Painel da loja continua", () => {
    const frame = read("src/components/Courier.tsx");
    expect(frame).toContain("useCourierPushAuto(courierApp.session)");
    expect(frame).not.toContain('usePushAlerts("entregador"');
    expect(read("src/components/Panel.tsx")).toContain('usePushAlerts("loja", storeSignedIn)');
    // O gancho novo não ouve toque nenhum: o celular só pergunta no turnOnPush do Ligar.
    const hook = read("src/components/useCourierPush.ts");
    expect(hook).not.toContain('addEventListener("click"');
    expect(hook).toContain("markTurnedOff(false);");
  });

  it("a marca do Desligar fica no aparelho, uma por banco", () => {
    expect(turnedOffKey(BANCO_DE_TESTE)).toBe("zupt:aviso-entregador-desligado");
    expect(BANCO_DE_VERDADE && turnedOffKey(BANCO_DE_VERDADE)).toBe(
      "zupt:verdade:aviso-entregador-desligado",
    );
    markTurnedOff(true);
    expect(turnedOffHere()).toBe(true);
    markTurnedOff(false);
    expect(turnedOffHere()).toBe(false);
  });
});

describe("Etapa 95: o aviso de todas as telas do app do entregador", () => {
  beforeEach(() => {
    forgetCourierPush();
    markTurnedOff(false);
    vi.clearAllMocks();
    push.pushSupported.mockReturnValue(true);
    push.readPushState.mockResolvedValue("ligado");
    push.turnOnPush.mockResolvedValue(true);
    push.turnOffPush.mockResolvedValue(true);
    permission("granted");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    markTurnedOff(false);
  });

  it("ao abrir, com o celular deixando: guarda o aviso de novo, uma vez por conta", async () => {
    await keepCourierPush("rafael@exemplo.com");
    expect(push.turnOnPush).toHaveBeenCalledTimes(1);
    expect(push.turnOnPush).toHaveBeenCalledWith("entregador");
    expect(courierPushNow()).toBe("ligado");
    await keepCourierPush("rafael@exemplo.com");
    expect(push.turnOnPush).toHaveBeenCalledTimes(1);
  });

  it("ao abrir, sem o celular deixar ainda: não pergunta, só lê", async () => {
    permission("default");
    push.readPushState.mockResolvedValue("desligado");
    await keepCourierPush("rafael@exemplo.com");
    expect(push.turnOnPush).not.toHaveBeenCalled();
    expect(courierPushNow()).toBe("desligado");
  });

  it("Desligar fica desligado: ao abrir de novo, o app não liga sozinho", async () => {
    markTurnedOff(true);
    push.readPushState.mockResolvedValue("desligado");
    await keepCourierPush("rafael@exemplo.com");
    expect(push.turnOnPush).not.toHaveBeenCalled();
    await refreshCourierPush();
    expect(push.turnOnPush).not.toHaveBeenCalled();
    expect(courierPushNow()).toBe("desligado");
  });

  it("de volta ao app depois de liberar nas configurações: liga sozinho", async () => {
    permission("denied");
    push.readPushState.mockResolvedValue("bloqueado");
    await keepCourierPush("rafael@exemplo.com");
    expect(courierPushNow()).toBe("bloqueado");
    permission("granted");
    push.readPushState.mockResolvedValue("ligado");
    await refreshCourierPush();
    expect(push.turnOnPush).toHaveBeenCalledTimes(1);
    expect(courierPushNow()).toBe("ligado");
  });

  it("sem internet, a linha não diz Desligado por engano: fica como estava", async () => {
    await readCourierPush();
    expect(courierPushNow()).toBe("ligado");
    push.readPushState.mockResolvedValue(null);
    await readCourierPush();
    expect(courierPushNow()).toBe("ligado");
  });

  it("só a última leitura vale", async () => {
    let first: (value: string | null) => void = () => {};
    push.readPushState.mockImplementationOnce(
      () => new Promise<string | null>((done) => (first = done)),
    );
    const old = readCourierPush();
    push.readPushState.mockResolvedValueOnce("ligado");
    await readCourierPush();
    first("desligado");
    await old;
    expect(courierPushNow()).toBe("ligado");
  });

  it("todas as telas ficam sabendo na hora", async () => {
    const seen: (PushState | null)[] = [];
    const stop = onCourierPush(() => seen.push(courierPushNow()));
    await readCourierPush();
    stop();
    await readCourierPush();
    expect(seen).toEqual(["ligado"]);
  });

  it("Sair tira o aviso deste celular antes de sair, sem pôr a marca do Desligar", async () => {
    await keepCourierPush("rafael@exemplo.com");
    await leaveCourierPush();
    expect(push.turnOffPush).toHaveBeenCalledWith("entregador");
    expect(courierPushNow()).toBeNull();
    expect(turnedOffHere()).toBe(false);
    // Entrando de novo neste celular, o aviso volta sozinho (o celular já deixa).
    await keepCourierPush("rafael@exemplo.com");
    expect(push.turnOnPush).toHaveBeenCalledTimes(2);
  });

  it("Sair sem internet não prende ninguém: espera no máximo 4 segundos", async () => {
    vi.useFakeTimers();
    push.turnOffPush.mockImplementation(() => new Promise<boolean>(() => {}));
    let left = false;
    const leaving = leaveCourierPush().then(() => (left = true));
    await vi.advanceTimersByTimeAsync(3900);
    expect(left).toBe(false);
    await vi.advanceTimersByTimeAsync(200);
    await leaving;
    expect(left).toBe(true);
    vi.useRealTimers();
  });

  it("o Sair do app chama o Sair do aviso antes da entrada sair do aparelho", () => {
    const app = read("src/components/AppProvider.tsx");
    expect(app).toContain('void leaveCourierPush().then(() => signOutArea("entregador"));');
    expect(app).toContain("forgetCourierPush();");
  });
});

describe("Etapa 95: a Conta, a Política e a versão dos textos", () => {
  it("a linha fica na Conta, antes de Manter a tela ligada", () => {
    const conta = read("src/routes/entregador.conta.tsx");
    const row = conta.indexOf("<CourierPushRow />");
    expect(row).toBeGreaterThan(0);
    expect(row).toBeLessThan(conta.indexOf(">Manter a tela ligada<"));
  });

  it("a frase do aviso na Política vale para todos, com o Sair", () => {
    // Ajuste dos avisos (fonte da verdade 7.283): o Sair das três áreas tira o aviso.
    expect(read("src/routes/privacidade.tsx")).toContain(
      "Se você ligar o aviso no celular, guardamos o endereço de aviso deste celular só para mandar os avisos do Zupz: as mudanças do seu pedido, o chamado para o entregador e o pedido novo para a loja. Desligando ou tocando em Sair, ele é apagado.",
    );
    expect(TERMS_VERSION >= "2026-12-29").toBe(true);
  });

  it("o cliente continua com a sua linha, como na Etapa 73", () => {
    const customer = read("src/components/useCustomerPush.ts");
    expect(customer).toContain('pushStateOf("cliente")');
    expect(read("src/lib/push.ts")).toContain('return (await readPushState(area)) ?? "desligado";');
  });
});

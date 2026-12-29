// Etapa 95 do plano do aviso do entregador (docs/plano-aviso-entregador.md; o dono mandou começar
// em 29/12/2026, com as recomendações D1 e D2): o aviso com o app fechado à vista no app do
// entregador. As frases da linha da Conta e da frase de Entregas, o que cada caso mostra e a
// marca "ele desligou neste celular".
// Etapa 96: o "Testar o aviso" e o endereço do aviso que não recebe mais.
import { currentBanco, type Banco } from "./bancos";
import {
  dropPushSubscription,
  pushEndpoint,
  pushSupported,
  readPushState,
  turnOffPush,
  turnOnPush,
  type PushState,
} from "./push";
import { deviceStore } from "./storage";
import { supabaseFor } from "./supabase";

/** The texts of the line of the Conta and of the phrase of Entregas. */
export const COURIER_PUSH_TEXT = {
  rowTitle: "Aviso com o app fechado",
  rowOn: "Ligado neste celular",
  rowOff: "Desligado: o chamado só toca com o app aberto",
  rowBlocked: "Bloqueado nas configurações do celular",
  rowIphone: "No iPhone, o aviso só chega com o Zupz instalado na tela de início",
  rowNoPush: "Este navegador não manda aviso. No Android, abra o Zupz pelo Chrome.",
  howToFree: "Como liberar",
  freeAndroid:
    "Toque no desenho ao lado do endereço do site (o cadeado ou os ajustes) ou, com o app instalado, segure o ícone do Zupz e toque em Informações do app. Depois, toque em Notificações e em Permitir.",
  freeIphone:
    "Abra os Ajustes do iPhone, toque em Notificações e em Zupz, e ligue Permitir Notificações.",
  installIphone: [
    "Toque em Compartilhar e depois em Adicionar à Tela de Início.",
    "Abra o Zupz pelo ícone, entre na sua conta e ligue o aviso aqui na Conta.",
  ],
  whenAvailable: "O chamado chega quando você está Disponível.",
  on: "Aviso ligado neste celular",
  onText: "O chamado chega mesmo com o app fechado.",
  failed: "Não deu para ligar o aviso",
  failedText: "Tente de novo daqui a pouco.",
  offFailed: "Não deu para desligar o aviso",
  waiting: "Nenhuma entrega para pegar agora.",
  rings: "Quando uma loja chamar, o celular toca.",
  offNudge: "Com o aviso desligado, o chamado só toca com o app aberto.",
  turnOn: "Ligar aviso",
  howToTurnOn: "Como ligar",
  // Etapa 96: Testar o aviso (na Conta, com o aviso ligado neste celular).
  testButton: "Testar o aviso",
  testSent: "Pronto. Apague a tela e espere: o aviso de teste chega em uns 10 segundos.",
  testTip: "Não chegou? Veja se o celular não está no Não perturbe ou na economia de bateria.",
  testFailed: "Não deu para mandar o teste",
  testTurnOnAgain: "Ligue o aviso de novo.",
} as const;

/** What the line of the Conta says in each case. */
export function courierPushRowText(state: PushState): string {
  switch (state) {
    case "ligado":
      return COURIER_PUSH_TEXT.rowOn;
    case "desligado":
      return COURIER_PUSH_TEXT.rowOff;
    case "bloqueado":
      return COURIER_PUSH_TEXT.rowBlocked;
    case "iphone":
      return COURIER_PUSH_TEXT.rowIphone;
    case "sem-aviso":
      return COURIER_PUSH_TEXT.rowNoPush;
  }
}

/** Ligar and Desligar only where this phone can (the others show how to). */
export function courierPushHasSwitch(state: PushState) {
  return state === "ligado" || state === "desligado";
}

/**
 * Entregas (D1), with him Disponível and nothing to pick up: what goes in place of "Quando uma
 * loja chamar, o celular toca.". Null keeps that phrase: the aviso is on, or it is still being
 * read. "ligar" asks the phone right there; "como-ligar" opens the line of the Conta.
 */
export type CourierPushNudge = { text: string; button: "ligar" | "como-ligar" };

export function courierPushNudge(state: PushState | null): CourierPushNudge | null {
  if (state === null || state === "ligado") return null;
  return {
    text: COURIER_PUSH_TEXT.offNudge,
    button: state === "desligado" ? "ligar" : "como-ligar",
  };
}

/** The phrase under "Nenhuma entrega para pegar agora." in Entregas. */
export function courierWaitingText(state: PushState | null) {
  const nudge = courierPushNudge(state);
  return `${COURIER_PUSH_TEXT.waiting} ${nudge ? nudge.text : COURIER_PUSH_TEXT.rings}`;
}

/**
 * D2 and "Desligar fica desligado": the app keeps the address of the aviso by itself only when
 * the phone already allows it and he did not turn it off on this phone. It never asks by itself:
 * the phone asks only on "Ligar aviso".
 */
export function turnsOnByItself(permission: NotificationPermission | null, turnedOff: boolean) {
  return permission === "granted" && !turnedOff;
}

/** Where the mark "ele desligou neste celular" stays on the device (each banco has its own). */
export function turnedOffKey(banco: Banco) {
  return `${banco.devicePrefix}:aviso-entregador-desligado`;
}

/** Whether he turned the aviso off on this phone (Desligar, in the Conta). */
export function turnedOffHere() {
  try {
    return deviceStore()?.getItem(turnedOffKey(currentBanco())) === "1";
  } catch {
    return false;
  }
}

/** Desligar puts the mark; Ligar takes it out. Sair does not touch it. */
export function markTurnedOff(off: boolean) {
  try {
    const device = deviceStore();
    if (off) device?.setItem(turnedOffKey(currentBanco()), "1");
    else device?.removeItem(turnedOffKey(currentBanco()));
  } catch {
    // A phone without storage: the aviso still turns on and off, only not remembered.
  }
}

// How the aviso is on this phone, for every screen of the courier app at once (the Conta and
// Entregas): read when the app opens, again after Ligar and Desligar and when he comes back to
// the app. Null while it is not known yet.
let known: PushState | null = null;
let reads = 0;
let keptFor: string | null = null;
const listeners = new Set<() => void>();
// Etapa 96: the last test of this phone, and an address the push service said no longer works.
let tested: { endpoint: string; at: number } | null = null;
let dead: string | null = null;

function publish(next: PushState | null) {
  known = next;
  for (const listener of listeners) listener();
}

export function courierPushNow() {
  return known;
}

export function onCourierPush(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Reads the aviso of this phone again. Only the last read counts; without internet, it stays. */
export async function readCourierPush(): Promise<PushState | null> {
  const mine = ++reads;
  const next = await readPushState("entregador").catch(() => null);
  if (mine === reads && next !== null) {
    noticeDeadAddress(next);
    publish(next);
  }
  return next;
}

/**
 * Etapa 96: a test went, and then the line reads off, without his Desligar: the push service said
 * this address no longer works and the function took it out of the banco.
 */
function noticeDeadAddress(next: PushState) {
  if (!tested) return;
  if (Date.now() - tested.at > TEST_WINDOW_MS) {
    tested = null;
  } else if (next === "desligado" && !turnedOffHere()) {
    dead = tested.endpoint;
    tested = null;
  }
}

/**
 * Ligar, and the app by itself: an address that no longer works is let go first, so the phone
 * gets a new one (Etapa 96: "basta ligar de novo").
 */
export async function turnOnCourierPush(): Promise<boolean> {
  if (dead) {
    const old = dead;
    dead = null;
    await dropPushSubscription(old).catch(() => undefined);
  }
  return turnOnPush("entregador");
}

/** Whether the app keeps the address of the aviso by itself now (D2 and the mark of Desligar). */
function keepsByItself() {
  return pushSupported() && turnsOnByItself(Notification.permission, turnedOffHere());
}

/**
 * Each time the app opens (and after entering again): when the phone already allows it and he
 * did not turn it off here, the app keeps the address of the aviso again, so a new address of the
 * phone is not lost. It never asks the phone by itself (D2).
 */
export async function keepCourierPush(email: string) {
  if (keptFor === email) {
    if (known === null) await readCourierPush();
    return;
  }
  keptFor = email;
  if (keepsByItself()) await turnOnCourierPush().catch(() => false);
  await readCourierPush();
}

/** Back to the app (the phone's settings may have changed): reads again, and keeps it on. */
export async function refreshCourierPush() {
  if (known !== "ligado" && keepsByItself()) await turnOnCourierPush().catch(() => false);
  return readCourierPush();
}

/** After Sair or Excluir minha conta: the next account of this phone starts from nothing. */
export function forgetCourierPush() {
  keptFor = null;
  tested = null;
  reads++;
  publish(null);
}

/**
 * Sair (Etapa 95): this phone stops getting the calls of the account it left. The banco only
 * lets each one take out his own line, so it goes before leaving. It waits at most 4 seconds
 * (without internet, he still leaves). The mark of Desligar is not touched: entering again, the
 * aviso comes back by itself if the phone allows it and he had not turned it off.
 */
export async function leaveCourierPush() {
  forgetCourierPush();
  await Promise.race([
    turnOffPush("entregador").catch(() => false),
    new Promise((done) => setTimeout(done, 4000)),
  ]);
}

/** Etapa 96: how the "Testar o aviso" went. "celular": this phone's aviso is not in the banco. */
export type CourierTestResult = "ok" | "celular" | "falhou";

/** The line is read again a little after the test goes (at about 10 seconds). */
export const TEST_READ_AGAIN_MS = 16_000;
/** Up to this long after the test, a line read off means the address no longer works. */
export const TEST_WINDOW_MS = 60_000;

/**
 * Testar o aviso: the function "avisos" sends an aviso de teste only to this phone, and only if
 * it is his (the function checks who asks). It answers at once and sends it about 10 seconds
 * later, so there is time to turn the screen off.
 */
export async function sendCourierPushTest(): Promise<CourierTestResult> {
  const endpoint = await pushEndpoint().catch(() => null);
  if (!endpoint) return "celular";
  try {
    const { data, error } = await supabaseFor("entregador").functions.invoke("avisos", {
      body: { kind: "teste", endpoint },
    });
    if (error) return "falhou";
    const answer = data as { ok?: boolean; why?: string } | null;
    if (answer?.why === "celular") return "celular";
    if (answer?.ok !== true) return "falhou";
  } catch {
    return "falhou";
  }
  tested = { endpoint, at: Date.now() };
  setTimeout(() => void readCourierPush(), TEST_READ_AGAIN_MS);
  return "ok";
}

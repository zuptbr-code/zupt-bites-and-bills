// Etapa 54 (B6): os avisos com o app fechado (Web Push). The public key of the Zupt's avisos is
// not a secret; the private one is only in the Supabase (secrets of the function "avisos").
import { BANCO_DE_TESTE, currentBanco } from "./bancos";
import { supabaseFor } from "./supabase";

/** The public key of the banco de teste (each banco has its own: `src/lib/bancos.ts`). */
export const PUSH_PUBLIC_KEY = BANCO_DE_TESTE.pushPublicKey;

/**
 * Who gets avisos with the app closed: the store (pedido novo), the courier (chamado) and, since
 * the Etapa 73 (plano do fechamento final), the customer (the steps of his order).
 */
export type PushArea = "loja" | "entregador" | "cliente";

/** The key, as the browser wants it (the base64 of the web turned into bytes). */
export function keyBytes(key: string) {
  const base64 = (key + "=".repeat((4 - (key.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

/** The row of public.push_subscriptions for this phone. */
export function subscriptionRow(subscription: PushSubscriptionJSON, area: PushArea) {
  const keys = subscription.keys ?? {};
  if (!subscription.endpoint || !keys["p256dh"] || !keys["auth"]) return null;
  return {
    endpoint: subscription.endpoint,
    area,
    keys: { p256dh: keys["p256dh"], auth: keys["auth"] },
  };
}

/**
 * Whether this phone can get avisos with the app closed. On the iPhone, only with the app
 * installed on the home screen (the browser has no PushManager there).
 */
export function pushSupported() {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

/** Asks the phone for the aviso (when allowed) and keeps its address in the banco. */
export async function turnOnPush(area: PushArea): Promise<boolean> {
  if (!pushSupported()) return false;
  const allowed =
    Notification.permission === "granted" ||
    (Notification.permission === "default" &&
      (await Notification.requestPermission()) === "granted");
  if (!allowed) return false;
  const worker = await navigator.serviceWorker.register("/sw.js");
  await navigator.serviceWorker.ready;
  const subscription =
    (await worker.pushManager.getSubscription()) ??
    (await worker.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(currentBanco().pushPublicKey),
    }));
  const row = subscriptionRow(subscription.toJSON(), area);
  if (!row) return false;
  const table = supabaseFor(area).from("push_subscriptions");
  // Etapa 73: one line per phone and area (the same phone can have the store's and the
  // customer's). A banco not changed yet only knows one line per phone.
  const { error } = await table.upsert(row, { onConflict: "endpoint,area" });
  if (error?.code === OLD_BANCO && area !== "cliente") {
    const again = await supabaseFor(area)
      .from("push_subscriptions")
      .upsert(row, { onConflict: "endpoint" });
    return !again.error;
  }
  return !error;
}

/** The answer of a banco without the Etapa 73: "no line is one per phone and area". */
const OLD_BANCO = "42P10";

/**
 * Etapa 73: how the customer's aviso is on this phone.
 * - "ligado": this phone gets the steps of the orders;
 * - "desligado": it can, with one touch;
 * - "bloqueado": the person said no; only the phone's settings undo it;
 * - "iphone": an iPhone (or iPad) with the Zupt not on the home screen;
 * - "sem-aviso": a browser without avisos (nothing to show).
 */
export type PushState = "ligado" | "desligado" | "bloqueado" | "iphone" | "sem-aviso";

/** An iPhone or iPad (the iPad says it is a Mac, but has touch). */
export function isAppleMobile(userAgent: string, touchPoints = 0) {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
}

/** The aviso of this phone, when it has one. */
async function currentSubscription() {
  const worker = await navigator.serviceWorker.getRegistration("/sw.js");
  return (await worker?.pushManager.getSubscription()) ?? null;
}

/** Etapa 96 (plano do aviso do entregador): the address of this phone's aviso, if it has one. */
export async function pushEndpoint(): Promise<string | null> {
  if (!pushSupported()) return null;
  return (await currentSubscription())?.endpoint ?? null;
}

/**
 * Etapa 96: the push service said this address no longer works (the function took it out of the
 * banco, for every area). The phone lets it go, so the next Ligar gets a new one.
 */
export async function dropPushSubscription(endpoint: string): Promise<void> {
  if (!pushSupported()) return;
  const subscription = await currentSubscription();
  if (subscription?.endpoint === endpoint) await subscription.unsubscribe();
}

export async function pushStateOf(area: PushArea): Promise<PushState> {
  return (await readPushState(area)) ?? "desligado";
}

/**
 * Etapa 95 (plano do aviso do entregador): like `pushStateOf`, but null when the banco could not
 * be read (without internet, for example), so the courier app does not say "Desligado" by
 * mistake. The customer's line keeps `pushStateOf`, as in the Etapa 73.
 */
export async function readPushState(area: PushArea): Promise<PushState | null> {
  if (!pushSupported()) {
    return isAppleMobile(navigator.userAgent, navigator.maxTouchPoints) ? "iphone" : "sem-aviso";
  }
  if (Notification.permission === "denied") return "bloqueado";
  if (Notification.permission !== "granted") return "desligado";
  const subscription = await currentSubscription();
  if (!subscription) return "desligado";
  const { data, error } = await supabaseFor(area)
    .from("push_subscriptions")
    .select("endpoint")
    .eq("endpoint", subscription.endpoint)
    .eq("area", area)
    .maybeSingle();
  if (error) return null;
  return data ? "ligado" : "desligado";
}

/**
 * Etapa 73: Desligar. Only this area's line goes: the phone keeps the store's (or courier's)
 * aviso when it has one.
 */
export async function turnOffPush(area: PushArea): Promise<boolean> {
  if (!pushSupported()) return false;
  const subscription = await currentSubscription();
  if (!subscription) return true;
  const { error } = await supabaseFor(area)
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", subscription.endpoint)
    .eq("area", area);
  return !error;
}

/** The most the Sair waits for the banco (without internet, the person still leaves). */
export const LEAVE_PUSH_WAIT_MS = 4000;

/**
 * Ajuste dos avisos (o dono aprovou em 02/01/2027, fonte da verdade 7.283): Sair, in the Painel da
 * loja and in the customer's app. This phone stops getting the avisos of the account that left:
 * only this area's line goes, as in Desligar. The banco only lets each one take out his own line,
 * so it goes before leaving. Like the courier's Sair (Etapa 95 of the plano do aviso do
 * entregador), it waits at most 4 seconds.
 */
export async function leavePush(area: PushArea): Promise<void> {
  await Promise.race([
    turnOffPush(area).catch(() => false),
    new Promise((done) => setTimeout(done, LEAVE_PUSH_WAIT_MS)),
  ]);
}

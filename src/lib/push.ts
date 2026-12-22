// Etapa 54 (B6): os avisos com o app fechado (Web Push). The public key of the Zupt's avisos is
// not a secret; the private one is only in the Supabase (secrets of the function "avisos").
import { BANCO_DE_TESTE, currentBanco } from "./bancos";
import { supabaseFor } from "./supabase";

/** The public key of the banco de teste (each banco has its own: `src/lib/bancos.ts`). */
export const PUSH_PUBLIC_KEY = BANCO_DE_TESTE.pushPublicKey;

/** Who gets avisos with the app closed: the store (pedido novo) and the courier (chamado). */
export type PushArea = "loja" | "entregador";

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
  const { error } = await supabaseFor(area)
    .from("push_subscriptions")
    .upsert(row, { onConflict: "endpoint" });
  return !error;
}

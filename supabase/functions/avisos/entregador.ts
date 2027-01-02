// Etapa 96 do plano do aviso do entregador (o dono mandou começar em 29/12/2026: "Pode começar"):
// as regras do aviso do entregador que a função de avisos confere. O chamado ("Pedido pronto"),
// o aviso de teste (só para o celular de quem pediu) e quem pode chamar de novo (só o dono da
// loja do pedido, com o pedido pronto para entrega e alguém chamado). Sem nada de fora: o teste
// do app lê este arquivo.

/** What the chamado needs from the order (the row of public.orders). */
export type CourierOrder = {
  number: number;
  store_slug: string;
  status: string;
  data: { called?: unknown; pickup?: unknown } | null;
};

/** Who the store called: all its couriers, or one of them (by the phone). */
export type CourierCall = "todos" | { phone: string };

export type CourierAviso = { title: string; body: string; url: string; tag: string };

/** Who the order calls, or null when nobody ("ninguem", nothing or something damaged). */
export function courierCallOf(order: Pick<CourierOrder, "data">): CourierCall | null {
  const called = order.data?.called;
  if (called === "todos") return "todos";
  if (typeof called === "object" && called !== null) {
    const phone = (called as { phone?: unknown }).phone;
    if (typeof phone === "string" && phone.replace(/\D/g, "") !== "") return { phone };
  }
  return null;
}

/** The chamado, as since the Etapa 54: "Pedido pronto", "Pedido 1050 na Curto Burguer". */
export function courierAviso(order: Pick<CourierOrder, "number">, storeName: string): CourierAviso {
  return {
    title: "Pedido pronto",
    body: `Pedido ${order.number} na ${storeName}`,
    url: `/entregador/entrega/${order.number}`,
    tag: `zupt-entregador-${order.number}`,
  };
}

/** The aviso de teste: touching it opens the Conta. */
export const TEST_AVISO: CourierAviso = {
  title: "Aviso de teste",
  body: "Tudo certo: o chamado vai chegar neste celular, mesmo com o app fechado.",
  url: "/entregador/conta",
  tag: "zupt-entregador-teste",
};

/** The aviso de teste waits a little, so there is time to turn the screen off. */
export const TEST_DELAY_MS = 10_000;

/** Why the Chamar de novo sends nothing. */
export type CallAgainRefusal = "pedido" | "loja" | "etapa" | "ninguem";

/**
 * Chamar de novo: only the owner of the store of the order, with the order Pronto para retirar
 * for delivery (not picked up at the store) and someone called. Null when it can go.
 */
export function callAgainRefusal(
  order: CourierOrder | null,
  storeOwner: string | null | undefined,
  who: string,
): CallAgainRefusal | null {
  if (!order) return "pedido";
  if (!storeOwner || storeOwner !== who) return "loja";
  if (order.status !== "pronto" || order.data?.pickup === true) return "etapa";
  return courierCallOf(order) ? null : "ninguem";
}

const digits = (phone: string) => phone.replace(/\D/g, "");

/**
 * The accounts that get the chamado: the called couriers (all of the store, from its links, or
 * the one chosen) who are Disponível now.
 */
export function calledCouriers(
  call: CourierCall,
  linkedPhones: string[],
  couriers: { user_id: string; phone: string | null; available: boolean | null }[],
): string[] {
  const phones = (call === "todos" ? linkedPhones : [call.phone]).map(digits);
  return couriers
    .filter((one) => {
      const phone = digits(one.phone ?? "");
      return one.available === true && phone !== "" && phones.includes(phone);
    })
    .map((one) => one.user_id);
}

// --- Etapa 117 (plano do "Aceitar" e "Recusar" no aviso do entregador) ---------------------

/** How long the Recusar of a chamado works: the chamado is for now. */
export const DECLINE_MINUTES = 60;

/** What the Recusar of one courier's aviso sends back: the order, the account and the senha. */
export type DeclineTicket = { number: number; user: string; exp: number; token: string };

const encoder = new TextEncoder();

function base64url(bytes: ArrayBuffer) {
  let text = "";
  for (const byte of new Uint8Array(bytes)) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** The senha of one Recusar: only for this order, this account and until `exp`. */
export async function declineToken(secret: string, number: number, user: string, exp: number) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`recusar:${number}:${user}:${exp}`),
  );
  return base64url(signed);
}

/** The Recusar that goes inside the aviso of this courier. */
export async function declineTicket(
  secret: string,
  number: number,
  user: string,
  now: number = Date.now(),
): Promise<DeclineTicket> {
  const exp = now + DECLINE_MINUTES * 60_000;
  return { number, user, exp, token: await declineToken(secret, number, user, exp) };
}

/** The order and the account of a Recusar that came back, or null when it does not count. */
export async function validTicket(
  secret: string | null | undefined,
  body: unknown,
  now: number = Date.now(),
): Promise<{ number: number; user: string } | null> {
  if (!secret || typeof body !== "object" || body === null) return null;
  const { number, user, exp, token } = body as Record<string, unknown>;
  if (!Number.isInteger(number) || typeof user !== "string" || !/^[0-9a-f-]{36}$/.test(user)) {
    return null;
  }
  if (typeof exp !== "number" || !Number.isInteger(exp) || typeof token !== "string") return null;
  if (exp < now || exp > now + DECLINE_MINUTES * 60_000) return null;
  const right = await declineToken(secret, number as number, user, exp);
  let diff = right.length === token.length ? 0 : 1;
  for (let i = 0; i < right.length; i++) diff |= right.charCodeAt(i) ^ token.charCodeAt(i);
  return diff === 0 ? { number: number as number, user } : null;
}

/**
 * The chamado of one courier, with his Recusar (the aviso shows "Aceitar" and "Recusar" where
 * the phone allows it; Recusar goes back to `url` without opening the app).
 */
export function courierCallAviso(aviso: CourierAviso, url: string, ticket: DeclineTicket) {
  return { ...aviso, recusar: { url, ...ticket } };
}

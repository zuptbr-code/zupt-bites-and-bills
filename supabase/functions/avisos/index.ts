// Etapa 54 (B6): os avisos com o app fechado. O banco chama esta função quando chega um pedido
// novo (aviso para a loja) ou quando a loja chama entregador (aviso para os entregadores). A
// função confere o pedido de novo no banco antes de mandar, e só manda para os celulares que
// pediram o aviso. As chaves ficam nos segredos do Supabase, nunca no app nem no GitHub.
// Etapa 73 (plano do fechamento final): também o aviso do pedido para o cliente (`cliente.ts`).
// Etapa 96 (plano do aviso do entregador): o app também chama, com a entrada da pessoa: o aviso
// de teste, só para o celular do entregador que pediu, e o Chamar de novo da loja, que manda o
// chamado de novo para os mesmos entregadores (`entregador.ts`). O que o banco pede continua
// igual, sem entrada. Etapa 99 (plano final): o que o banco pede vem com o segredo (`segredo.ts`).
// Etapa 117 (plano do "Aceitar" e "Recusar"): o chamado de cada entregador leva o "Recusar" dele,
// com uma senha que só vale para aquele pedido e aquele entregador, por uma hora; o aviso manda
// de volta, sem abrir o app, e a função grava o "Não posso agora" (decline_by_push).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

import { customerAviso, stillAt } from "./cliente.ts";
import {
  calledCouriers,
  callAgainRefusal,
  courierAviso,
  courierCallAviso,
  courierCallOf,
  declineTicket,
  TEST_AVISO,
  TEST_DELAY_MS,
  validTicket,
  type CourierOrder,
} from "./entregador.ts";
import { SECRET_HEADER, sameSecret } from "./segredo.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
// Etapa 117: where the Recusar of the aviso comes back (this same function).
const AVISOS_URL = `${Deno.env.get("SUPABASE_URL")}/functions/v1/avisos`;
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

// Etapa 96: the app calls from the browser, like the function "pedido".
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

// A pedido novo only counts while it is new: the banco calls at once.
const NEW_ORDER_MINUTES = 10;

/** Sends to each phone; a phone that no longer takes avisos leaves the list. */
async function sendTo(subscriptions: { endpoint: string; keys: unknown }[], payload: string) {
  let sent = 0;
  const failed: number[] = [];
  for (const one of subscriptions) {
    try {
      await webpush.sendNotification(
        { endpoint: one.endpoint, keys: one.keys as { p256dh: string; auth: string } },
        payload,
      );
      sent += 1;
    } catch (error) {
      // The phone turned the aviso off or the app was removed: that address no longer works.
      const status = (error as { statusCode?: number }).statusCode;
      failed.push(status ?? 0);
      if (status === 404 || status === 410) {
        await db.from("push_subscriptions").delete().eq("endpoint", one.endpoint);
      }
    }
  }
  return { sent, found: subscriptions.length, failed };
}

/** Etapa 73: the step the order reached, on the customer's phones (area "cliente"). */
async function toCustomer(number: number, asked: string) {
  const { data: order } = await db
    .from("orders")
    .select("number, store_slug, customer_id, status, data")
    .eq("number", number)
    .maybeSingle();
  if (!order || !order.customer_id) return { sent: 0, why: "pedido" };
  if (!stillAt(asked, order.status)) return { sent: 0, why: "etapa" };
  const { data: store } = await db
    .from("stores")
    .select("name")
    .eq("slug", order.store_slug)
    .maybeSingle();
  if (!store) return { sent: 0, why: "loja" };
  const aviso = customerAviso(order, asked, store.name);
  if (!aviso) return { sent: 0, why: "etapa" };
  const { data: subscriptions } = await db
    .from("push_subscriptions")
    .select("endpoint, keys")
    .eq("area", "cliente")
    .eq("user_id", order.customer_id);
  if (!subscriptions?.length) return { sent: 0, why: "ninguem" };
  const payload = JSON.stringify({ ...aviso, tag: `zupt-cliente-${order.number}` });
  return sendTo(subscriptions, payload);
}

/** The chamado ("Pedido pronto") on the phones of the called couriers who are Disponível. */
async function toCouriers(order: CourierOrder, storeName: string) {
  const call = courierCallOf(order);
  if (!call) return { sent: 0, why: "etapa" };
  let linked: string[] = [];
  if (call === "todos") {
    const { data: links } = await db
      .from("courier_links")
      .select("phone_digits")
      .eq("store_slug", order.store_slug)
      .eq("state", "vinculado");
    linked = (links ?? []).map((one) => one.phone_digits);
  }
  const { data: couriers } = await db.from("courier_profiles").select("user_id, phone, available");
  const users = calledCouriers(call, linked, couriers ?? []);
  if (users.length === 0) return { sent: 0, why: "ninguem" };
  const { data: subscriptions } = await db
    .from("push_subscriptions")
    .select("endpoint, keys, user_id")
    .eq("area", "entregador")
    .in("user_id", users);
  // Etapa 117: each courier gets his own Recusar; without the secret, the chamado as before.
  const secret = Deno.env.get("AVISOS_SEGREDO");
  const aviso = courierAviso(order, storeName);
  const total = { sent: 0, found: 0, failed: [] as number[] };
  for (const user of users) {
    const phones = (subscriptions ?? []).filter((one) => one.user_id === user);
    if (phones.length === 0) continue;
    const payload = secret
      ? courierCallAviso(aviso, AVISOS_URL, await declineTicket(secret, order.number, user))
      : aviso;
    const one = await sendTo(phones, JSON.stringify(payload));
    total.sent += one.sent;
    total.found += one.found;
    total.failed.push(...one.failed);
  }
  return total;
}

/** Etapa 96: who is calling, from the entry of the phone (null without one). */
async function whoCalls(req: Request) {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  return data?.user?.id ?? null;
}

/** Work that goes on after the answer (the aviso de teste waits a little). */
const runtime = (globalThis as { EdgeRuntime?: { waitUntil(work: Promise<unknown>): void } })
  .EdgeRuntime;

/**
 * Etapa 96: the aviso de teste, only for this phone and only if it is the courier's who asks.
 * The answer comes at once; the aviso goes about 10 seconds later. A phone that no longer takes
 * avisos leaves the list (sendTo), and the app shows it off.
 */
async function testAviso(who: string, endpoint: unknown) {
  if (typeof endpoint !== "string" || endpoint === "") return json({ error: "celular" }, 400);
  const { data: phone } = await db
    .from("push_subscriptions")
    .select("endpoint, keys")
    .eq("endpoint", endpoint)
    .eq("area", "entregador")
    .eq("user_id", who)
    .maybeSingle();
  if (!phone) return json({ sent: 0, why: "celular" });
  const later = new Promise((done) => setTimeout(done, TEST_DELAY_MS)).then(() =>
    sendTo([phone], JSON.stringify(TEST_AVISO)),
  );
  if (runtime) runtime.waitUntil(later);
  else await later;
  return json({ ok: true, seconds: TEST_DELAY_MS / 1000 });
}

/**
 * Etapa 96: Chamar de novo with the same couriers, by the owner of the store of the order. The
 * banco sees no change then, so it does not send the chamado by itself.
 */
async function callAgain(who: string, number: number) {
  const { data: order } = await db
    .from("orders")
    .select("number, store_slug, status, data")
    .eq("number", number)
    .maybeSingle();
  const { data: store } = order
    ? await db.from("stores").select("name, owner_id").eq("slug", order.store_slug).maybeSingle()
    : { data: null };
  const why = callAgainRefusal(order, store?.owner_id, who);
  if (why) return json({ sent: 0, why }, why === "loja" ? 403 : 200);
  return json(await toCouriers(order!, store!.name));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const body = (await req.json().catch(() => ({}))) as {
    number?: number;
    kind?: string;
    status?: string;
    endpoint?: unknown;
  };
  const { number, kind, status, endpoint } = body;
  // Etapa 117: "Recusar" no aviso, sem abrir o app: vale a senha daquele aviso.
  if (kind === "recusar") {
    const ticket = await validTicket(Deno.env.get("AVISOS_SEGREDO"), body);
    if (!ticket) return json({ error: "senha" }, 401);
    const { data, error } = await db.rpc("decline_by_push", {
      p_number: ticket.number,
      p_user: ticket.user,
    });
    return error ? json({ error: "banco" }, 500) : json({ result: data });
  }
  // Etapa 96: what the app asks needs the entry of the person.
  if (kind === "teste" || kind === "chamar-de-novo") {
    const who = await whoCalls(req);
    if (!who) return json({ error: "entrar" }, 401);
    if (kind === "teste") return testAviso(who, endpoint);
    if (!Number.isInteger(number)) return json({ error: "pedido" }, 400);
    return callAgain(who, number!);
  }
  // Etapa 99: everything else only the banco asks, with the secret.
  if (!sameSecret(req.headers.get(SECRET_HEADER), Deno.env.get("AVISOS_SEGREDO"))) {
    return json({ error: "segredo" }, 401);
  }
  if (!Number.isInteger(number)) return json({ error: "pedido" }, 400);
  if (kind === "cliente") {
    if (typeof status !== "string") return json({ error: "etapa" }, 400);
    return json(await toCustomer(number!, status));
  }
  const { data: order } = await db
    .from("orders")
    .select("number, store_slug, status, data, created_at")
    .eq("number", number)
    .maybeSingle();
  if (!order) return json({ sent: 0, why: "pedido" });
  const { data: store } = await db
    .from("stores")
    .select("name, owner_id")
    .eq("slug", order.store_slug)
    .maybeSingle();
  if (!store) return json({ sent: 0, why: "loja" });

  const fresh = Date.now() - new Date(order.created_at).getTime() < NEW_ORDER_MINUTES * 60_000;
  if (order.status === "pronto" && courierCallOf(order)) {
    return json(await toCouriers(order, store.name));
  }
  if (order.status !== "aguardando" || !fresh) return json({ sent: 0, why: "etapa" });
  if (!store.owner_id) return json({ sent: 0, why: "ninguem" });
  const { data: subscriptions } = await db
    .from("push_subscriptions")
    .select("endpoint, keys")
    .eq("area", "loja")
    .in("user_id", [store.owner_id]);
  const payload = JSON.stringify({
    title: "Pedido novo",
    body: `Pedido ${order.number} na ${store.name}`,
    url: `/painel/${order.store_slug}/pedido/${order.number}`,
    tag: `zupt-loja-${order.number}`,
  });
  return json(await sendTo(subscriptions ?? [], payload));
});

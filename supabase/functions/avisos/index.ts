// Etapa 54 (B6): os avisos com o app fechado. O banco chama esta função quando chega um pedido
// novo (aviso para a loja) ou quando a loja chama entregador (aviso para os entregadores). A
// função confere o pedido de novo no banco antes de mandar, e só manda para os celulares que
// pediram o aviso. As chaves ficam nos segredos do Supabase, nunca no app nem no GitHub.
// Etapa 73 (plano do fechamento final): também o aviso do pedido para o cliente (`cliente.ts`).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

import { customerAviso, stillAt } from "./cliente.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT")!,
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const digits = (phone: string) => phone.replace(/\D/g, "");
const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { "Content-Type": "application/json" } });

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

Deno.serve(async (req) => {
  const { number, kind, status } = (await req.json().catch(() => ({}))) as {
    number?: number;
    kind?: string;
    status?: string;
  };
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

  let area: "loja" | "entregador";
  let users: string[] = [];
  let title: string;
  let url: string;
  const called = order.data?.called as "todos" | "ninguem" | { phone: string } | undefined;
  const fresh = Date.now() - new Date(order.created_at).getTime() < NEW_ORDER_MINUTES * 60_000;
  if (order.status === "aguardando" && fresh) {
    area = "loja";
    users = store.owner_id ? [store.owner_id] : [];
    title = "Pedido novo";
    url = `/painel/${order.store_slug}/pedido/${order.number}`;
  } else if (order.status === "pronto" && called && called !== "ninguem") {
    area = "entregador";
    let phones: string[];
    if (called === "todos") {
      const { data: links } = await db
        .from("courier_links")
        .select("phone_digits")
        .eq("store_slug", order.store_slug)
        .eq("state", "vinculado");
      phones = (links ?? []).map((one) => one.phone_digits);
    } else {
      phones = [digits(called.phone)];
    }
    const { data: couriers } = await db
      .from("courier_profiles")
      .select("user_id, phone, available");
    users = (couriers ?? [])
      .filter((one) => one.available && phones.includes(digits(one.phone)))
      .map((one) => one.user_id);
    title = "Pedido pronto";
    url = `/entregador/entrega/${order.number}`;
  } else {
    return json({ sent: 0, why: "etapa" });
  }
  if (users.length === 0) return json({ sent: 0, why: "ninguem" });

  const { data: subscriptions } = await db
    .from("push_subscriptions")
    .select("endpoint, keys")
    .eq("area", area)
    .in("user_id", users);
  const payload = JSON.stringify({
    title,
    body: `Pedido ${order.number} na ${store.name}`,
    url,
    tag: `zupt-${area}-${order.number}`,
  });
  return json(await sendTo(subscriptions ?? [], payload));
});

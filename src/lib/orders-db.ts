// Etapa 51 (B3, plano do banco): os pedidos ao vivo no banco de TESTE. The app keeps working
// with the same Order (src/lib/orders.ts); this file turns the rows of public.orders,
// public.order_codes, public.order_messages and public.notices into the app's orders,
// conversations and notices, and sends the changes back.
// The banco gives the order its number, its time and its delivery code (place_order); each
// change sends only the parts that changed (save_order), and a new step only counts when the
// order was still in the step this device saw.
import type { ChatMessage, ChatSeen, ChatSide, Chats } from "./chat";
import { clockNow } from "./clock";
import { dayKey, shortDate } from "./dates";
import { placeProblems, type PlaceProblem, type PlaceSent } from "./order-check";
import { readChanged } from "./db-changed";
import { readEvery } from "./db-pages";
import { calledOf, orderStatuses, type Order, type OrderStatus } from "./orders";
import { ownPhoto } from "./photos";
import type { Notice } from "./sample-data";
import { supabaseFor, type SupabaseArea } from "./supabase";

export const ORDER_CHANGED = "Este pedido mudou em outro aparelho. Confira de novo.";

/** Parts of the order that never go to the banco inside the order itself. */
const LOCAL_KEYS = ["deliveryCode", "otherCustomer", "number", "customerId"] as const;

export type OrderRow = {
  number: number;
  customer_id: string | null;
  status: string;
  data: Record<string, unknown>;
};
export type MessageRow = {
  id: string;
  number: number;
  side: string;
  text: string;
  time: string;
  sent_at: string;
};
export type ReadRow = { number: number; side: ChatSide; seen: number };
export type NoticeRow = { id: string; data: Notice; read: boolean; created_at: string };

/**
 * The order of a row: the number and the step of the banco, the code kept apart and, when the
 * order is not of the customer inside this device, "otherCustomer" (it stays out of Pedidos).
 */
export function orderOfRow(row: OrderRow, code: string | null, me: string | null): Order {
  const data = { ...row.data } as Partial<Order>;
  delete data.otherCustomer;
  const mine = me !== null && row.customer_id === me;
  return {
    ...(data as Order),
    // Etapa 58: the courier who cannot see the customer gets no name, phone or street.
    address: data.address ?? "",
    // Etapa 86: an old example photo (Lovable address) opens from the project's own copy.
    ...(typeof data.cardPhoto === "string" ? { cardPhoto: ownPhoto(data.cardPhoto) } : {}),
    number: String(row.number),
    status: row.status as OrderStatus,
    deliveryCode: code ?? "",
    // Polimento 73: who placed it, for "há quanto tempo o cliente não compra" (only in the app).
    ...(row.customer_id ? { customerId: row.customer_id } : {}),
    ...(mine ? {} : { otherCustomer: true as const }),
  };
}

/** Only the parts of the order that changed (a missing part counts as null). */
export function orderPatch(before: Order, after: Order): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const key of keys) {
    if ((LOCAL_KEYS as readonly string[]).includes(key)) continue;
    const was = JSON.stringify((before as Record<string, unknown>)[key] ?? null);
    const now = JSON.stringify((after as Record<string, unknown>)[key] ?? null);
    if (was !== now) patch[key] = (after as Record<string, unknown>)[key] ?? null;
  }
  return patch;
}

/** What goes to the banco when the order is placed (the banco adds number, time and code). */
export function orderToPlace(order: Order): Record<string, unknown> {
  const data: Record<string, unknown> = { ...order };
  for (const key of LOCAL_KEYS) delete data[key];
  return data;
}

/** The conversations, by order number, in the order the messages were sent. */
export function chatsOfRows(rows: MessageRow[]): Chats {
  const chats: Chats = {};
  for (const row of [...rows].sort((a, b) => a.sent_at.localeCompare(b.sent_at))) {
    const message: ChatMessage = {
      id: row.id,
      from: row.side as ChatSide,
      text: row.text,
      time: row.time,
    };
    const key = String(row.number);
    chats[key] = [...(chats[key] ?? []), message];
  }
  return chats;
}

/**
 * The notices, newest first, with "unread" from the banco. A notice saved as "Hoje" on an
 * earlier day goes to "Antes", with its day in place of the time (teste no celular, 31/12/2026).
 */
export function noticesOfRows(rows: NoticeRow[], now: Date = clockNow()): Notice[] {
  return [...rows]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((row) => {
      const notice: Notice = { ...row.data, id: row.id, unread: !row.read };
      const saved = new Date(row.created_at);
      if (notice.group !== "Hoje" || Number.isNaN(saved.getTime())) return notice;
      if (dayKey(saved) === dayKey(now)) return notice;
      return { ...notice, group: "Antes", when: shortDate(saved) };
    });
}

export type LiveData = {
  orders: Order[];
  chats: Chats;
  /** Etapa 54: how many messages of each order each side has seen. */
  seen: ChatSeen;
  /** Null when nobody is inside the customer's app on this device. */
  notices: Notice[] | null;
};

async function userOf(area: SupabaseArea) {
  const { data } = await supabaseFor(area).auth.getSession();
  return data.session?.user.id ?? null;
}

/**
 * Reads the orders, codes and conversations each area inside this device can see (the
 * customer's, the store's, the Zupt's and the courier's), and the customer's notices. Null
 * when the banco does not answer.
 */
const ORDER_COLUMNS = "number, customer_id, status, data, updated_at";
const CONTACT_COLUMNS = "number, customer, address, place, updated_at";

/**
 * Etapa 106, parte 5: an open order can leave an account's view without changing for it (a
 * courier's, when another courier takes it), so the short list brings every open order back.
 */
export const OPEN_ORDER_STATUSES: readonly OrderStatus[] = orderStatuses.filter(
  (status) => status !== "entregue" && status !== "recusado" && status !== "cancelado",
);

export async function loadLiveDb(areas: SupabaseArea[]): Promise<LiveData | null> {
  const me = areas.includes("cliente") ? await userOf("cliente") : null;
  const rows = new Map<number, OrderRow>();
  const codes = new Map<number, string>();
  const messages = new Map<string, MessageRow>();
  const seen: ChatSeen = {};
  const hidden: HiddenRatingRow[] = [];
  const contacts = new Map<number, ContactRow>();
  for (const area of areas) {
    const db = supabaseFor(area);
    // Etapa 106, parte 5: whose rows the device keeps (another account reads the whole lists).
    const owner = (area === "cliente" ? me : await userOf(area)) ?? "";
    // Etapa 102 (plano final, U3): each list in parts of 1.000, in the order of its key, so
    // nothing is lost past 1.000 rows.
    const [orders, orderCodes, chat, reads, ratings, contactRows] = await Promise.all([
      // Etapa 106, parte 2: the orders and the contacts are read again only when they changed.
      readChanged<OrderRow>(
        `${area}:orders`,
        {
          index: () =>
            readEvery(() => db.from("orders").select("number, updated_at").order("number")),
          rows: (wanted) =>
            readEvery(() =>
              db
                .from("orders")
                .select(ORDER_COLUMNS)
                .in(
                  "number",
                  wanted.map((one) => one.number),
                )
                .order("number"),
            ),
          all: () => readEvery(() => db.from("orders").select(ORDER_COLUMNS).order("number")),
          // Etapa 106, parte 5: what changed since the last change seen, and the open orders.
          since: (since) =>
            readEvery(() =>
              db
                .from("orders")
                .select("number, updated_at")
                .or(`updated_at.gt.${since},status.in.(${OPEN_ORDER_STATUSES.join(",")})`)
                .order("number"),
            ),
        },
        { owner, volatile: (row) => OPEN_ORDER_STATUSES.includes(row.status as OrderStatus) },
      ),
      readEvery(() => db.from("order_codes").select("number, code").order("number")),
      readEvery(() =>
        db
          .from("order_messages")
          .select("id, number, side, text, time, sent_at")
          .order("number")
          .order("id"),
      ),
      readEvery(() =>
        db.from("chat_reads").select("number, side, seen").order("number").order("side"),
      ),
      // Etapa 55: the rating the courier gave the store, only for the Zupt and the courier.
      area === "dono" || area === "entregador"
        ? readEvery(() =>
            db
              .from("order_hidden_ratings")
              .select("number, kind, rating")
              .order("number")
              .order("kind"),
          )
        : null,
      readChanged<ContactRow>(
        `${area}:order_contacts`,
        {
          index: () =>
            readEvery(() => db.from("order_contacts").select("number, updated_at").order("number")),
          rows: (wanted) =>
            readEvery(() =>
              db
                .from("order_contacts")
                .select(CONTACT_COLUMNS)
                .in(
                  "number",
                  wanted.map((one) => one.number),
                )
                .order("number"),
            ),
          all: () =>
            readEvery(() => db.from("order_contacts").select(CONTACT_COLUMNS).order("number")),
          // Etapa 106, parte 5: a courier sees the customer only while the order is with him, and
          // the contact does not change when that starts or ends: his list (small) stays whole.
          ...(area === "entregador"
            ? {}
            : {
                since: (since: string) =>
                  readEvery(() =>
                    db
                      .from("order_contacts")
                      .select("number, updated_at")
                      .gt("updated_at", since)
                      .order("number"),
                  ),
              }),
        },
        { owner },
      ),
    ]);
    if (
      orders.error ||
      orderCodes.error ||
      chat.error ||
      reads.error ||
      ratings?.error ||
      contactRows.error
    ) {
      return null;
    }
    for (const row of contactRows.data as ContactRow[]) contacts.set(row.number, row);
    hidden.push(...((ratings?.data ?? []) as HiddenRatingRow[]));
    for (const row of reads.data as ReadRow[]) {
      seen[String(row.number)] = { ...seen[String(row.number)], [row.side]: row.seen };
    }
    for (const row of orders.data as OrderRow[]) rows.set(row.number, row);
    for (const row of orderCodes.data as { number: number; code: string }[]) {
      codes.set(row.number, row.code);
    }
    for (const row of chat.data as MessageRow[]) messages.set(row.id, row);
  }
  let notices: Notice[] | null = null;
  if (me) {
    const result = await readEvery(() =>
      supabaseFor("cliente")
        .from("notices")
        .select("id, data, read, created_at")
        .eq("user_id", me)
        .order("id"),
    );
    if (result.error) return null;
    notices = noticesOfRows(result.data as NoticeRow[]);
  }
  const orders = [...rows.values()]
    .sort((a, b) => b.number - a.number)
    .map((row) =>
      orderOfRow(
        withContact(withHiddenRatings(row, hidden), contacts.get(row.number)),
        codes.get(row.number) ?? null,
        me,
      ),
    );
  return { orders, chats: chatsOfRows([...messages.values()]), seen, notices };
}

export type HiddenRatingRow = { number: number; kind: string; rating: unknown };

/**
 * Etapa 58 (LGPD): the customer's name, phone and address are kept apart from the order. Each
 * one gets them only when the banco lets them see (the customer, the store, the Zupt, and the
 * courier only while the order is with him).
 */
export type ContactRow = {
  number: number;
  customer: Order["customer"] | null;
  address: string | null;
  place: Order["place"] | null;
};

export function withContact(row: OrderRow, contact: ContactRow | undefined): OrderRow {
  if (!contact) return row;
  const data = { ...(row.data as Record<string, unknown>) };
  if (contact.customer) data["customer"] = contact.customer;
  if (contact.address !== null) data["address"] = contact.address;
  if (contact.place) data["place"] = contact.place;
  return { ...row, data: data as OrderRow["data"] };
}

/**
 * Etapa 55: the ratings kept apart from the order (the courier's to the store, seção 15.8: only
 * the Zupt sees) go back into it, for whoever can read them.
 */
export function withHiddenRatings(row: OrderRow, hidden: HiddenRatingRow[]): OrderRow {
  const mine = hidden.filter((one) => one.number === row.number);
  if (mine.length === 0) return row;
  const data = row.data as Record<string, unknown>;
  const ratings = { ...((data["ratings"] as Record<string, unknown> | undefined) ?? {}) };
  for (const one of mine) ratings[one.kind] = one.rating;
  return { ...row, data: { ...data, ratings } as OrderRow["data"] };
}

/**
 * Places the order (Etapa 56): the phone sends only the bag and the choices to the function
 * "pedido", which makes the order again with the rules of the app, the catalog of the banco and
 * the clock of the server. It gives back the order with its number, time and delivery code, or
 * why it cannot be made now; null when the banco does not answer.
 */
export async function placeOrderDb(sent: PlaceSent): Promise<Order | PlaceProblem | null> {
  const { data, error } = await supabaseFor("cliente").functions.invoke("pedido", {
    body: sent,
  });
  if (error) {
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      const body = (await context.json().catch(() => null)) as { problem?: string } | null;
      const problem = body?.problem;
      if (problem && (placeProblems as readonly string[]).includes(problem)) {
        return problem as PlaceProblem;
      }
    }
    return null;
  }
  const result = data as { order?: Order; code?: string } | null;
  if (!result?.order) return null;
  return { ...result.order, deliveryCode: result.code ?? "" };
}

/**
 * Etapa 96 (plano do aviso do entregador): Chamar de novo with the same couriers (all again, or
 * the same one) changes nothing in the banco, so the banco does not send the chamado by itself
 * (push_for_order only sends when who is called changes). Then the app asks the function.
 */
export function callsTheSameAgain(before: Order, after: Order) {
  return (
    after.status === "pronto" &&
    !after.pickup &&
    calledOf(after) !== "ninguem" &&
    !("called" in orderPatch(before, after))
  );
}

/**
 * Etapa 96: the chamado ("Pedido pronto") again, on the phones of the couriers called, with the
 * app closed. The function checks that it is the store of the order, with the order ready.
 */
export async function callCouriersAgainDb(orderNumber: string): Promise<boolean> {
  try {
    const { error } = await supabaseFor("loja").functions.invoke("avisos", {
      body: { kind: "chamar-de-novo", number: Number(orderNumber) },
    });
    return !error;
  } catch {
    return false;
  }
}

/** "code": the delivery code did not match the one the banco has (Etapa 52). */
export type SaveResult = "ok" | "changed" | "code" | "tries" | "failed";

/**
 * Saves what changed in the order, by the area that changed it. Confirmar entrega sends the
 * code that was typed: the banco checks it (Etapa 52).
 */
export async function saveOrderDb(
  before: Order,
  after: Order,
  area: SupabaseArea,
  code: string | null = null,
  notices: Notice[] = [],
): Promise<SaveResult> {
  const patch = orderPatch(before, after);
  if (Object.keys(patch).length === 0) return "ok";
  const { data, error } = await supabaseFor(area).rpc("save_order", {
    p_number: Number(after.number),
    p_patch: patch,
    p_from: before.status,
    p_actor: area,
    p_code: code,
    p_notices: notices,
  });
  if (error) return "failed";
  if (data === "ok") return "ok";
  if (data === "codigo") return "code";
  // Etapa 57: too many wrong codes in this order; the banco waits 15 minutes.
  return data === "tentativas" ? "tries" : "changed";
}

/** Polimento 72: the customer says "Cheguei" at the store (the banco keeps the time). */
export async function pickupArrivedDb(orderNumber: string): Promise<SaveResult> {
  const { data, error } = await supabaseFor("cliente").rpc("pickup_arrived", {
    p_number: Number(orderNumber),
  });
  if (error) return "failed";
  return data === "ok" ? "ok" : "changed";
}

/** Polimento 72: the store saw it; the banco tells the customer "A loja viu que você chegou". */
export async function pickupArrivalSeenDb(orderNumber: string): Promise<SaveResult> {
  const { data, error } = await supabaseFor("loja").rpc("pickup_arrival_seen", {
    p_number: Number(orderNumber),
  });
  if (error) return "failed";
  return data === "ok" ? "ok" : "changed";
}

/** The notices of an order go to its customer. */
export async function addNoticesDb(
  orderNumber: string,
  notices: Notice[],
  area: SupabaseArea,
): Promise<boolean> {
  if (notices.length === 0) return true;
  const { error } = await supabaseFor(area).rpc("add_notices", {
    p_number: Number(orderNumber),
    p_notices: notices,
  });
  return !error;
}

export async function sendMessageDb(orderNumber: string, message: ChatMessage): Promise<boolean> {
  const area: SupabaseArea = message.from === "loja" ? "loja" : "cliente";
  const { error } = await supabaseFor(area)
    .from("order_messages")
    .insert({
      id: message.id,
      number: Number(orderNumber),
      side: message.from,
      text: message.text,
      time: message.time,
    });
  return !error;
}

/** Etapa 54: how many messages of the order this side has seen, in the banco. */
export async function saveChatSeenDb(orderNumber: string, side: ChatSide, count: number) {
  const area: SupabaseArea = side === "loja" ? "loja" : "cliente";
  const { error } = await supabaseFor(area)
    .from("chat_reads")
    .upsert({ number: Number(orderNumber), side, seen: count }, { onConflict: "number,side" });
  return !error;
}

/** Marks the customer's notices as read. */
export async function markNoticesReadDb(ids: string[]): Promise<boolean> {
  if (ids.length === 0) return true;
  const me = await userOf("cliente");
  if (!me) return false;
  const { error } = await supabaseFor("cliente")
    .from("notices")
    .update({ read: true })
    .eq("user_id", me)
    .in("id", ids);
  return !error;
}

/** "Limpar avisos": deletes all the customer's notices in the banco. */
export async function clearNoticesDb(): Promise<boolean> {
  const me = await userOf("cliente");
  if (!me) return false;
  const { error } = await supabaseFor("cliente").from("notices").delete().eq("user_id", me);
  return !error;
}

/**
 * The tables the app follows live: `onChange` is called whenever an order, a message, a notice,
 * a courier or the money of the Zupt changes in the banco.
 */
const LIVE_TABLES = [
  "orders",
  "order_messages",
  "notices",
  // Etapa 52: the lists of the stores, the links, the requests, the payments and the
  // Disponível of the couriers.
  "store_couriers",
  "courier_links",
  "courier_requests",
  "courier_payments",
  "courier_profiles",
  // Etapa 53: the money of the Zupt.
  "owner_settings",
  "commission_records",
  "ledger_entries",
  // Etapa 55: the ratings only the Zupt and the courier see.
  "order_hidden_ratings",
  // Etapa 58: the customer's name, phone and address, apart from the order.
  "order_contacts",
];

export function watchLiveDb(
  areas: SupabaseArea[],
  onChange: () => void,
  // Etapa 106: says whether every area is connected live, so the device knows how often to check.
  onConnected: (connected: boolean) => void = () => {},
) {
  const subscribed = areas.map(() => false);
  const channels = areas.map((area, index) => {
    let channel = supabaseFor(area).channel(`zupt-pedidos-${area}`);
    for (const table of LIVE_TABLES) {
      channel = channel.on("postgres_changes", { event: "*", schema: "public", table }, onChange);
    }
    // What changed while the device was connecting is read as soon as it is connected.
    return channel.subscribe((status) => {
      subscribed[index] = status === "SUBSCRIBED";
      onConnected(subscribed.every(Boolean));
      if (status === "SUBSCRIBED") onChange();
    });
  });
  return () => {
    areas.forEach((area, index) => {
      const channel = channels[index];
      if (channel) void supabaseFor(area).removeChannel(channel);
    });
  };
}

/** What "Recarregar dados de teste" sends: the example orders and notices of today. */
export function exampleOrdersPayload(orders: Order[], customerEmail: string) {
  return orders.map((order) => ({
    order: { ...orderToPlace(order), number: order.number },
    code: order.deliveryCode,
    customer_email: order.otherCustomer ? null : customerEmail,
  }));
}

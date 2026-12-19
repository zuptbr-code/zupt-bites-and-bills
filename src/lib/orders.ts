// Order rules (fonte da verdade, seção 8). Pure functions: no screen decides how an order moves.
import {
  cartLines,
  cartTotals,
  formatBRL,
  splitActive,
  splitShares,
  type Cart,
  type Payment,
  type Split,
} from "./cart";
import { type Notice, type OrderLine } from "./sample-data";
import { getItem, getStore } from "./catalog";

export const orderStatuses = [
  "aguardando",
  "aceito",
  "preparando",
  "saiu",
  "chegou",
  "entregue",
  "recusado",
  "cancelado",
] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const statusName: Record<OrderStatus, string> = {
  aguardando: "Aguardando a loja",
  aceito: "Aceito",
  preparando: "Preparando",
  saiu: "Saiu para entrega",
  chegou: "Chegou",
  entregue: "Entregue",
  recusado: "Recusado",
  cancelado: "Cancelado",
};

export type Courier = { name: string; phone: string };
export type Rating = { stars: number; comment: string };
/**
 * What the customer reported (tela 12). From Etapa 13 the photo is kept, made smaller, and
 * the Zupt's answer ("Respondido") stays with it; null means "Sem resposta".
 */
export type Problem = {
  reason: string;
  text: string;
  photo: string | null;
  /** The day it was sent ("19 de dezembro"); older reports take the order's date. */
  date?: string;
  answer?: string | null;
};

/** The split bill as it was when the order was placed. */
export type OrderSplit = {
  people: { name: string; totalCents: number; paid: boolean }[];
  /** What is charged when the order arrives: the total minus the Pix the friends paid. */
  atDeliveryCents: number;
};

export type Order = {
  number: string;
  storeSlug: string;
  /** "18 de dezembro", or "Hoje" for the example order. */
  date: string;
  status: OrderStatus;
  /** Clock time ("19:10") of each step reached. */
  times: Partial<Record<OrderStatus, string>>;
  /** "Chega às": set when the store accepts. */
  arrival: string | null;
  /** Frozen when the order is placed: later price changes do not touch it. */
  lines: OrderLine[];
  itemCount: number;
  itemsCents: number;
  deliveryCents: number;
  totalCents: number;
  address: string;
  payment: Payment;
  deliveryCode: string;
  courier: Courier | null;
  refusalReason: string | null;
  rating: Rating | null;
  problem: Problem | null;
  split?: OrderSplit;
  /** Who placed the order, for "Ligar para o cliente". Frozen when the order is placed. */
  customer?: { name: string; phone: string };
  /**
   * The account that placed it was deleted (Etapa 14): the customer is "Cliente" with no
   * phone, and the order leaves Pedidos, but the store and the Zupt still see it.
   */
  deletedAccount?: true;
  /** Replaces the list of item names on the orders screen. */
  summary?: string;
  /** Title and photo of the "Seu último pedido" card. */
  cardTitle?: string;
  cardPhoto?: string;
};

export type Actor = "loja" | "cliente";

/** The only moves an order can make (seção 8). */
const moves: { from: OrderStatus; to: OrderStatus; by: Actor }[] = [
  { from: "aguardando", to: "aceito", by: "loja" },
  { from: "aguardando", to: "recusado", by: "loja" },
  { from: "aguardando", to: "cancelado", by: "cliente" },
  { from: "aceito", to: "preparando", by: "loja" },
  { from: "preparando", to: "saiu", by: "loja" },
  { from: "saiu", to: "chegou", by: "loja" },
  { from: "chegou", to: "entregue", by: "loja" },
];

export function canMove(from: OrderStatus, to: OrderStatus, by: Actor) {
  return moves.some((move) => move.from === from && move.to === to && move.by === by);
}

/** What the store can do next with an order in this step. */
export function storeMoves(status: OrderStatus): OrderStatus[] {
  return moves.filter((move) => move.from === status && move.by === "loja").map((move) => move.to);
}

export const activeStatuses: OrderStatus[] = [
  "aguardando",
  "aceito",
  "preparando",
  "saiu",
  "chegou",
];

export function isActive(order: Pick<Order, "status">) {
  return activeStatuses.includes(order.status);
}

/** The number after the highest one (the first new order is 1043). */
export function nextOrderNumber(orders: Pick<Order, "number">[]) {
  const highest = orders.reduce((max, order) => Math.max(max, Number(order.number) || 0), 1042);
  return String(highest + 1);
}

/** Four digits the customer tells the courier. */
export function newDeliveryCode(random: () => number = Math.random) {
  return Math.floor(random() * 10000)
    .toString()
    .padStart(4, "0");
}

export function clockTime(date: Date) {
  return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
}

/** "19:10" plus 25 minutes is "19:35"; it wraps after midnight. */
export function addMinutes(time: string, minutes: number) {
  const [hours = 0, mins = 0] = time.split(":").map(Number);
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
  return `${Math.floor(total / 60)
    .toString()
    .padStart(2, "0")}:${(total % 60).toString().padStart(2, "0")}`;
}

const months = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

export function dateLabel(date: Date) {
  return `${date.getDate()} de ${months[date.getMonth()]}`;
}

/** A new order from the bag, waiting for the store. */
export function newOrder(input: {
  number: string;
  cart: Cart;
  notes: Record<string, string>;
  address: string;
  payment: Payment;
  now: Date;
  code: string;
  split?: Split;
  customer?: { name: string; phone: string };
}): Order | null {
  const totals = cartTotals(input.cart);
  if (!input.cart.storeSlug || totals.count === 0) return null;
  // Only a store approved by the Zupt takes orders (seção 8, Situação da loja).
  if (getStore(input.cart.storeSlug)?.status !== "aprovada") return null;
  const shares =
    input.split && splitActive(input.split) ? splitShares(input.cart, input.split) : null;
  return {
    number: input.number,
    storeSlug: input.cart.storeSlug,
    date: dateLabel(input.now),
    status: "aguardando",
    times: { aguardando: clockTime(input.now) },
    arrival: null,
    lines: cartLines(input.cart).map(({ item, qty }) => {
      const note = input.notes[item.id];
      return note
        ? { itemId: item.id, qty, note, unitCents: item.priceCents }
        : { itemId: item.id, qty, unitCents: item.priceCents };
    }),
    itemCount: totals.count,
    itemsCents: totals.itemsCents,
    deliveryCents: totals.deliveryCents,
    totalCents: totals.totalCents,
    address: input.address,
    payment: input.payment,
    deliveryCode: input.code,
    courier: null,
    refusalReason: null,
    rating: null,
    problem: null,
    ...(input.customer ? { customer: input.customer } : {}),
    ...(shares
      ? {
          split: {
            people: shares.people.map(({ name, totalCents, paid }) => ({ name, totalCents, paid })),
            atDeliveryCents: shares.atDeliveryCents,
          },
        }
      : {}),
  };
}

/** What the courier collects when the order arrives. */
export function chargeAtDelivery(order: Order) {
  return order.split?.atDeliveryCents ?? order.totalCents;
}

/**
 * Moves an order one step, or returns null when the move is not allowed.
 * Saiu para entrega needs a courier, Recusado a reason, and Entregue the right code.
 */
export function moveOrder(
  order: Order,
  to: OrderStatus,
  by: Actor,
  now: Date,
  extra: { minutes?: number; courier?: Courier; reason?: string; code?: string } = {},
): Order | null {
  if (!canMove(order.status, to, by)) return null;
  if (to === "saiu" && !extra.courier) return null;
  if (to === "recusado" && !extra.reason?.trim()) return null;
  if (to === "entregue" && extra.code !== order.deliveryCode) return null;
  const time = clockTime(now);
  return {
    ...order,
    status: to,
    times: { ...order.times, [to]: time },
    arrival: to === "aceito" ? addMinutes(time, extra.minutes ?? 0) : order.arrival,
    courier: to === "saiu" ? (extra.courier ?? null) : order.courier,
    refusalReason: to === "recusado" ? (extra.reason?.trim() ?? null) : order.refusalReason,
  };
}

/** The notices the customer gets when the order reaches this step. */
export function noticesFor(order: Order, storeName: string): Notice[] {
  const when = order.times[order.status] ?? "";
  const base = { group: "Hoje" as const, when, orderNumber: order.number, unread: true };
  const courier = order.courier?.name ?? "O entregador";
  const one = (title: string, text: string, opens: Notice["opens"] = "pedido"): Notice => ({
    ...base,
    id: `${order.number}-${order.status}`,
    title,
    text,
    icon: "z",
    opens,
  });
  switch (order.status) {
    case "aceito":
      return [one("Pedido aceito", `A loja aceitou o pedido ${order.number}`)];
    case "preparando":
      return [one(`${storeName} está preparando`, `Pedido ${order.number}`)];
    case "saiu":
      return [
        one(
          `${courier} saiu com o seu pedido`,
          `Chega às ${order.arrival ?? when}. O código de entrega está no pedido.`,
        ),
      ];
    case "chegou":
      return [one(`${courier} chegou`, "Diga o código de entrega para receber o pedido.")];
    case "entregue":
      return [
        {
          ...base,
          id: `${order.number}-avaliar`,
          title: `Como foi a ${storeName}?`,
          text: `Dê uma nota para o pedido ${order.number}`,
          icon: "star",
          opens: "avaliar",
        },
        one("Pedido entregue", `${storeName}, ${formatBRL(order.totalCents)}`, "resumo"),
      ];
    case "recusado":
      return [one("Pedido recusado", order.refusalReason ?? `Pedido ${order.number}`)];
    default:
      return [];
  }
}

/** The newest delivered order, for "Seu último pedido". */
export function lastDelivered(orders: Order[]) {
  return orders
    .filter((order) => order.status === "entregue")
    .sort((a, b) => Number(b.number) - Number(a.number))[0];
}

/** "Brasa Clássico e Batata rústica", "Lasanha da casa" or "Pão caseiro e mais 2 itens". */
export function orderTitle(order: Pick<Order, "lines" | "cardTitle">) {
  if (order.cardTitle) return order.cardTitle;
  const names = order.lines.map((line) => getItem(line.itemId)?.name ?? "Item");
  if (names.length <= 2) return names.join(" e ");
  return `${names[0]} e mais ${names.length - 1} itens`;
}

/** Newest first. */
export function byNewest(orders: Order[]) {
  return [...orders].sort((a, b) => Number(b.number) - Number(a.number));
}

/** The tabs of the store's order list (fonte da verdade, tela 26). */
export const panelTabs = [
  { id: "novos", name: "Novos", statuses: ["aguardando"] },
  { id: "preparo", name: "Em preparo", statuses: ["aceito", "preparando"] },
  { id: "rua", name: "Na rua", statuses: ["saiu", "chegou"] },
  { id: "concluidos", name: "Concluídos", statuses: ["entregue", "recusado", "cancelado"] },
] as const satisfies readonly { id: string; name: string; statuses: readonly OrderStatus[] }[];
export type PanelTabId = (typeof panelTabs)[number]["id"];

export function tabOf(status: OrderStatus): PanelTabId {
  return (
    panelTabs.find((tab) => (tab.statuses as readonly OrderStatus[]).includes(status))?.id ??
    "concluidos"
  );
}

/** One store's orders in a tab, newest first. */
export function ordersInTab(orders: Order[], storeSlug: string, tab: PanelTabId) {
  return byNewest(
    orders.filter((order) => order.storeSlug === storeSlug && tabOf(order.status) === tab),
  );
}

/** How many orders are waiting for this store to accept. */
export function newOrdersCount(orders: Order[], storeSlug: string) {
  return orders.filter((order) => order.storeSlug === storeSlug && order.status === "aguardando")
    .length;
}

/** Why a store can refuse an order. "Outro motivo" needs a written reason. */
export const refusalReasons = [
  "Sem um dos itens",
  "Loja cheia agora",
  "Fora da área de entrega",
  "Outro motivo",
] as const;

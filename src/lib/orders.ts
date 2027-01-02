// Order rules (fonte da verdade, seção 8). Pure functions: no screen decides how an order moves.
import { clockNow } from "./clock";
import {
  cartLines,
  cartTotals,
  formatBRL,
  PICKUP,
  splitActive,
  splitShares,
  type Cart,
  type Payment,
  type Split,
} from "./cart";
import { type Notice, type OrderLine } from "./sample-data";
import { getItem, getStore } from "./catalog";
import { currentGeneral, rateFor } from "./billing";
import { lineKey } from "./options";
import { stepsFor, weightText } from "./weight";
import { addMinutes, clockTime, dateLabel, dayFromLabel, dayKey } from "./dates";

export { addMinutes, clockTime, dateLabel, dayKey };

export const orderStatuses = [
  "aguardando",
  "aceito",
  "preparando",
  "pronto",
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
  pronto: "Pronto para retirar",
  saiu: "Saiu para entrega",
  chegou: "Chegou",
  entregue: "Entregue",
  recusado: "Recusado",
  cancelado: "Cancelado",
};

/**
 * Polimento 68: the names of the steps of an order the customer picks up at the store. Pronto
 * is "Pronto para buscar" and Entregue is "Retirado"; no courier, so Saiu and Chegou never come.
 */
export const pickupStatusName: Partial<Record<OrderStatus, string>> = {
  pronto: "Pronto para buscar",
  entregue: "Retirado",
};

/** The name of the step of this order (Polimento 68: the pickup ones have their own). */
export function statusNameOf(order: Pick<Order, "status" | "pickup">) {
  return (order.pickup && pickupStatusName[order.status]) || statusName[order.status];
}

/** Polimento 72: the steps in which a pickup waits at the store (Cheguei counts there). */
const WAITING_AT_STORE: OrderStatus[] = ["aceito", "preparando", "pronto"];

/** Polimento 72: the customer can say "Cheguei" once, while the pickup is not done. */
export function canSayArrived(order: Pick<Order, "pickup" | "status" | "arrivedAt">) {
  return order.pickup === true && WAITING_AT_STORE.includes(order.status) && !order.arrivedAt;
}

/** Polimento 72: the customer is at the store and the store did not see it yet. */
export function arrivalToSee(
  order: Pick<Order, "pickup" | "status" | "arrivedAt" | "arrivalSeenAt">,
) {
  return (
    order.pickup === true &&
    WAITING_AT_STORE.includes(order.status) &&
    Boolean(order.arrivedAt) &&
    !order.arrivalSeenAt
  );
}

/** Polimento 72: "Cheguei" was said and the pickup is still at the store. */
export function arrivedNow(order: Pick<Order, "pickup" | "status" | "arrivedAt">) {
  return (
    order.pickup === true && WAITING_AT_STORE.includes(order.status) && Boolean(order.arrivedAt)
  );
}

export type Courier = { name: string; phone: string };
/**
 * The full address of the order (Etapa 28), frozen when it is placed: later changes to the
 * customer's addresses do not touch it. Orders placed before keep only `address`.
 */
export type Place = {
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  reference: string;
};
/**
 * Chamar quem? (Etapa 27): "todos" are the couriers linked to the store that are Disponível,
 * a Courier is one of them, and "ninguem" means nobody was in the app to call.
 */
export type Called = "todos" | "ninguem" | Courier;
/**
 * Etapa 117 (plano do "Aceitar" e "Recusar"): a courier who accepted the corrida or said "Não
 * posso agora", with the time. The banco writes the name, the phone and the time.
 */
export type CourierMark = Courier & { at: string };
/**
 * An avaliação (seção 8; Etapa 30, seção 15.8): the stars, the comment (only from the customer
 * to the store), the buttons chosen and the day it was sent. Ratings saved before Etapa 30 have
 * no buttons and no day. "removed" is the reason the Zupt gave for Tirar avaliação.
 */
export type Rating = {
  stars: number;
  comment: string;
  tags?: string[];
  day?: string;
  removed?: string;
};
/** The other avaliações of an order (Etapa 30); `rating` stays the customer's to the store. */
export type OrderRatings = {
  "cliente-entregador"?: Rating;
  "loja-entregador"?: Rating;
  "entregador-loja"?: Rating;
};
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

/**
 * The split bill as it was when the order was placed: each person's part and whether the
 * friend already paid it to whoever placed the order (versão 6). The first person is "Você".
 */
export type OrderSplit = {
  people: { name: string; totalCents: number; paid: boolean }[];
};

export type Order = {
  number: string;
  storeSlug: string;
  /** "18 de dezembro", or "Hoje" for the example order. */
  date: string;
  /** The full day it was placed, as "2026-12-19" (Etapa 17, seção 14.8). */
  day: string;
  status: OrderStatus;
  /** Clock time ("19:10") of each step reached. */
  times: Partial<Record<OrderStatus, string>>;
  /** "Chega às": set when the store accepts. */
  arrival: string | null;
  /** Frozen when the order is placed: later price changes do not touch it. */
  lines: OrderLine[];
  itemCount: number;
  itemsCents: number;
  /**
   * Etapa 42: the Zupt's percentage of the items when the order was made, in hundredths
   * (800 is 8%; 0 in the teste grátis). Orders from before have none: they kept 8%.
   */
  zuptRate?: number;
  deliveryCents: number;
  totalCents: number;
  address: string;
  /** The full address (Etapa 28); missing on orders placed before, and on pickups. */
  place?: Place;
  /** Polimento 67: the customer picks the order up at the store (no delivery). */
  pickup?: true;
  /** Polimento 72: picking up, the time the customer said "Cheguei" (from the banco). */
  arrivedAt?: string;
  /** Polimento 72: the time the store tapped "Vi, já vou entregar" (from the banco). */
  arrivalSeenAt?: string;
  payment: Payment;
  deliveryCode: string;
  courier: Courier | null;
  /** Who the store called when the order was ready (Etapa 27). */
  called?: Called;
  /** Etapa 117: the courier who accepted the corrida (null again when the store calls again). */
  accepted?: CourierMark | null;
  /** Etapa 117: who said "Não posso agora" (empty again when the store calls again). */
  declined?: CourierMark[] | null;
  /** The courier took it himself with "Peguei o pedido" (Etapa 27). */
  picked?: true;
  /**
   * What the courier gets for this delivery (Etapa 29): the delivery fee, or the store's value
   * per delivery when the delivery is free. Frozen when the order goes out for delivery.
   */
  courierCents?: number;
  refusalReason: string | null;
  /**
   * Why the store cancelled the order after accepting it (Etapa 33, seção 16.7). Missing when
   * the customer cancelled it before the store accepted.
   */
  cancelReason?: string;
  /** Etapa 34: the store confirmed the delivery without the code, and why. */
  noCodeReason?: string;
  /** The customer's avaliação of the store. */
  rating: Rating | null;
  /** The avaliações of the courier and the courier's of the store (Etapa 30). */
  ratings?: OrderRatings;
  problem: Problem | null;
  split?: OrderSplit;
  /** Who placed the order, for "Ligar para o cliente". Frozen when the order is placed. */
  customer?: { name: string; phone: string };
  /** Polimento 73: the account that placed it (from the banco; never saved back). */
  customerId?: string;
  /**
   * The account that placed it was deleted (Etapa 14): the customer is "Cliente" with no
   * phone, and the order leaves Pedidos, but the store and the Zupt still see it.
   */
  deletedAccount?: true;
  /**
   * An example order of another customer (Etapa 17): the store and the Zupt see it, the
   * customer's app never does.
   */
  otherCustomer?: true;
  /** Replaces the list of item names on the orders screen. */
  summary?: string;
  /** Title and photo of the "Seu último pedido" card. */
  cardTitle?: string;
  cardPhoto?: string;
};

export type Actor = "loja" | "cliente" | "entregador";

/**
 * The only moves an order can make (seção 8, with Pronto para retirar from Etapa 27). The
 * courier only moves the order he was called for or took: that is checked in courier.ts.
 */
const moves: { from: OrderStatus; to: OrderStatus; by: Actor }[] = [
  { from: "aguardando", to: "aceito", by: "loja" },
  { from: "aguardando", to: "recusado", by: "loja" },
  { from: "aguardando", to: "cancelado", by: "cliente" },
  { from: "aceito", to: "preparando", by: "loja" },
  { from: "preparando", to: "pronto", by: "loja" },
  { from: "pronto", to: "saiu", by: "loja" },
  { from: "pronto", to: "saiu", by: "entregador" },
  { from: "saiu", to: "chegou", by: "loja" },
  { from: "saiu", to: "chegou", by: "entregador" },
  { from: "chegou", to: "entregue", by: "loja" },
  { from: "chegou", to: "entregue", by: "entregador" },
  // Polimento 68: picking up at the store, the store gives the order with the code (only then).
  { from: "pronto", to: "entregue", by: "loja" },
  // Etapa 33: after accepting, only the store cancels, always with a reason.
  { from: "aceito", to: "cancelado", by: "loja" },
  { from: "preparando", to: "cancelado", by: "loja" },
  { from: "pronto", to: "cancelado", by: "loja" },
  { from: "saiu", to: "cancelado", by: "loja" },
  { from: "chegou", to: "cancelado", by: "loja" },
];

/**
 * Every move, as [from, to, who]. Etapa 56: the banco keeps the same list (save_order); a test
 * checks that both are the same.
 */
export function allMoves() {
  return moves.map((move) => [move.from, move.to, move.by] as const);
}

export function canMove(from: OrderStatus, to: OrderStatus, by: Actor) {
  return moves.some((move) => move.from === from && move.to === to && move.by === by);
}

/**
 * Polimento 68: the moves of this order. Picking up at the store, Pronto goes straight to
 * Entregue (Retirado) and never to Saiu; with delivery, Pronto never skips to Entregue.
 */
export function canMoveOrder(order: Pick<Order, "status" | "pickup">, to: OrderStatus, by: Actor) {
  if (!canMove(order.status, to, by)) return false;
  if (order.status !== "pronto") return true;
  return order.pickup ? to !== "saiu" : to !== "entregue";
}

/** Cancelar pedido (Etapa 33): the store can cancel it in this step. */
export function storeCanCancel(status: OrderStatus) {
  return canMove(status, "cancelado", "loja");
}

/** What the store can do next with an order in this step. */
export function storeMoves(status: OrderStatus): OrderStatus[] {
  return moves.filter((move) => move.from === status && move.by === "loja").map((move) => move.to);
}

export const activeStatuses: OrderStatus[] = [
  "aguardando",
  "aceito",
  "preparando",
  "pronto",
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

/** A new order from the bag, waiting for the store. */
/** Polimento 67: the address line of an order the customer picks up at the store. */
export const PICKUP_ADDRESS = "Retirada na loja";

export function newOrder(input: {
  number: string;
  cart: Cart;
  notes: Record<string, string>;
  address: string;
  place?: Place;
  payment: Payment;
  now: Date;
  code: string;
  split?: Split;
  customer?: { name: string; phone: string };
  /** Polimento 67: the customer picks up at the store (no place, no delivery to pay). */
  pickup?: boolean;
}): Order | null {
  // Etapa 41: the delivery fee of the address's bairro; Polimento 67: none, picking up.
  const district = input.pickup ? PICKUP : input.place?.district;
  const totals = cartTotals(input.cart, district);
  if (!input.cart.storeSlug || totals.count === 0) return null;
  // Only a store approved by the Zupt takes orders (seção 8, Situação da loja).
  const store = getStore(input.cart.storeSlug);
  if (store?.status !== "aprovada") return null;
  const shares =
    input.split && splitActive(input.split) ? splitShares(input.cart, input.split, district) : null;
  return {
    number: input.number,
    storeSlug: input.cart.storeSlug,
    date: dateLabel(input.now),
    day: dayKey(input.now),
    status: "aguardando",
    times: { aguardando: clockTime(input.now) },
    arrival: null,
    lines: cartLines(input.cart).map((line) => {
      const note = input.notes[line.key];
      // Etapa 40: the options go with the line, as the customer saw them.
      return {
        itemId: line.item.id,
        qty: line.qty,
        ...(note ? { note } : {}),
        unitCents: line.unitCents,
        ...(line.optionsText ? { options: line.optionsText, picks: line.picks } : {}),
        // Etapa 46: the weight and the price per kg stay with the order.
        ...(line.grams ? { grams: line.grams, kgCents: line.kgCents } : {}),
      };
    }),
    itemCount: totals.count,
    itemsCents: totals.itemsCents,
    // Etapa 42: the percentage of now stays with the order.
    zuptRate: rateFor(store, currentGeneral(), input.now),
    deliveryCents: totals.deliveryCents,
    totalCents: totals.totalCents,
    address: input.address,
    ...(input.place && !input.pickup ? { place: { ...input.place } } : {}),
    ...(input.pickup ? { pickup: true as const } : {}),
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
          },
        }
      : {}),
  };
}

/**
 * An order saved before Etapa 17 gets its full day from the day it showed (seção 14.8); the
 * app saves it, so "Hoje" stays the day of the first opening after the stage.
 */
export function withFullDay(order: Order, now: Date): Order {
  if (typeof order.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(order.day)) return order;
  return { ...order, day: dayFromLabel(typeof order.date === "string" ? order.date : "", now) };
}

/**
 * What the courier collects when the order arrives: always the whole order, also in a split
 * bill and in orders saved before Etapa 32 (versão 6, seção 16.3).
 */
export function chargeAtDelivery(order: Order) {
  return order.totalCents;
}

/**
 * Moves an order one step, or returns null when the move is not allowed.
 * Saiu para entrega needs a courier, Recusado a reason, Cancelado by the store a reason
 * (Etapa 33), and Entregue the right code (or, only by the store, a reason: Etapa 34).
 */
export function moveOrder(
  order: Order,
  to: OrderStatus,
  by: Actor,
  now: Date,
  extra: {
    minutes?: number;
    courier?: Courier;
    reason?: string;
    code?: string;
    /** Etapa 34: the store confirms the delivery without the code, with this reason. */
    noCodeReason?: string;
    called?: Called;
    /** The value of the delivery for the courier (Etapa 29); the fee when it is not given. */
    courierCents?: number;
  } = {},
): Order | null {
  if (!canMoveOrder(order, to, by)) return null;
  if (to === "saiu" && !extra.courier) return null;
  if (to === "recusado" && !extra.reason?.trim()) return null;
  const storeCancels = to === "cancelado" && by === "loja";
  if (storeCancels && !extra.reason?.trim()) return null;
  const noCode = to === "entregue" && by === "loja" ? extra.noCodeReason?.trim() : undefined;
  // Etapa 56: the store and the courier do not have the code (it stays in the banco, only with
  // the customer); then any code of 4 numbers goes, and the banco says if it is the right one.
  const codeKnown = order.deliveryCode !== "";
  if (
    to === "entregue" &&
    !noCode &&
    (codeKnown ? extra.code !== order.deliveryCode : !/^\d{4}$/.test(extra.code ?? ""))
  ) {
    return null;
  }
  const time = clockTime(now);
  return {
    ...order,
    status: to,
    times: { ...order.times, [to]: time },
    arrival: to === "aceito" ? addMinutes(time, extra.minutes ?? 0) : order.arrival,
    courier: to === "saiu" ? (extra.courier ?? null) : order.courier,
    refusalReason: to === "recusado" ? (extra.reason?.trim() ?? null) : order.refusalReason,
    ...(storeCancels && extra.reason ? { cancelReason: extra.reason.trim() } : {}),
    ...(noCode ? { noCodeReason: noCode } : {}),
    ...(to === "pronto" ? { called: extra.called ?? "ninguem" } : {}),
    ...(to === "saiu" && by === "entregador" ? { picked: true as const } : {}),
    ...(to === "saiu" ? { courierCents: extra.courierCents ?? order.deliveryCents } : {}),
  };
}

/** Chamar de novo (tela 27): only while the order is Pronto para retirar. */
export function callAgain(order: Order, called: Called): Order | null {
  if (order.status !== "pronto") return null;
  // Etapa 117: calling again starts again: nobody accepted and nobody said "Não posso agora".
  const { accepted: _accepted, declined: _declined, ...rest } = order;
  return { ...rest, called };
}

function isMark(value: unknown): value is CourierMark {
  if (typeof value !== "object" || value === null) return false;
  const mark = value as Partial<Record<keyof CourierMark, unknown>>;
  return (
    typeof mark.name === "string" && typeof mark.phone === "string" && typeof mark.at === "string"
  );
}

/** Etapa 117: who accepted the corrida, also for an order saved with something damaged there. */
export function acceptedOf(order: Pick<Order, "accepted">): CourierMark | null {
  return isMark(order.accepted) ? order.accepted : null;
}

/** Etapa 117: who said "Não posso agora". */
export function declinedOf(order: Pick<Order, "declined">): CourierMark[] {
  return Array.isArray(order.declined) ? order.declined.filter(isMark) : [];
}

/** Etapa 117 (Painel da loja): "Rafael aceitou às 19:40 e está a caminho". */
export function acceptedLabel(order: Pick<Order, "accepted">) {
  const accepted = acceptedOf(order);
  return accepted ? `${accepted.name} aceitou às ${accepted.at} e está a caminho` : null;
}

/**
 * 7.302 (Painel da loja, lista de pedidos): the chip of an order waiting at the store. With a
 * courier who already accepted, it says he is on the way.
 */
export function readyChipText(order: Pick<Order, "pickup" | "accepted">) {
  if (order.pickup) return "Esperando o cliente";
  return acceptedOf(order) ? "Entregador a caminho" : "Esperando o entregador";
}

/**
 * 7.302 (pedido do cliente): the hour under the last dot. Delivered: when it happened. Before
 * that, the expected hour ("Chega às"), except picking up once the order is ready: the expected
 * ready hour no longer means anything, and the customer could think he can only come then.
 */
export function lastStepTime(order: Pick<Order, "pickup" | "arrival" | "times">) {
  if (order.times.entregue) return order.times.entregue;
  if (order.pickup && order.times.pronto) return "";
  return order.arrival ?? "";
}

/** Etapa 117 (Painel da loja): "Bruno não pode agora (19:41)", one for each. */
export function declinedLabels(order: Pick<Order, "declined">) {
  return declinedOf(order).map((one) => `${one.name} não pode agora (${one.at})`);
}

/** Who was called, also for an order saved with something damaged there. */
export function calledOf(order: Pick<Order, "called">): Called {
  const called = order.called;
  if (called === "todos" || called === "ninguem") return called;
  if (
    typeof called === "object" &&
    called !== null &&
    typeof called.name === "string" &&
    typeof called.phone === "string"
  ) {
    return called;
  }
  return "ninguem";
}

/** "Chamado: todos os disponíveis", "Chamado: Rafael" or "Chamado: ninguém no app". */
export function calledLabel(order: Pick<Order, "called">) {
  const called = calledOf(order);
  if (called === "todos") return "Chamado: todos os disponíveis";
  if (called === "ninguem") return "Chamado: ninguém no app";
  return `Chamado: ${called.name}`;
}

/** "Rafael pegou o pedido às 19:40", when the courier took it himself. */
export function pickedLabel(order: Pick<Order, "picked" | "courier" | "times">) {
  if (!order.picked || !order.courier) return null;
  return `${order.courier.name} pegou o pedido às ${order.times.saiu ?? ""}`.trim();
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
    // Polimento 68: picking up at the store, the customer knows it can be fetched.
    case "pronto":
      return order.pickup
        ? [
            one(
              "Seu pedido está pronto",
              `Pode buscar na ${storeName}. Diga o código do pedido na loja.`,
            ),
          ]
        : [];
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
        one(
          order.pickup ? "Pedido retirado" : "Pedido entregue",
          `${storeName}, ${formatBRL(order.totalCents)}`,
          "resumo",
        ),
      ];
    case "recusado":
      return [one("Pedido recusado", order.refusalReason ?? `Pedido ${order.number}`)];
    case "cancelado":
      // Only the store's cancel (Etapa 33) tells the customer: he cancelled the other himself.
      return order.cancelReason
        ? [
            one(
              "Pedido cancelado",
              `${storeName} cancelou o pedido ${order.number}: ${order.cancelReason}`,
            ),
          ]
        : [];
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
  { id: "preparo", name: "Em preparo", statuses: ["aceito", "preparando", "pronto"] },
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

/**
 * One store's orders in a tab, newest first. Concluídos shows only the ones placed today
 * (Etapa 17); the delivered ones of other days stay in Vendas.
 */
export function ordersInTab(
  orders: Order[],
  storeSlug: string,
  tab: PanelTabId,
  today = dayKey(clockNow()),
) {
  return byNewest(
    orders.filter(
      (order) =>
        order.storeSlug === storeSlug &&
        tabOf(order.status) === tab &&
        (tab !== "concluidos" || order.day === today),
    ),
  );
}

/** How many orders are waiting for this store to accept. */
export function newOrdersCount(orders: Order[], storeSlug: string) {
  return orders.filter((order) => order.storeSlug === storeSlug && order.status === "aguardando")
    .length;
}

/** Why a store can cancel an order after accepting it (Etapa 33). "Outro motivo" needs text. */
export const cancelReasons = [
  "Acabou um item",
  "Cliente não atendeu",
  "Endereço não encontrado",
  "Outro motivo",
] as const;

/** Who cancelled: the store, with its reason (Etapa 33), or the customer before acceptance. */
export function cancelledByStore(order: Pick<Order, "status" | "cancelReason">) {
  return order.status === "cancelado" && typeof order.cancelReason === "string";
}

/** Etapa 35: after this many minutes in Aguardando a loja, the order is parado. */
export const STALLED_MINUTES = 10;

/**
 * Etapa 35: whole minutes an order has been in Aguardando a loja (from the time it was made),
 * or null when it is in another step or its day or time is damaged.
 */
export function waitingMinutes(order: Pick<Order, "status" | "day" | "times">, now: Date) {
  const time = order.times.aguardando;
  if (order.status !== "aguardando" || !time) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(order.day) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [year = 0, month = 1, day = 1] = order.day.split("-").map(Number);
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const made = new Date(year, month - 1, day, hours, minutes).getTime();
  return Math.max(0, Math.floor((now.getTime() - made) / 60_000));
}

/** Etapa 35: in Aguardando a loja for 10 minutes or more. */
export function isStalled(order: Pick<Order, "status" | "day" | "times">, now: Date) {
  const minutes = waitingMinutes(order, now);
  return minutes !== null && minutes >= STALLED_MINUTES;
}

/** Etapa 35: "Cliente esperando há 12 min", or "há mais de 1 hora" from 60 minutes. */
export function waitingLabel(minutes: number) {
  return minutes >= 60
    ? "Cliente esperando há mais de 1 hora"
    : `Cliente esperando há ${minutes} min`;
}

/** Etapa 34: why the store confirms the delivery without the code. */
export const noCodeReasons = [
  "Cliente sem o celular",
  "Outra pessoa recebeu",
  "Outro motivo",
] as const;

/** Etapa 34: delivered, and the store confirmed it without the code. */
export function deliveredWithoutCode(order: Pick<Order, "status" | "noCodeReason">) {
  return order.status === "entregue" && typeof order.noCodeReason === "string";
}

/** Why a store can refuse an order. "Outro motivo" needs a written reason. */
export const refusalReasons = [
  "Sem um dos itens",
  "Loja cheia agora",
  "Fora da área de entrega",
  "Outro motivo",
] as const;

const placeFields = ["street", "number", "complement", "district", "city", "reference"] as const;

/** The full address of the order, or null when it has none (or it was saved damaged). */
export function placeOf(order: Pick<Order, "place">): Place | null {
  const place = order.place as Partial<Record<keyof Place, unknown>> | undefined;
  if (typeof place !== "object" || place === null) return null;
  if (!placeFields.every((field) => typeof place[field] === "string")) return null;
  return order.place ?? null;
}

/** The bairro of the order's address, or null when the order does not keep it. */
export function districtOf(order: Pick<Order, "place">) {
  return placeOf(order)?.district || null;
}

/**
 * "Entregar em" (telas 27 and 44): the street line, then "Centro, Pouso Alegre", then the
 * ponto de referência. Orders placed before Etapa 28 show only the street line.
 */
export function placeLines(order: Pick<Order, "address" | "place">) {
  const place = placeOf(order);
  return {
    line: order.address,
    area: place ? [place.district, place.city].filter(Boolean).join(", ") : "",
    reference: place?.reference ?? "",
  };
}

/**
 * Repetir (Etapa 40): the lines of an order as bag entries, with the options picked then. The
 * bag still checks them (`fitEntries`): an option the store took out is dropped, and a line
 * missing an option it must have stays out.
 */
export function repeatEntries(order: Pick<Order, "lines">) {
  const entries: { itemId: string; qty: number }[] = [];
  for (const line of order.lines) {
    const itemId = lineKey(line.itemId, line.picks);
    if (!line.grams) {
      entries.push({ itemId, qty: line.qty });
      continue;
    }
    // Etapa 46: the same weight, in the steps the store uses now. An item the store no
    // longer sells by weight stays out.
    const step = getItem(line.itemId)?.weightStep;
    if (step) entries.push({ itemId, qty: stepsFor(line.grams, step) });
  }
  return entries;
}

/** How much of a line was ordered (Etapa 46): "2", or "500 g" for an item sold by weight. */
export function lineAmount(line: Pick<OrderLine, "qty" | "grams">) {
  return line.grams ? weightText(line.grams) : String(line.qty);
}

/** "R$ 49,90 o kg" for a line sold by weight; null for units. */
export function lineKgText(line: Pick<OrderLine, "grams" | "kgCents">) {
  return line.grams && line.kgCents !== undefined ? `${formatBRL(line.kgCents)} o kg` : null;
}

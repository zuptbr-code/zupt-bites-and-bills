// The Zupt owner's side (fonte da verdade, seção 8: "Situação da loja" and "Dono da Zupt").
// There is no database: the owner is whoever signs in with the owner's e-mail.
import { BANCO_DE_TESTE, currentBanco } from "./bancos";
import { clockNow } from "./clock";
import type { Catalog } from "./catalog";
import { getStore, itemsOfStore } from "./catalog";
import { dayFromLabel } from "./dates";
import {
  byNewest,
  clockTime,
  dateLabel,
  orderStatuses,
  type Order,
  type OrderStatus,
  type Problem,
} from "./orders";
import { OLD_RATE, billingOnMove, currentGeneral, orderCommission } from "./billing";
import { salesOf } from "./sales";
import type { Notice, Store, StoreStatus } from "./sample-data";

export type { StoreStatus } from "./sample-data";

/** The owner's e-mail in the banco de teste (the example accounts and "Para testar"). */
export const OWNER_EMAIL = BANCO_DE_TESTE.ownerEmail;

/**
 * The owner's e-mail, whatever the spaces and capital letters (Etapa 16). Etapa F1: each banco
 * has its own (`src/lib/bancos.ts`).
 */
export function isOwnerEmail(email: string, ownerEmail = currentBanco().ownerEmail) {
  return email.trim().toLowerCase() === ownerEmail.trim().toLowerCase();
}

/** The owner is told apart only by the e-mail; signing out closes the Painel da Zupt. */
export function isOwner(signedIn: boolean, email: string) {
  return signedIn && isOwnerEmail(email);
}

export const statusNames: Record<StoreStatus, string> = {
  aguardando: "Aguardando aprovação",
  aprovada: "Aprovada",
  "nao-aprovada": "Não aprovada",
  suspensa: "Suspensa",
};

export type StatusActor = "dono" | "loja";

/** The only moves a store's situation can make (seção 8). */
const statusMoves: { from: StoreStatus; to: StoreStatus; by: StatusActor; reason: boolean }[] = [
  { from: "aguardando", to: "aprovada", by: "dono", reason: false },
  { from: "aguardando", to: "nao-aprovada", by: "dono", reason: true },
  { from: "aprovada", to: "suspensa", by: "dono", reason: true },
  { from: "suspensa", to: "aprovada", by: "dono", reason: false },
  { from: "nao-aprovada", to: "aguardando", by: "loja", reason: false },
];

export function canMoveStatus(from: StoreStatus, to: StoreStatus, by: StatusActor) {
  return statusMoves.some((move) => move.from === from && move.to === to && move.by === by);
}

export const REASON_LENGTH = 200;

export function checkReason(text: string) {
  if (!text.trim()) return "Escreva o motivo.";
  if (text.trim().length > REASON_LENGTH) return `O motivo pode ter até ${REASON_LENGTH} letras.`;
  return null;
}

/**
 * Moves the store to a new situation; null when the move is not allowed or the reason is
 * missing. Suspending closes the store at once; reactivating keeps it closed until the
 * store opens it. Etapa 42: the approval starts the teste grátis, and the days the store is
 * approved decide the mensalidade (`billingOnMove`).
 */
export function moveStoreStatus(
  catalog: Catalog,
  slug: string,
  to: StoreStatus,
  by: StatusActor,
  reason = "",
  now = clockNow(),
): Catalog | null {
  const store = getStore(slug, catalog);
  const move = statusMoves.find(
    (one) => store && one.from === store.status && one.to === to && one.by === by,
  );
  if (!store || !move) return null;
  if (move.reason && checkReason(reason)) return null;
  return {
    ...catalog,
    stores: catalog.stores.map((one) =>
      one.slug === slug
        ? {
            ...one,
            status: to,
            statusReason: move.reason ? reason.trim() : "",
            ...billingPart(billingOnMove(one, to, now, currentGeneral())),
            // Only an approved store can be open, so every move leaves it closed: the
            // store opens it when it wants (after approval or reactivation).
            open: false,
          }
        : one,
    ),
  };
}

function billingPart(billing: Store["billing"]) {
  return billing ? { billing } : {};
}

/** The filters of the Lojas screen (tela 41), "Todas" first. */
export const storeFilters = [
  { id: "todas", name: "Todas" },
  { id: "aguardando", name: "Aguardando aprovação" },
  { id: "aprovada", name: "Aprovadas" },
  { id: "suspensa", name: "Suspensas" },
  { id: "nao-aprovada", name: "Não aprovadas" },
] as const;

export type StoreFilter = (typeof storeFilters)[number]["id"];

export function storesIn(catalog: Catalog, filter: StoreFilter): Store[] {
  return filter === "todas"
    ? catalog.stores
    : catalog.stores.filter((store) => store.status === filter);
}

const inProgress: OrderStatus[] = [
  "aguardando",
  "aceito",
  "preparando",
  "pronto",
  "saiu",
  "chegou",
];

/** The numbers of the Início do dono (tela 40). */
export function ownerSummary(catalog: Catalog, orders: Order[]) {
  // The same sums as Vendas, store by store, so both screens always agree.
  const slugs = [...new Set(orders.map((order) => order.storeSlug))];
  const sales = slugs.map((slug) => salesOf(orders, slug));
  return {
    zuptCents: sales.reduce((sum, one) => sum + one.zuptCents, 0),
    itemsCents: sales.reduce((sum, one) => sum + one.itemsCents, 0),
    delivered: sales.reduce((sum, one) => sum + one.orders.length, 0),
    inProgress: orders.filter((order) => inProgress.includes(order.status)).length,
    approved: catalog.stores.filter((store) => store.status === "aprovada").length,
    waiting: catalog.stores.filter((store) => store.status === "aguardando").length,
  };
}

/** How many items a store lists (deleted ones left out), for the owner's store screen. */
export function itemCount(catalog: Catalog, slug: string) {
  return itemsOfStore(slug, catalog).length;
}

// ---- Etapa 13: pedidos e problemas (fonte da verdade, seção 8: "Problemas relatados") ----

/** The filters of Pedidos (tela 43), "Em andamento" first. */
export const orderFilters = [
  { id: "em-andamento", name: "Em andamento" },
  { id: "entregues", name: "Entregues" },
  { id: "recusados", name: "Recusados e cancelados" },
  { id: "com-problema", name: "Com problema" },
] as const;

export type OrderFilter = (typeof orderFilters)[number]["id"];

export function ordersIn(orders: Order[], filter: OrderFilter): Order[] {
  const pick: Record<OrderFilter, (order: Order) => boolean> = {
    "em-andamento": (order) => inProgress.includes(order.status),
    entregues: (order) => order.status === "entregue",
    recusados: (order) => order.status === "recusado" || order.status === "cancelado",
    "com-problema": (order) => order.problem !== null,
  };
  return byNewest(orders.filter(pick[filter]));
}

/**
 * "Data ou hora" of an order card: the hour for today's orders, the day for the others.
 * Today is the full day ("2026-12-19", Etapa 17).
 */
export function orderWhen(order: Order, today: string) {
  return order.day === today && order.times.aguardando ? order.times.aguardando : order.date;
}

export type ProblemFilter = "sem-resposta" | "respondidos";

/** The filters of Problemas (tela 45), "Sem resposta" first. */
export const problemFilters: { id: ProblemFilter; name: string }[] = [
  { id: "sem-resposta", name: "Sem resposta" },
  { id: "respondidos", name: "Respondidos" },
];

export function isAnswered(problem: Problem) {
  return typeof problem.answer === "string" && problem.answer.length > 0;
}

export function problemsIn(orders: Order[], filter: ProblemFilter): Order[] {
  return byNewest(
    orders.filter(
      (order) => order.problem !== null && (filter === "respondidos") === isAnswered(order.problem),
    ),
  );
}

/** The day a problem was sent; reports made before Etapa 13 take the order's day. */
export function problemDate(order: Order) {
  return order.problem?.date ?? order.date;
}

/**
 * The full day a problem was sent, for the table of Problemas ("19/12/2026", Etapa 18): from
 * the day it shows, like the orders saved before Etapa 17; without it, the order's day.
 */
export function problemDay(order: Order, now: Date) {
  return order.problem?.date ? dayFromLabel(order.problem.date, now) : order.day;
}

export const ANSWER_LENGTH = 300;

export function checkAnswer(text: string) {
  if (!text.trim()) return "Escreva a resposta.";
  if (text.trim().length > ANSWER_LENGTH) {
    return `A resposta pode ter até ${ANSWER_LENGTH} letras.`;
  }
  return null;
}

/**
 * The owner answers a problem "Sem resposta" once: after that the answer does not change.
 * Null when there is nothing to answer or the text is not right.
 */
export function answerProblem(order: Order, text: string): Order | null {
  if (!order.problem || isAnswered(order.problem) || checkAnswer(text)) return null;
  return { ...order, problem: { ...order.problem, answer: text.trim() } };
}

/** A new report replaces the one before and goes back to "Sem resposta". */
export function newProblem(
  problem: Pick<Problem, "reason" | "text" | "photo">,
  now: Date,
): Problem {
  return { ...problem, date: dateLabel(now), answer: null };
}

/** The customer's notice: "A Zupt respondeu o seu relato", with the answer; opens the Resumo. */
export function answerNotice(order: Order, now: Date): Notice | null {
  if (!order.problem || !isAnswered(order.problem)) return null;
  return {
    id: `${order.number}-resposta`,
    group: "Hoje",
    title: "A Zupt respondeu o seu relato",
    text: order.problem.answer ?? "",
    when: clockTime(now),
    icon: "z",
    opens: "resumo",
    orderNumber: order.number,
    unread: true,
  };
}

export function unansweredCount(orders: Order[]) {
  return problemsIn(orders, "sem-resposta").length;
}

/**
 * How the order's money is split (tela 44): the same part as Vendas, with the percentage the
 * order kept (Etapa 42); the fee goes to the courier.
 */
export function orderShares(order: Order) {
  const zuptCents = orderCommission(order);
  return {
    storeCents: order.itemsCents - zuptCents,
    zuptCents,
    zuptRate: order.zuptRate ?? OLD_RATE,
    courierCents: order.deliveryCents,
  };
}

/** "Etapa e horários": each step the order reached, with its time, in order. */
export function orderTimeline(order: Order) {
  return orderStatuses
    .filter((status) => order.times[status])
    .map((status) => ({ status, time: order.times[status] ?? "" }));
}

/** Etapa 54: how many lines of a long list of the Painel da Zupt show at a time. */
export const LIST_PAGE = 50;

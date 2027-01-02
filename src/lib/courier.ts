// O app do entregador (fonte da verdade, seção 15.8): a conta de entregador e o vínculo com as
// lojas. Etapa 52: the lists of the stores, the links, the requests and the payments are in the
// banco (src/lib/couriers-db.ts); these rules work on what the app read from there.
import { OWNER_EMAIL_TAKEN, STORE_EMAIL_TAKEN_SIGN_UP, sameEmail } from "./account";
import { isOwnerEmail } from "./admin";
import { changeCents, formatBRL, paymentText } from "./cart";
import { couriersOf, getItem, getStore, type Catalog } from "./catalog";
import { clockNow } from "./clock";
import { addDays, dateLabel, dayKey } from "./dates";
import { periodRange, periods } from "./finance";
import {
  acceptedOf,
  calledOf,
  cancelledByStore,
  declinedOf,
  chargeAtDelivery,
  lineAmount,
  moveOrder,
  type Courier,
  type CourierMark,
  type Order,
} from "./orders";
import type { Store } from "./sample-data";
import { checkEmail, checkProfile, cleanProfile, phoneDigits, type Profile } from "./validation";

/**
 * The conta de entregador; "available" is the Disponível switch and "screenOn" the Manter a
 * tela ligada switch (Etapa 27).
 */
export type CourierAccount = Profile & { available: boolean; screenOn: boolean };

/** What happened to a store's courier with an account: accepted, or the invite refused. */
export type CourierLink = { slug: string; phone: string; state: "vinculado" | "recusado" };

/** "Pedir para entrar numa loja", waiting for the store. */
export type CourierRequest = { slug: string; phone: string };

export type Couriers = {
  accounts: CourierAccount[];
  /** The e-mail of the conta de entregador in use on this device, or null (outside). */
  session: string | null;
  links: CourierLink[];
  requests: CourierRequest[];
  /** Pagamentos ao entregador (Etapa 29), kept for the store and for the courier. */
  payments: CourierPayment[];
};

export type PayWay = "pix" | "dinheiro";

export const payWayName: Record<PayWay, string> = { pix: "Pix", dinheiro: "Dinheiro" };

/**
 * Marcar como pago (tela 65, Etapa 29): the store, the courier (name and phone), the
 * deliveries that were still to pay, their sum, the way and the day. Never edited.
 */
export type CourierPayment = {
  id: string;
  slug: string;
  courier: Courier;
  /** The numbers of the orders it pays. */
  orders: string[];
  cents: number;
  way: PayWay;
  /** "2026-12-14". */
  day: string;
};

/** How the store sees each of its couriers (tela 39). */
export type CourierStatus = "No app" | "Sem app" | "Convite enviado";

export const NO_COURIER_ACCOUNT =
  "Este e-mail ainda não tem conta de entregador. Toque em Criar conta.";
export const COURIER_PHONE_TAKEN = "Este celular já tem conta de entregador. Toque em Entrar.";
export const COURIER_PHONE_HINT = "As lojas acham você por este celular.";

/** The link between a store and a courier is the phone: only its numbers count. */
export function samePhone(a: string, b: string) {
  const digits = phoneDigits(a);
  return digits.length > 0 && digits === phoneDigits(b);
}

export function courierAccountOf(state: Couriers, email: string | null) {
  if (!email) return null;
  return state.accounts.find((account) => sameEmail(account.email, email)) ?? null;
}

function accountByPhone(state: Couriers, phone: string) {
  return state.accounts.find((account) => samePhone(account.phone, phone)) ?? null;
}

function linkOf(state: Couriers, slug: string, phone: string) {
  return state.links.find((link) => link.slug === slug && samePhone(link.phone, phone)) ?? null;
}

function inList(catalog: Catalog, slug: string, phone: string) {
  return couriersOf(slug, catalog).some((courier) => samePhone(courier.phone, phone));
}

function storesBy(catalog: Catalog, keep: (store: Store) => boolean) {
  return catalog.stores.filter(keep);
}

// --- Entrar, Criar conta e Conta (telas 56, 57 e 64) --------------------------------------

/** Entrar (entregador): a valid e-mail, not the owner's, with a conta de entregador. */
export function courierSignInError(state: Couriers, email: string) {
  const error = checkEmail(email);
  if (error) return error;
  if (isOwnerEmail(email)) return OWNER_EMAIL_TAKEN;
  return courierAccountOf(state, email) ? null : NO_COURIER_ACCOUNT;
}

/**
 * The fields of Criar conta de entregador (no current account) and Conta (the account being
 * edited): the customer's checks, the owner's e-mail, and one account per e-mail and phone.
 */
export function courierAccountErrors(
  form: Profile,
  state: Couriers,
  current: CourierAccount | null = null,
) {
  const errors = checkProfile(form);
  const others = state.accounts.filter((account) => account !== current);
  if (!errors.email) {
    if (isOwnerEmail(form.email)) errors.email = OWNER_EMAIL_TAKEN;
    else if (others.some((account) => sameEmail(account.email, form.email))) {
      errors.email = STORE_EMAIL_TAKEN_SIGN_UP;
    }
  }
  if (!errors.phone && others.some((account) => samePhone(account.phone, form.phone))) {
    errors.phone = COURIER_PHONE_TAKEN;
  }
  return errors;
}

export function signInCourier(state: Couriers, email: string): Couriers {
  const account = courierAccountOf(state, email);
  return account ? { ...state, session: account.email } : state;
}

/** Criar conta de entregador: creates the account (Disponível) and enters it. */
export function signUpCourier(state: Couriers, form: Profile): Couriers | null {
  if (Object.keys(courierAccountErrors(form, state)).length > 0) return null;
  const account: CourierAccount = { ...cleanProfile(form), available: true, screenOn: false };
  return { ...state, accounts: [...state.accounts, account], session: account.email };
}

export function signOutCourier(state: Couriers): Couriers {
  return { ...state, session: null };
}

/** Puts the courier in the store's list, in place of the one with the same phone. */
function withCourier(catalog: Catalog, slug: string, courier: Courier, phone = courier.phone) {
  const list = couriersOf(slug, catalog);
  const at = list.findIndex((one) => samePhone(one.phone, phone));
  const next = at < 0 ? [...list, courier] : list.map((one, i) => (i === at ? courier : one));
  return { ...catalog, couriers: { ...catalog.couriers, [slug]: next } };
}

function withoutCourier(catalog: Catalog, slug: string, phone: string): Catalog {
  const list = couriersOf(slug, catalog).filter((one) => !samePhone(one.phone, phone));
  return { ...catalog, couriers: { ...catalog.couriers, [slug]: list } };
}

/**
 * Salvar (Conta): keeps the account; the links go on, and the linked stores get the new name
 * and phone in their lists.
 */
export function saveCourier(
  state: Couriers,
  catalog: Catalog,
  form: Profile,
): { couriers: Couriers; catalog: Catalog } | null {
  const current = courierAccountOf(state, state.session);
  if (!current || Object.keys(courierAccountErrors(form, state, current)).length > 0) return null;
  const next: CourierAccount = { ...current, ...cleanProfile(form) };
  let nextCatalog = catalog;
  for (const store of linkedStoresOf(state, catalog, current)) {
    nextCatalog = withCourier(
      nextCatalog,
      store.slug,
      { name: next.name, phone: next.phone },
      current.phone,
    );
  }
  const move = <T extends { phone: string }>(one: T) =>
    samePhone(one.phone, current.phone) ? { ...one, phone: next.phone } : one;
  return {
    catalog: nextCatalog,
    couriers: {
      accounts: state.accounts.map((account) => (account === current ? next : account)),
      session: next.email,
      links: state.links.map(move),
      requests: state.requests.map(move),
      payments: state.payments,
    },
  };
}

/**
 * Excluir minha conta (LGPD): the account, its links, invites and requests go away. The
 * stores keep the name in their lists and their orders; there it becomes "Sem app".
 */
export function deleteCourier(state: Couriers): Couriers {
  const current = courierAccountOf(state, state.session);
  if (!current) return { ...state, session: null };
  return {
    accounts: state.accounts.filter((account) => account !== current),
    session: null,
    links: state.links.filter((link) => !samePhone(link.phone, current.phone)),
    requests: state.requests.filter((request) => !samePhone(request.phone, current.phone)),
    // The deliveries and the payments stay with the stores: they are the store's record.
    payments: state.payments,
  };
}

// --- Vínculo com as lojas (telas 39, 62 e 63) ---------------------------------------------

/** "No app", "Sem app" or "Convite enviado" for a courier in the store's list. */
export function courierStatus(state: Couriers, slug: string, phone: string): CourierStatus {
  if (!accountByPhone(state, phone)) return "Sem app";
  const link = linkOf(state, slug, phone);
  if (!link) return "Convite enviado";
  return link.state === "vinculado" ? "No app" : "Sem app";
}

/** Convites: stores with the courier's phone in the list and no answer yet. */
export function invitesOf(state: Couriers, catalog: Catalog, account: CourierAccount) {
  return storesBy(
    catalog,
    (store) =>
      inList(catalog, store.slug, account.phone) && !linkOf(state, store.slug, account.phone),
  );
}

/** Minhas lojas: accepted on both sides. */
export function linkedStoresOf(state: Couriers, catalog: Catalog, account: CourierAccount) {
  return storesBy(
    catalog,
    (store) =>
      inList(catalog, store.slug, account.phone) &&
      linkOf(state, store.slug, account.phone)?.state === "vinculado",
  );
}

/** Pedidos enviados: waiting for the store. */
export function requestsSentOf(state: Couriers, catalog: Catalog, account: CourierAccount) {
  return storesBy(catalog, (store) => hasRequest(state, store.slug, account.phone));
}

function hasRequest(state: Couriers, slug: string, phone: string) {
  return state.requests.some((request) => request.slug === slug && samePhone(request.phone, phone));
}

/** Pedidos para entregar of a store (tela 39): the name and phone of each account. */
export function storeRequestsOf(state: Couriers, slug: string): Courier[] {
  return state.requests
    .filter((request) => request.slug === slug)
    .map((request) => accountByPhone(state, request.phone))
    .filter((account): account is CourierAccount => account !== null)
    .map((account) => ({ name: account.name, phone: account.phone }));
}

/** The store gets the courier (name and phone of the account) as "No app". */
function link(
  state: Couriers,
  catalog: Catalog,
  account: CourierAccount,
  slug: string,
): { couriers: Couriers; catalog: Catalog } {
  return {
    catalog: withCourier(catalog, slug, { name: account.name, phone: account.phone }),
    couriers: {
      ...state,
      links: [
        ...state.links.filter((one) => !(one.slug === slug && samePhone(one.phone, account.phone))),
        { slug, phone: account.phone, state: "vinculado" },
      ],
      requests: state.requests.filter(
        (request) => !(request.slug === slug && samePhone(request.phone, account.phone)),
      ),
    },
  };
}

export function acceptInvite(state: Couriers, catalog: Catalog, slug: string) {
  const account = courierAccountOf(state, state.session);
  if (!account || !invitesOf(state, catalog, account).some((store) => store.slug === slug)) {
    return null;
  }
  return link(state, catalog, account, slug);
}

/** Recusar: the invite goes away; at the store, the courier is "Sem app" again. */
export function refuseInvite(state: Couriers, catalog: Catalog, slug: string): Couriers | null {
  const account = courierAccountOf(state, state.session);
  if (!account || !invitesOf(state, catalog, account).some((store) => store.slug === slug)) {
    return null;
  }
  return { ...state, links: [...state.links, { slug, phone: account.phone, state: "recusado" }] };
}

/** Sair da loja: undoes the link and takes the courier out of the store's list. */
export function leaveStore(state: Couriers, catalog: Catalog, slug: string) {
  const account = courierAccountOf(state, state.session);
  if (!account || !linkedStoresOf(state, catalog, account).some((store) => store.slug === slug)) {
    return null;
  }
  return {
    catalog: withoutCourier(catalog, slug, account.phone),
    couriers: {
      ...state,
      links: state.links.filter(
        (one) => !(one.slug === slug && samePhone(one.phone, account.phone)),
      ),
    },
  };
}

/**
 * Pedir para entregar (tela 63): only for a store the customer sees, not linked yet and not
 * asked yet.
 */
export function requestStore(
  state: Couriers,
  catalog: Catalog,
  slug: string,
  shows: (store: Store) => boolean,
): Couriers | null {
  const account = courierAccountOf(state, state.session);
  const store = catalog.stores.find((one) => one.slug === slug);
  if (!account || !store || !shows(store)) return null;
  if (requestLabel(state, catalog, account, slug)) return null;
  return { ...state, requests: [...state.requests, { slug, phone: account.phone }] };
}

/** Etapa 37: the text for a store that already invited the courier (tela 63). */
export const INVITED_LABEL = "Esta loja já te convidou";

/**
 * Polimento 62: the short notice on a store's invite, in the courier's app (seção 12, item 62):
 * he delivers for the store that invited him, not for the Zupt.
 */
export function inviteNotice(storeName: string) {
  return `Você entrega para a loja ${storeName}, que te convidou, e não para a Zupz.`;
}

/**
 * "Você já trabalha aqui", "Esta loja já te convidou" (Etapa 37), "Pedido enviado", or null
 * when the request can be sent.
 */
export function requestLabel(
  state: Couriers,
  catalog: Catalog,
  account: CourierAccount,
  slug: string,
) {
  if (linkedStoresOf(state, catalog, account).some((store) => store.slug === slug)) {
    return "Você já trabalha aqui";
  }
  if (invitesOf(state, catalog, account).some((store) => store.slug === slug)) {
    return INVITED_LABEL;
  }
  return hasRequest(state, slug, account.phone) ? "Pedido enviado" : null;
}

export function cancelRequest(state: Couriers, slug: string): Couriers | null {
  const account = courierAccountOf(state, state.session);
  if (!account || !hasRequest(state, slug, account.phone)) return null;
  return {
    ...state,
    requests: state.requests.filter(
      (request) => !(request.slug === slug && samePhone(request.phone, account.phone)),
    ),
  };
}

/** Aprovar (tela 39): the store gets the courier as "No app". */
export function approveRequest(state: Couriers, catalog: Catalog, slug: string, phone: string) {
  const account = accountByPhone(state, phone);
  if (!account || !hasRequest(state, slug, phone)) return null;
  return link(state, catalog, account, slug);
}

/** Recusar (tela 39): the request goes away and can be sent again. */
export function refuseRequest(state: Couriers, slug: string, phone: string): Couriers | null {
  if (!hasRequest(state, slug, phone)) return null;
  return {
    ...state,
    requests: state.requests.filter(
      (request) => !(request.slug === slug && samePhone(request.phone, phone)),
    ),
  };
}

/** Salvar (tela 39): a courier removed from the list loses the link with that store. */
export function linksAfterStoreSave(state: Couriers, slug: string, list: Courier[]): Couriers {
  return {
    ...state,
    links: state.links.filter(
      (one) => one.slug !== slug || list.some((courier) => samePhone(courier.phone, one.phone)),
    ),
  };
}

// --- Pronto para retirar, Entregas e o aviso (Etapa 27) -----------------------------------

export const TAKEN_BY_OTHER = "Outro entregador já pegou este pedido.";

/** Etapa 117: the corrida is accepted first; another courier accepted it. */
export const ACCEPTED_BY_OTHER = "Outro entregador já aceitou este pedido.";

/** Etapa 117: he said "Não posso agora" for this order. */
export const DECLINED_BY_HIM = "Você avisou a loja que não pode agora.";

/** Etapa 117: he had accepted, and the store called again (someone else, or all again). */
export const CALLED_OTHER = "A loja chamou de novo e este pedido não está mais com você.";

/** Etapa 33: the store cancelled an order the courier took or was called for. */
export const CANCELLED_BY_STORE = "A loja cancelou este pedido.";

export function cancelledForHim(order: Order, account: CourierAccount) {
  if (!cancelledByStore(order)) return false;
  if (order.courier && samePhone(order.courier.phone, account.phone)) return true;
  return wasCalled(order, account);
}

function isLinked(state: Couriers, catalog: Catalog, slug: string, phone: string) {
  return inList(catalog, slug, phone) && linkOf(state, slug, phone)?.state === "vinculado";
}

/** Chamar quem? (tela 27): the couriers linked to the store that are Disponível now. */
export function availableCouriersOf(state: Couriers, catalog: Catalog, slug: string): Courier[] {
  return state.accounts
    .filter((account) => account.available && isLinked(state, catalog, slug, account.phone))
    .map((account) => ({ name: account.name, phone: account.phone }));
}

/** "Disponível agora" in the store's list (tela 39). */
export function isAvailableNow(state: Couriers, catalog: Catalog, slug: string, phone: string) {
  return availableCouriersOf(state, catalog, slug).some((one) => samePhone(one.phone, phone));
}

/** "Todos os disponíveis", or this courier by name. */
export function wasCalled(order: Pick<Order, "called">, account: CourierAccount) {
  const called = calledOf(order);
  if (called === "todos") return true;
  return called !== "ninguem" && samePhone(called.phone, account.phone);
}

/** A few minutes of difference between the phone's clock and the banco's. */
const CLOCK_SLACK_MS = 5 * 60_000;

/**
 * The moment the order was ready, or null without a good day and time. The order keeps the day
 * it was placed and only the time of each step ("00:10"); a time of Pronto before the time it
 * was placed ("23:50") passed midnight, so it was ready on the next day, once that day has come.
 * Before it comes, the same day, as always: the example orders of the banco de teste are placed
 * at night ("18:50") even when they get ready in the morning.
 */
export function readyAt(order: Pick<Order, "day" | "times">, now: Date) {
  const time = order.times.pronto;
  if (!time || !/^\d{4}-\d{2}-\d{2}$/.test(order.day) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [year = 0, month = 1, day = 1] = order.day.split("-").map(Number);
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const sameDay = new Date(year, month - 1, day, hours, minutes);
  const placed = order.times.aguardando;
  if (placed === undefined || !/^\d{2}:\d{2}$/.test(placed) || time >= placed) return sameDay;
  const nextDay = new Date(year, month - 1, day + 1, hours, minutes);
  return nextDay.getTime() <= now.getTime() + CLOCK_SLACK_MS ? nextDay : sameDay;
}

/** The order of Pronto: the moment it was ready (one without a good day and time first). */
function readyKey(order: Order, now: Date) {
  return readyAt(order, now)?.getTime() ?? 0;
}

/** Etapa 117: he accepted this corrida. */
export function acceptedByHim(order: Pick<Order, "accepted">, account: CourierAccount) {
  const accepted = acceptedOf(order);
  return accepted !== null && samePhone(accepted.phone, account.phone);
}

/** Etapa 117: another courier accepted this corrida first (it stays with him). */
export function acceptedByOther(order: Pick<Order, "accepted">, account: CourierAccount) {
  const accepted = acceptedOf(order);
  return accepted !== null && !samePhone(accepted.phone, account.phone);
}

/**
 * Etapa 117: he said "Não posso agora" for this order (and did not accept it afterwards: the
 * banco takes him out of the list when he accepts).
 */
export function declinedByHim(
  order: Pick<Order, "declined" | "accepted">,
  account: CourierAccount,
) {
  return (
    !acceptedByHim(order, account) &&
    declinedOf(order).some((one) => samePhone(one.phone, account.phone))
  );
}

/**
 * Peguei o pedido only counts in Pronto, called, at a linked store and Disponível; since Etapa
 * 117, not when another courier accepted the corrida.
 */
export function canPickUp(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
) {
  return (
    order.status === "pronto" &&
    account.available &&
    isLinked(state, catalog, order.storeSlug, account.phone) &&
    wasCalled(order, account) &&
    !acceptedByOther(order, account)
  );
}

/** Etapa 117: Aceitar counts like Peguei o pedido, while nobody accepted the corrida. */
export function canAccept(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
) {
  return canPickUp(state, catalog, order, account) && !acceptedByHim(order, account);
}

function markOf(account: CourierAccount, now: Date): CourierMark {
  const at = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  return { name: account.name, phone: account.phone, at };
}

/**
 * Etapa 117: Aceitar. The corrida is his; whoever accepts first keeps it (the banco says who was
 * first, writes the name and the time, and takes him out of the list of "Não posso agora": the
 * banco takes only one of the two at a time from the courier). Returns the order, the message
 * when another courier accepted it, or null.
 */
export function accept(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
  now: Date,
): Order | typeof ACCEPTED_BY_OTHER | null {
  if (order.status === "pronto" && acceptedByOther(order, account)) return ACCEPTED_BY_OTHER;
  if (!canAccept(state, catalog, order, account)) return null;
  return { ...order, accepted: markOf(account, now) };
}

/**
 * Etapa 117: "Não posso agora". Only who was called, before anyone accepts; the store sees it
 * at once. Returns the order, or null.
 */
export function decline(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
  now: Date,
): Order | null {
  if (
    order.status !== "pronto" ||
    !isLinked(state, catalog, order.storeSlug, account.phone) ||
    !wasCalled(order, account) ||
    acceptedOf(order) !== null
  ) {
    return null;
  }
  const others = declinedOf(order).filter((one) => !samePhone(one.phone, account.phone));
  return { ...order, declined: [...others, markOf(account, now)] };
}

/**
 * Para pegar: what he was called for at his stores, the one ready longest first. Etapa 117: also
 * the corrida he accepted, and not what he said "Não posso agora" for.
 */
export function toPickUp(
  state: Couriers,
  catalog: Catalog,
  orders: Order[],
  account: CourierAccount,
  now: Date = clockNow(),
) {
  return orders
    .filter((order) => canPickUp(state, catalog, order, account) && !declinedByHim(order, account))
    .sort((a, b) => readyKey(a, now) - readyKey(b, now));
}

/** Etapa 117: what still calls him (the phone rings): the list without what he accepted. */
export function stillCalling(list: Order[], account: CourierAccount) {
  return list.filter((order) => !acceptedByHim(order, account));
}

/** Comigo: on the way or arrived, with his phone. Indisponível still sees them. */
export function withMe(orders: Order[], account: CourierAccount) {
  return orders
    .filter(
      (order) =>
        (order.status === "saiu" || order.status === "chegou") &&
        order.courier !== null &&
        samePhone(order.courier.phone, account.phone),
    )
    .sort((a, b) => Number(a.number) - Number(b.number));
}

/**
 * Peguei o pedido: the order goes to Saiu para entrega with the account's name and phone;
 * whoever takes it first keeps it. Returns the order, the message when another courier took it,
 * or null when it cannot be taken.
 */
export function pickUp(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
  now: Date,
): Order | typeof TAKEN_BY_OTHER | typeof ACCEPTED_BY_OTHER | null {
  if (canPickUp(state, catalog, order, account)) {
    return moveOrder(order, "saiu", "entregador", now, {
      courier: { name: account.name, phone: account.phone },
      courierCents: courierValueCents(order, getStore(order.storeSlug, catalog)),
    });
  }
  if (
    order.status !== "pronto" &&
    order.courier &&
    !samePhone(order.courier.phone, account.phone)
  ) {
    return TAKEN_BY_OTHER;
  }
  // Etapa 117: another courier accepted the corrida first.
  if (order.status === "pronto" && acceptedByOther(order, account)) return ACCEPTED_BY_OTHER;
  return null;
}

export const DELIVERY_NOT_FOUND = "Entrega não encontrada";

/**
 * Acerto A2 (27/12/2026): the text of Entrega (tela 59) when he cannot see the order. One that
 * was on his screen to take (`offered`) and is gone went to another courier: the banco hides an
 * order of another courier at once, so the app never sees who took it.
 */
export function goneText(
  order: Order | undefined,
  account: CourierAccount,
  offered: boolean,
  hadAccepted = false,
): string {
  if (order && cancelledForHim(order, account)) return CANCELLED_BY_STORE;
  // Etapa 117: he said "Não posso agora"; or he had accepted and the store called again.
  if (order && order.status === "pronto" && declinedByHim(order, account)) return DECLINED_BY_HIM;
  if (hadAccepted) return CALLED_OTHER;
  // Etapa 117: it was on his screen to take and the banco hid it: since the corrida is accepted
  // first, another courier accepted it.
  if (offered) return ACCEPTED_BY_OTHER;
  if (order && order.status === "pronto" && acceptedByOther(order, account)) {
    return wasCalled(order, account) ? ACCEPTED_BY_OTHER : DELIVERY_NOT_FOUND;
  }
  const takenByOther =
    order !== undefined &&
    order.courier !== null &&
    !samePhone(order.courier.phone, account.phone) &&
    wasCalled(order, account);
  return takenByOther ? TAKEN_BY_OTHER : DELIVERY_NOT_FOUND;
}

/**
 * Entrega (tela 59): an order he can take now, or one that is (or was) with him. Any other
 * is "Entrega não encontrada" (or, since Acerto A2, the text of `goneText`).
 */
export function seesDelivery(
  state: Couriers,
  catalog: Catalog,
  order: Order,
  account: CourierAccount,
) {
  if (order.courier && samePhone(order.courier.phone, account.phone)) {
    return order.status === "saiu" || order.status === "chegou" || order.status === "entregue";
  }
  return (
    order.status === "pronto" &&
    isLinked(state, catalog, order.storeSlug, account.phone) &&
    wasCalled(order, account) &&
    // Etapa 117: not the corrida another courier accepted, nor what he said he cannot take.
    !acceptedByOther(order, account) &&
    !declinedByHim(order, account)
  );
}

/**
 * The value of a delivery for the courier (Etapa 29): the delivery fee; with free delivery,
 * the store's value per delivery (tela 39).
 */
export function courierValueCents(
  order: Pick<Order, "deliveryCents">,
  store: Pick<Store, "courierCents"> | undefined,
) {
  return order.deliveryCents > 0 ? order.deliveryCents : (store?.courierCents ?? 0);
}

/**
 * "Você ganha": the value frozen when the order went out; before that (and on orders saved
 * before Etapa 29) the value it would have now. Null when there is none.
 */
export function earnCents(
  order: Pick<Order, "deliveryCents" | "courierCents">,
  store?: Pick<Store, "courierCents">,
) {
  const cents =
    typeof order.courierCents === "number" && Number.isInteger(order.courierCents)
      ? order.courierCents
      : courierValueCents(order, store);
  return cents > 0 ? cents : null;
}

/** "Pix na entrega · cobrar R$ 41,70", or with cash "… cobrar R$ 41,70 e levar R$ 8,30 de troco". */
export function chargeText(order: Order) {
  const charge = chargeAtDelivery(order);
  const change =
    order.payment.method === "dinheiro" && order.payment.cashCents
      ? (changeCents(charge, order.payment.cashCents) ?? 0)
      : 0;
  const text = `${paymentText(order.payment, false)} · cobrar ${formatBRL(charge)}`;
  return change > 0 ? `${text} e levar ${formatBRL(change)} de troco` : text;
}

/**
 * "Pronto há 3 min": the minutes since the order was ready (at least 1), also when it passed
 * midnight (placed at 23:50, ready at 00:10).
 */
export function readyMinutes(order: Pick<Order, "day" | "times">, now: Date) {
  const ready = readyAt(order, now);
  if (!ready) return 1;
  return Math.max(1, Math.floor((now.getTime() - ready.getTime()) / 60_000));
}

/**
 * Faixa de chamado (tela 58): the newest order to pick up that was not silenced, or null.
 * The list comes from toPickUp (the one ready longest first).
 */
export function calledOrder(list: Order[], silenced: string[]) {
  return [...list].reverse().find((order) => !silenced.includes(order.number)) ?? null;
}

/**
 * Etapa 84 (plano do polimento do entregador, P1): one strip at the top, not two cards. With an
 * order ready, only its strip (any touch on it also turns the sound on); without, the strip that
 * turns the sound on; with neither, nothing.
 */
export function alertStrip(state: { banner: boolean; call: boolean }) {
  if (state.call) return "pedido" as const;
  if (state.banner) return "som" as const;
  return null;
}

/** Etapa 84 (P8): from 10 minutes ready, "Pronto há N min" turns pink: the store is waiting. */
export const READY_LONG_MINUTES = 10;
export function readyLong(minutes: number) {
  return minutes >= READY_LONG_MINUTES;
}

// --- Entrega na rua (Etapa 28) -------------------------------------------------------------

export const WRONG_CODE = "O código não confere.";
/** Etapa 57: after 5 wrong codes in the same order, the banco stops checking for 15 minutes. */
export const TOO_MANY_CODES =
  "Muitos códigos errados neste pedido. Espere 15 minutos e peça o código ao cliente de novo.";

function isHis(order: Order, account: CourierAccount) {
  return order.courier !== null && samePhone(order.courier.phone, account.phone);
}

/**
 * What the courier sees of the customer (LGPD): before taking the order only the bairro
 * ("antes"); with him, the name, phone, full address and reference ("durante"); once
 * delivered, only the store, the day, the bairro and the value ("depois").
 */
export function customerView(order: Order, account: CourierAccount) {
  if (!isHis(order, account)) return "antes" as const;
  if (order.status === "saiu" || order.status === "chegou") return "durante" as const;
  return order.status === "entregue" ? ("depois" as const) : ("antes" as const);
}

/** Cheguei: in Saiu para entrega with him, the order goes to Chegou. */
export function arrive(order: Order, account: CourierAccount, now: Date) {
  if (order.status !== "saiu" || !isHis(order, account)) return null;
  return moveOrder(order, "chegou", "entregador", now);
}

/** Confirmar entrega: in Chegou with him and the right code, the order is Entregue. */
export function deliver(order: Order, account: CourierAccount, code: string, now: Date) {
  if (order.status !== "chegou" || !isHis(order, account)) return null;
  return moveOrder(order, "entregue", "entregador", now, { code });
}

/** The Disponível switch (tela 58): the app remembers the choice. */
export function setAvailable(state: Couriers, available: boolean): Couriers {
  return withAccount(state, (account) => ({ ...account, available }));
}

/** Manter a tela ligada (tela 64): starts off. */
export function setScreenOn(state: Couriers, screenOn: boolean): Couriers {
  return withAccount(state, (account) => ({ ...account, screenOn }));
}

function withAccount(state: Couriers, change: (account: CourierAccount) => CourierAccount) {
  const current = courierAccountOf(state, state.session);
  if (!current) return state;
  return {
    ...state,
    accounts: state.accounts.map((account) => (account === current ? change(account) : account)),
  };
}

// --- Ganhos e pagamentos (Etapa 29) --------------------------------------------------------

/** The periods of Ganhos (tela 60): Hoje (it starts there), 7 dias, Este mês and Mês passado. */
export const earningPeriods = periods.filter((period) =>
  ["hoje", "7-dias", "este-mes", "mes-passado"].includes(period.id),
) as { id: EarningPeriodId; name: string }[];

export type EarningPeriodId = "hoje" | "7-dias" | "este-mes" | "mes-passado";

/** The value of a delivered order for its courier, in cents (0 when there is none). */
export function deliveryValue(order: Order, catalog: Catalog) {
  return earnCents(order, getStore(order.storeSlug, catalog)) ?? 0;
}

/** Only orders Entregue with the courier's phone count (seção 15.8). */
export function deliveriesOf(orders: Order[], phone: string, slug?: string) {
  return orders.filter(
    (order) =>
      order.status === "entregue" &&
      order.courier !== null &&
      samePhone(order.courier.phone, phone) &&
      (slug === undefined || order.storeSlug === slug),
  );
}

function paidAt(payments: CourierPayment[], slug: string) {
  const numbers = new Set<string>();
  for (const payment of payments) {
    if (payment.slug === slug) for (const number of payment.orders) numbers.add(number);
  }
  return numbers;
}

/** A receber / Falta pagar: his deliveries at the store in no payment, the oldest first. */
export function unpaidOf(orders: Order[], payments: CourierPayment[], slug: string, phone: string) {
  const paid = paidAt(payments, slug);
  return deliveriesOf(orders, phone, slug)
    .filter((order) => !paid.has(order.number))
    .sort((a, b) => a.day.localeCompare(b.day) || Number(a.number) - Number(b.number));
}

function sumValues(list: Order[], catalog: Catalog) {
  return list.reduce((sum, order) => sum + deliveryValue(order, catalog), 0);
}

export function unpaidCents(
  orders: Order[],
  payments: CourierPayment[],
  catalog: Catalog,
  slug: string,
  phone: string,
) {
  return sumValues(unpaidOf(orders, payments, slug, phone), catalog);
}

/** The payments of a store (and of one courier there), the newest first. */
export function paymentsOf(payments: CourierPayment[], slug?: string, phone?: string) {
  return payments
    .filter(
      (payment) =>
        (slug === undefined || payment.slug === slug) &&
        (phone === undefined || samePhone(payment.courier.phone, phone)),
    )
    .sort((a, b) => b.day.localeCompare(a.day) || paymentNumber(b) - paymentNumber(a));
}

function paymentNumber(payment: Pick<CourierPayment, "id">) {
  return Number(/^pag-(\d+)$/.exec(payment.id)?.[1] ?? 0);
}

function within(day: string, range: { from: string; to: string }) {
  return day >= range.from && day <= range.to;
}

/**
 * Ganhos (tela 60) in a period: Ganhou and Entregas of the period (by the day the order was
 * placed), Recebido (the payments of the period), A receber (everything not paid yet) and
 * each store with deliveries, something to receive or a payment in the period.
 */
export function earningsOf(
  orders: Order[],
  payments: CourierPayment[],
  catalog: Catalog,
  phone: string,
  period: EarningPeriodId,
  now: Date,
) {
  const range = periodRange(period, now)!;
  const mine = deliveriesOf(orders, phone);
  const slugs = [
    ...new Set([
      ...mine.map((order) => order.storeSlug),
      ...paymentsOf(payments, undefined, phone).map((p) => p.slug),
    ]),
  ];
  const stores = slugs
    .map((slug) => {
      const store = getStore(slug, catalog);
      const done = mine.filter((order) => order.storeSlug === slug && within(order.day, range));
      return {
        slug,
        name: store?.name ?? "Loja",
        deliveries: done.length,
        earnedCents: sumValues(done, catalog),
        toReceiveCents: unpaidCents(orders, payments, catalog, slug, phone),
        receivedCents: paymentsOf(payments, slug, phone)
          .filter((payment) => within(payment.day, range))
          .reduce((sum, payment) => sum + payment.cents, 0),
      };
    })
    .filter((one) => one.deliveries > 0 || one.toReceiveCents > 0 || one.receivedCents > 0)
    .sort((a, b) => b.earnedCents - a.earnedCents || a.name.localeCompare(b.name));
  return {
    earnedCents: stores.reduce((sum, one) => sum + one.earnedCents, 0),
    deliveries: stores.reduce((sum, one) => sum + one.deliveries, 0),
    receivedCents: stores.reduce((sum, one) => sum + one.receivedCents, 0),
    toReceiveCents: stores.reduce((sum, one) => sum + one.toReceiveCents, 0),
    stores,
  };
}

/**
 * Dinheiro de clientes (tela 60): what he charged at the door today, on his orders delivered
 * with "Dinheiro na entrega". Only a reminder: the app takes nothing off.
 */
export function cashFromCustomers(orders: Order[], phone: string, now: Date) {
  const today = dayKey(now);
  return deliveriesOf(orders, phone)
    .filter((order) => order.day === today && order.payment.method === "dinheiro")
    .reduce((sum, order) => sum + chargeAtDelivery(order), 0);
}

/** "Hoje" or "14 de dezembro". */
export function dayName(day: string, now: Date) {
  if (day === dayKey(now)) return "Hoje";
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return dateLabel(new Date(year, month - 1, date));
}

/**
 * Pagar entregadores (tela 65): each courier with something to pay at the store, with or
 * without the app, also one removed from the list. The name is the one in the store's list,
 * or the one of the last delivery.
 */
export function toPayOf(
  orders: Order[],
  payments: CourierPayment[],
  catalog: Catalog,
  slug: string,
) {
  const unpaid = new Map<string, Order[]>();
  const paid = paidAt(payments, slug);
  for (const order of orders) {
    if (order.status !== "entregue" || order.storeSlug !== slug || !order.courier) continue;
    if (paid.has(order.number)) continue;
    const key = phoneDigits(order.courier.phone);
    if (!key) continue;
    unpaid.set(key, [...(unpaid.get(key) ?? []), order]);
  }
  const list = couriersOf(slug, catalog);
  return [...unpaid.values()]
    .map((group) => {
      const sorted = [...group].sort(
        (a, b) => a.day.localeCompare(b.day) || Number(a.number) - Number(b.number),
      );
      const last = sorted[sorted.length - 1]!;
      const inList = list.find((one) => samePhone(one.phone, last.courier!.phone));
      return {
        courier: inList ?? last.courier!,
        orders: sorted,
        cents: sumValues(sorted, catalog),
        since: sorted[0]!.day,
      };
    })
    .filter((one) => one.cents > 0)
    .sort((a, b) => b.cents - a.cents || a.courier.name.localeCompare(b.courier.name));
}

/**
 * Marcar como pago (tela 65): one payment with everything still to pay to that courier at
 * that store, dated today. Null when there is nothing to pay.
 */
export function markPaid(
  state: Couriers,
  orders: Order[],
  catalog: Catalog,
  slug: string,
  phone: string,
  way: PayWay,
  now: Date,
): Couriers | null {
  const one = toPayOf(orders, state.payments, catalog, slug).find((item) =>
    samePhone(item.courier.phone, phone),
  );
  if (!one) return null;
  const next = state.payments.reduce((max, payment) => Math.max(max, paymentNumber(payment)), 0);
  const payment: CourierPayment = {
    id: `pag-${next + 1}`,
    slug,
    courier: { name: one.courier.name, phone: one.courier.phone },
    orders: one.orders.map((order) => order.number),
    cents: one.cents,
    way,
    day: dayKey(now),
  };
  return { ...state, payments: [...state.payments, payment] };
}

/** Desfazer pagamento: the payment goes away and its deliveries are to pay again. */
export function undoPayment(state: Couriers, id: string): Couriers | null {
  if (!state.payments.some((payment) => payment.id === id)) return null;
  return { ...state, payments: state.payments.filter((payment) => payment.id !== id) };
}

/**
 * What a courier still has to receive at each store (Sair da loja and Excluir minha conta),
 * only the stores with something.
 */
export function toReceiveByStore(
  orders: Order[],
  payments: CourierPayment[],
  catalog: Catalog,
  phone: string,
) {
  const slugs = [...new Set(deliveriesOf(orders, phone).map((order) => order.storeSlug))];
  return slugs
    .map((slug) => ({
      slug,
      name: getStore(slug, catalog)?.name ?? "Loja",
      cents: unpaidCents(orders, payments, catalog, slug, phone),
    }))
    .filter((one) => one.cents > 0);
}

/**
 * EXEMPLO (seção 15.8): each store paid its couriers every Monday, by Pix, the deliveries of
 * the week before (Monday to Sunday); the deliveries of this week are still to pay.
 */
export function samplePaymentsFor(orders: Order[], catalog: Catalog, today: Date) {
  const monday = (day: string) => {
    const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
    const at = new Date(year, month - 1, date);
    return addDays(at, -((at.getDay() + 6) % 7));
  };
  const thisWeek = dayKey(monday(dayKey(today)));
  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    if (order.status !== "entregue" || !order.courier) continue;
    const start = dayKey(monday(order.day));
    if (start >= thisWeek) continue;
    const key = `${dayKey(addDays(monday(order.day), 7))}|${order.storeSlug}|${phoneDigits(order.courier.phone)}`;
    groups.set(key, [...(groups.get(key) ?? []), order]);
  }
  const payments: CourierPayment[] = [];
  for (const key of [...groups.keys()].sort()) {
    const group = groups.get(key)!.sort((a, b) => Number(a.number) - Number(b.number));
    const [day = "", slug = ""] = key.split("|");
    const last = group[group.length - 1]!;
    payments.push({
      id: `pag-${payments.length + 1}`,
      slug,
      courier: { name: last.courier!.name, phone: last.courier!.phone },
      orders: group.map((order) => order.number),
      cents: sumValues(group, catalog),
      way: "pix",
      day,
    });
  }
  return payments.filter((payment) => payment.cents > 0);
}

// --- Guardado no aparelho ----------------------------------------------------------------

type Loose<K extends string> = Partial<Record<K, unknown>>;

function loose<K extends string>(value: unknown): Loose<K> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Loose<K>)
    : null;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** The saved courier part; null when it is missing (who used the app before Etapa 26). */
export function readCouriers(value: unknown, catalog: Catalog): Couriers | null {
  const raw = loose<keyof Couriers>(value);
  if (!raw) return null;
  const hasStore = (slug: unknown): slug is string =>
    typeof slug === "string" && catalog.stores.some((store) => store.slug === slug);
  const accounts: CourierAccount[] = [];
  for (const item of list(raw.accounts)) {
    const one = loose<keyof CourierAccount>(item);
    if (
      !one ||
      typeof one.name !== "string" ||
      typeof one.phone !== "string" ||
      typeof one.email !== "string"
    ) {
      continue;
    }
    const profile = { name: one.name, phone: one.phone, email: one.email };
    // A damaged account, or a second one with the same e-mail or phone, is left out.
    if (
      Object.keys(checkProfile(profile)).length > 0 ||
      accounts.some((kept) => sameEmail(kept.email, profile.email)) ||
      accounts.some((kept) => samePhone(kept.phone, profile.phone))
    ) {
      continue;
    }
    accounts.push({
      ...cleanProfile(profile),
      available: one.available !== false,
      screenOn: one.screenOn === true,
    });
  }
  const links: CourierLink[] = [];
  for (const item of list(raw.links)) {
    const one = loose<keyof CourierLink>(item);
    if (
      one &&
      hasStore(one.slug) &&
      typeof one.phone === "string" &&
      (one.state === "vinculado" || one.state === "recusado")
    ) {
      links.push({ slug: one.slug, phone: one.phone, state: one.state });
    }
  }
  const requests: CourierRequest[] = [];
  for (const item of list(raw.requests)) {
    const one = loose<keyof CourierRequest>(item);
    if (one && hasStore(one.slug) && typeof one.phone === "string") {
      requests.push({ slug: one.slug, phone: one.phone });
    }
  }
  const payments: CourierPayment[] = [];
  for (const item of list(raw.payments)) {
    const one = loose<keyof CourierPayment>(item);
    const courier = loose<keyof Courier>(one?.courier);
    if (
      one &&
      courier &&
      typeof one.id === "string" &&
      !payments.some((kept) => kept.id === one.id) &&
      hasStore(one.slug) &&
      typeof courier.name === "string" &&
      typeof courier.phone === "string" &&
      Array.isArray(one.orders) &&
      one.orders.every((number) => typeof number === "string") &&
      typeof one.cents === "number" &&
      Number.isInteger(one.cents) &&
      one.cents > 0 &&
      (one.way === "pix" || one.way === "dinheiro") &&
      typeof one.day === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(one.day)
    ) {
      payments.push({
        id: one.id,
        slug: one.slug,
        courier: { name: courier.name, phone: courier.phone },
        orders: [...(one.orders as string[])],
        cents: one.cents,
        way: one.way,
        day: one.day,
      });
    }
  }
  const session = typeof raw.session === "string" ? raw.session : null;
  return {
    accounts,
    session:
      courierAccountOf({ accounts, session, links, requests, payments }, session)?.email ?? null,
    links,
    requests,
    payments,
  };
}

/** Whether the saved courier part already has the payments (from Etapa 29 on). */
export function hasSavedPayments(value: unknown) {
  return Array.isArray(loose<keyof Couriers>(value)?.payments);
}

/**
 * Who used the app before Etapa 26 gets the example conta de entregador, and the example
 * stores get Rafael in their lists (linked to two, invited by the third).
 */
export function catalogWithSampleCourier(catalog: Catalog, courier: Courier, slugs: string[]) {
  let next = catalog;
  for (const slug of slugs) {
    if (!catalog.stores.some((store) => store.slug === slug)) continue;
    if (!inList(next, slug, courier.phone)) next = withCourier(next, slug, courier);
  }
  return next;
}

/**
 * Etapa 49: the conta de entregador that came from the banco enters on this device, in place
 * of the one kept here with the same e-mail.
 */
export function enterCourierAccount(state: Couriers, account: CourierAccount): Couriers {
  return {
    ...state,
    accounts: [...state.accounts.filter((one) => !sameEmail(one.email, account.email)), account],
    session: account.email,
  };
}

// --- Polimento na rua (Etapa 85, plano do polimento do entregador) ---------------------------

/** P4 (decisão D1): "O que levar" shows 5 lines, then "Ver todos". */
export const CARRY_SHOWN = 5;

/** P4: what to take, with the amounts and no prices: "2x X-Burguer", "500 g Picanha". */
export function carryLines(order: Pick<Order, "lines">, catalog: Catalog) {
  return order.lines.map((line) => {
    const name = getItem(line.itemId, catalog)?.name ?? "Item";
    return line.grams ? `${lineAmount(line)} ${name}` : `${line.qty}x ${name}`;
  });
}

/** P5: "Hoje: 5 entregas · R$ 24,50" (the numbers of Ganhos, Hoje). */
export function todayText(today: { deliveries: number; earnedCents: number }) {
  const word = today.deliveries === 1 ? "entrega" : "entregas";
  return `Hoje: ${today.deliveries} ${word} · ${formatBRL(today.earnedCents)}`;
}

// Períodos e números do Painel da Zupt (fonte da verdade, seção 14.8: "Períodos" and
// "Financeiro"). Money in integer cents; orders count by the full day they were placed.
import type { Catalog } from "./catalog";
import { addDays, dayKey, dayOfNextMonth, monthLabel } from "./dates";
import { CARD_KINDS, cardKindName, formatBRL, isCardKind, paymentText } from "./cart";
import { statusNameOf, type Order } from "./orders";
import { chargeMonths, defaultGeneral, monthlyFor, orderCommission as zuptPart } from "./billing";
import type { GeneralBilling } from "./billing";
import { closingKey, type Store } from "./sample-data";
import { checkPixKey, type PixKeyType } from "./pix";
import { citySlug, type City } from "./cidades";

/** The periods of Pedidos (tela 43). "Tudo" is only there; it starts there too. */
export const periods = [
  { id: "hoje", name: "Hoje" },
  { id: "7-dias", name: "7 dias" },
  { id: "30-dias", name: "30 dias" },
  { id: "este-mes", name: "Este mês" },
  { id: "mes-passado", name: "Mês passado" },
  { id: "tudo", name: "Tudo" },
] as const;

export type PeriodId = (typeof periods)[number]["id"];

/** The first and last full day of a period ("2026-12-01" to "2026-12-19"); null is "Tudo". */
export function periodRange(id: PeriodId, now: Date): { from: string; to: string } | null {
  const today = dayKey(now);
  switch (id) {
    case "hoje":
      return { from: today, to: today };
    case "7-dias":
      return { from: dayKey(addDays(now, -6)), to: today };
    case "30-dias":
      return { from: dayKey(addDays(now, -29)), to: today };
    case "este-mes":
      return { from: dayKey(new Date(now.getFullYear(), now.getMonth(), 1)), to: today };
    case "mes-passado":
      return {
        from: dayKey(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        // Day 0 of this month is the last day of the month before.
        to: dayKey(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
    case "tudo":
      return null;
  }
}

/** The orders placed inside the period (the full days compare as text). */
export function ordersInPeriod(orders: Order[], id: PeriodId, now: Date) {
  const range = periodRange(id, now);
  if (!range) return orders;
  return orders.filter((order) => order.day >= range.from && order.day <= range.to);
}

/**
 * The Zupt's part of one order's items, the same sum as the order's split (tela 44): the
 * percentage the order kept (Etapa 42; 8% for the orders of before).
 */
export function orderCommission(order: Pick<Order, "itemsCents" | "zuptRate">) {
  return zuptPart(order);
}

/**
 * The numbers of a group of orders: only the delivered ones count. The commission is each
 * order's part, summed. The ticket médio is null when nothing was delivered (shows "—").
 */
export function salesTotals(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "entregue");
  const itemsCents = delivered.reduce((sum, order) => sum + order.itemsCents, 0);
  return {
    delivered: delivered.length,
    itemsCents,
    zuptCents: delivered.reduce((sum, order) => sum + orderCommission(order), 0),
    ticketCents: delivered.length > 0 ? Math.round(itemsCents / delivered.length) : null,
  };
}

/** Vendido em itens, day by day, for the last 30 days up to today (oldest first; tela 40). */
export function dailySales(orders: Order[], now: Date) {
  return salesSeries(orders, { from: dayKey(addDays(now, -29)), to: dayKey(now) });
}

/** The stores that sold most this month, in items; only stores with a delivered order. */
export function topStores(orders: Order[], catalog: Catalog, now: Date, count = 5) {
  const month = ordersInPeriod(orders, "este-mes", now);
  return catalog.stores
    .map((store) => ({
      store,
      ...salesTotals(month.filter((order) => order.storeSlug === store.slug)),
    }))
    .filter((one) => one.delivered > 0)
    .sort((a, b) => b.itemsCents - a.itemsCents || a.store.name.localeCompare(b.store.name))
    .slice(0, count);
}

/** "2026-12-19" becomes "19/12/2026": the tables of the Painel da Zupt show the year. */
export function fullDate(day: string) {
  const [year, month, date] = day.split("-");
  return year && month && date ? `${date}/${month}/${year}` : day;
}

/** "19/12/2026 19:04": the day and the time the order was placed (the time when known). */
export function orderDateTime(order: Pick<Order, "day" | "times">) {
  const time = order.times.aguardando;
  return time ? `${fullDate(order.day)} ${time}` : fullDate(order.day);
}

/** Lowercase, with no accents and no extra spaces, so "cantina" finds "Cantina da Nona". */
function plain(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Busca de Lojas (tela 41): by the store's name. */
export function searchStores(stores: Store[], text: string) {
  const wanted = plain(text);
  return wanted ? stores.filter((store) => plain(store.name).includes(wanted)) : stores;
}

/** Busca de Pedidos (tela 43): by the order number, the store's name or the customer's name. */
export function searchOrders(orders: Order[], text: string, catalog: Catalog) {
  const wanted = plain(text);
  if (!wanted) return orders;
  const storeName = new Map(catalog.stores.map((store) => [store.slug, plain(store.name)]));
  return orders.filter(
    (order) =>
      order.number.includes(wanted) ||
      (storeName.get(order.storeSlug) ?? "").includes(wanted) ||
      plain(order.customer?.name ?? "").includes(wanted),
  );
}

// ---- Etapa 19: Financeiro do dono (tela 50, seção 14.8: "Financeiro" and "Planilha") ----

/** The periods of the Financeiro: no "Tudo"; "Escolher datas" takes De and Até. */
export const financePeriods = [
  ...periods.filter((period) => period.id !== "tudo"),
  { id: "datas", name: "Escolher datas" },
] as const;

export type FinancePeriodId = (typeof financePeriods)[number]["id"];

/**
 * Escolher datas: both days are needed and De cannot come after Até (the same day is one
 * day). Days are "2026-12-19", as the date fields give them.
 */
export function checkDates(from: string, to: string) {
  if (!from || !to) return "Escolha as duas datas.";
  if (from > to) return "A data De precisa ser antes da Até.";
  return null;
}

/** The first and last day of a Financeiro period; null while the chosen dates are not right. */
export function financeRange(
  id: FinancePeriodId,
  now: Date,
  dates: { from: string; to: string } = { from: "", to: "" },
) {
  if (id !== "datas") return periodRange(id, now);
  return checkDates(dates.from, dates.to) ? null : { from: dates.from, to: dates.to };
}

/** The orders placed from one full day to another, both included. */
export function ordersBetween(orders: Order[], range: { from: string; to: string }) {
  return orders.filter((order) => order.day >= range.from && order.day <= range.to);
}

/**
 * The numbers of the Financeiro: the sales of the delivered orders, the delivery fees (they
 * go to the stores' couriers) and the refused and cancelled ones, with the items not sold.
 */
export function financeNumbers(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "entregue");
  const lost = orders.filter(
    (order) => order.status === "recusado" || order.status === "cancelado",
  );
  return {
    ...salesTotals(orders),
    deliveryCents: delivered.reduce((sum, order) => sum + order.deliveryCents, 0),
    lost: lost.length,
    lostItemsCents: lost.reduce((sum, order) => sum + order.itemsCents, 0),
  };
}

const dayMs = 24 * 60 * 60 * 1000;
const dateOf = (day: string) => {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
};

/** How many days a range has, both ends included. */
export function daysIn(range: { from: string; to: string }) {
  return Math.round((dateOf(range.to).getTime() - dateOf(range.from).getTime()) / dayMs) + 1;
}

export type ChartPoint = { key: string; label: string; short: string; itemsCents: number };

/**
 * Vendido em itens of the period for the chart: one bar a day; with more than 62 days, one
 * bar a month ("12/2026").
 */
export function salesSeries(orders: Order[], range: { from: string; to: string }): ChartPoint[] {
  const delivered = ordersBetween(orders, range).filter((order) => order.status === "entregue");
  const sum = (pick: (order: Order) => boolean) =>
    delivered.filter(pick).reduce((total, order) => total + order.itemsCents, 0);
  const days = daysIn(range);
  if (days > 62) {
    const points: ChartPoint[] = [];
    for (let month = range.from.slice(0, 7); month <= range.to.slice(0, 7);) {
      const [year = 0, number = 1] = month.split("-").map(Number);
      const label = `${month.slice(5)}/${year}`;
      points.push({
        key: month,
        label,
        short: label,
        itemsCents: sum((o) => o.day.startsWith(month)),
      });
      month = dayKey(new Date(year, number, 1)).slice(0, 7);
    }
    return points;
  }
  return Array.from({ length: days }, (_, index) => {
    const day = dayKey(addDays(dateOf(range.from), index));
    return {
      key: day,
      label: fullDate(day),
      short: fullDate(day).slice(0, 5),
      itemsCents: sum((o) => o.day === day),
    };
  });
}

/** "45,3%": the share of a part in the total, with one decimal. */
export function percentText(part: number, total: number) {
  if (total <= 0) return "0%";
  return `${((part * 100) / total).toFixed(1).replace(".", ",").replace(",0", "")}%`;
}

/**
 * Por loja: the stores that delivered in the period, most sold first, with the commission,
 * the ticket médio and the share of everything sold in items.
 */
export function salesByStore(orders: Order[], catalog: Catalog) {
  const all = salesTotals(orders).itemsCents;
  return catalog.stores
    .map((store) => {
      const totals = salesTotals(orders.filter((order) => order.storeSlug === store.slug));
      return { store, ...totals, share: percentText(totals.itemsCents, all) };
    })
    .filter((one) => one.delivered > 0)
    .sort((a, b) => b.itemsCents - a.itemsCents || a.store.name.localeCompare(b.store.name));
}

/**
 * Por forma de pagamento: what was charged at delivery in each way, from the delivered orders.
 * The whole order is always charged at delivery, also in a split bill (versão 6, seção 16.3).
 */
export function salesByPayment(orders: Order[]) {
  const delivered = orders.filter((order) => order.status === "entregue");
  // Ideia 6: on the maquininha, each kind apart, only the ones with orders; "Cartão" is for the
  // orders from before, without the kind.
  const kindOf = (order: Order): string =>
    order.payment.method === "cartao" && isCardKind(order.payment.card)
      ? order.payment.card
      : order.payment.method;
  const way = (id: string, name: string) => {
    const list = delivered.filter((order) => kindOf(order) === id);
    return { id, name, orders: list.length, cents: list.reduce((s, o) => s + o.totalCents, 0) };
  };
  const cards = [
    ...CARD_KINDS.map((kind) => way(kind, cardKindName[kind])),
    way("cartao", "Cartão"),
  ].filter((one) => one.orders > 0);
  // With no card at all, the "Cartão" line with zero, as before.
  return [
    way("pix", "Pix"),
    ...(cards.length > 0 ? cards : [way("cartao", "Cartão")]),
    way("dinheiro", "Dinheiro"),
  ];
}

// ---- Planilha (seção 14.8): .csv with ";", "1234,56", "19/12/2026" and the right accents ----

/** "1234,56": money in the spreadsheet, with no "R$" and no thousand dots. */
export function csvMoney(cents: number) {
  return (cents / 100).toFixed(2).replace(".", ",");
}

function csvCell(value: string) {
  return /[";\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** The lines of a spreadsheet, the first one with the names of the columns. */
export function toCsv(rows: string[][]) {
  return rows.map((row) => row.map(csvCell).join(";")).join("\r\n") + "\r\n";
}

/** The orders spreadsheet: the columns of the Pedidos table (tela 43). */
export function ordersCsv(orders: Order[], catalog: Catalog) {
  const names = new Map(catalog.stores.map((store) => [store.slug, store.name]));
  return toCsv([
    ["Pedido", "Dia e hora", "Loja", "Cliente", "Pagamento", "Total", "Etapa"],
    ...orders.map((order) => [
      order.number,
      orderDateTime(order),
      names.get(order.storeSlug) ?? "Loja",
      order.customer?.name ?? "Cliente",
      paymentText(order.payment, order.pickup === true),
      csvMoney(order.totalCents),
      statusNameOf(order),
    ]),
  ]);
}

/** "zupz-pedidos-2026-12-19.csv": the name of the file, with the day it was made (Etapa 93). */
export function csvName(
  kind: "pedidos" | "comissoes",
  now: Date,
  city: Pick<City, "name" | "uf"> | null = null,
) {
  // Etapa 113: with a city chosen, its name goes in the file ("zupz-pedidos-londrina-pr-…").
  return city
    ? `zupz-${kind}-${citySlug(city)}-${dayKey(now)}.csv`
    : `zupz-${kind}-${dayKey(now)}.csv`;
}

// ---- Etapa 20: Comissões (tela 51) and Configurações do dono (tela 52), seção 14.8 ----

/** How the owner received a commission. */
export const commissionWays = [
  { id: "pix", name: "Pix" },
  { id: "dinheiro", name: "Dinheiro" },
  { id: "transferencia", name: "Transferência" },
] as const;

export type CommissionWay = (typeof commissionWays)[number]["id"];

/** Marcar como recebida: the way, the day it was received and the due date it had then. */
export type Receipt = { way: CommissionWay; day: string; due: string };

/** What happened to one closing: received by the owner, and the day the store told it paid. */
export type CommissionRecord = { received?: Receipt; informed?: string };

/** By closing ("mercado-sol:2026-11"). The value always comes from the orders. */
export type CommissionRecords = Record<string, CommissionRecord>;

/** Configurações do dono (tela 52). */
export type OwnerSettings = {
  pixKey: string;
  receiver: string;
  dueDay: number;
  /** The kind of the Pix key (pedido do dono, 22/12/2026); older keys have none. */
  pixType?: PixKeyType;
};

export const PIX_KEY_LENGTH = 77;
export const RECEIVER_LENGTH = 60;

/** The due day goes from 1 to 28, so every month has it. */
export const dueDays = Array.from({ length: 28 }, (_, index) => index + 1);

/** Salvar (tela 52): the messages of each field; empty when everything is right. */
export function checkSettings(form: {
  pixKey: string;
  receiver: string;
  dueDay: number;
  pixType?: PixKeyType;
}) {
  const errors: Partial<Record<"pixKey" | "receiver" | "dueDay", string>> = {};
  const pixKey = form.pixKey.trim();
  const receiver = form.receiver.trim();
  if (!pixKey) errors.pixKey = "Escreva a chave Pix.";
  else if (pixKey.length > PIX_KEY_LENGTH) {
    errors.pixKey = `A chave Pix pode ter até ${PIX_KEY_LENGTH} letras.`;
  } else if (form.pixType) {
    const problem = checkPixKey(form.pixType, pixKey);
    if (problem) errors.pixKey = problem;
  }
  if (!receiver) errors.receiver = "Escreva o nome de quem recebe.";
  else if (receiver.length > RECEIVER_LENGTH) {
    errors.receiver = `O nome pode ter até ${RECEIVER_LENGTH} letras.`;
  }
  if (!dueDays.includes(form.dueDay)) errors.dueDay = "Escolha um dia de 1 a 28.";
  return errors;
}

/** The settings as they are kept: no spaces around the texts. */
export function cleanSettings(form: OwnerSettings): OwnerSettings {
  const clean: OwnerSettings = {
    pixKey: form.pixKey.trim(),
    receiver: form.receiver.trim(),
    dueDay: form.dueDay,
  };
  if (form.pixType) clean.pixType = form.pixType;
  return clean;
}

export const closingStatuses = [
  { id: "em-aberto", name: "Em aberto" },
  { id: "a-pagar", name: "A pagar" },
  { id: "vencida", name: "Vencida" },
  { id: "paga", name: "Paga" },
] as const;

export type ClosingStatus = (typeof closingStatuses)[number]["id"];

export const closingStatusName = Object.fromEntries(
  closingStatuses.map((one) => [one.id, one.name]),
) as Record<ClosingStatus, string>;

export type Closing = {
  key: string;
  storeSlug: string;
  storeName: string;
  /** "2026-11" */
  month: string;
  delivered: number;
  itemsCents: number;
  /** The percentage of the delivered orders of the month. */
  commissionCents: number;
  /** Etapa 42: the mensalidade of the month (0 when there is none). */
  monthlyCents: number;
  /** What the store pays: mensalidade + comissão. */
  totalCents: number;
  /** "2026-12-10" */
  due: string;
  status: ClosingStatus;
  received?: Receipt;
  /** The day the store told it paid ("Pagamento informado em [dia]"). */
  informed?: string;
};

/**
 * The closings: one per store and month with at least one delivered order or a mensalidade
 * (Etapa 42), summing each order's commission and the mensalidade. Due on the chosen day of
 * the month after; a paid one keeps the due date it had. Em aberto (this month), A pagar
 * (month over, due date not passed), Vencida, Paga. Newest month first, then by the store's
 * name. A closing with nothing to pay (teste grátis, no mensalidade) is left out.
 */
export function closings(
  orders: Order[],
  catalog: Catalog,
  records: CommissionRecords,
  settings: OwnerSettings,
  now: Date,
  general: GeneralBilling = defaultGeneral,
): Closing[] {
  const today = dayKey(now);
  const thisMonth = today.slice(0, 7);
  const names = new Map(catalog.stores.map((store) => [store.slug, store.name]));
  const groups = new Map<string, { slug: string; month: string; list: Order[] }>();
  const group = (slug: string, month: string) => {
    const key = closingKey(slug, month);
    const found = groups.get(key) ?? { slug, month, list: [] };
    groups.set(key, found);
    return found;
  };
  for (const order of orders) {
    if (order.status === "entregue") group(order.storeSlug, order.day.slice(0, 7)).list.push(order);
  }
  const months = chargeMonths(now);
  for (const store of catalog.stores) {
    for (const month of months) {
      if (monthlyFor(store, general, month, now) > 0) group(store.slug, month);
    }
  }
  const storeOf = new Map(catalog.stores.map((store) => [store.slug, store]));
  return [...groups.entries()]
    .map(([key, { slug, month, list }]): Closing => {
      const store = storeOf.get(slug);
      const monthlyCents = store ? monthlyFor(store, general, month, now) : 0;
      const record = month < thisMonth ? records[key] : undefined;
      const totals = salesTotals(list);
      const due = record?.received?.due ?? dayOfNextMonth(month, settings.dueDay);
      const status: ClosingStatus = record?.received
        ? "paga"
        : month >= thisMonth
          ? "em-aberto"
          : today <= due
            ? "a-pagar"
            : "vencida";
      return {
        key,
        storeSlug: slug,
        storeName: names.get(slug) ?? "Loja",
        month,
        delivered: totals.delivered,
        itemsCents: totals.itemsCents,
        commissionCents: totals.zuptCents,
        monthlyCents,
        totalCents: totals.zuptCents + monthlyCents,
        due,
        status,
        ...(record?.received ? { received: record.received } : {}),
        ...(record?.informed ? { informed: record.informed } : {}),
      };
    })
    .filter((closing) => closing.totalCents > 0 || closing.received)
    .sort((a, b) => b.month.localeCompare(a.month) || a.storeName.localeCompare(b.storeName));
}

/** Marcar como recebida: only A pagar or Vencida; the day is today. Null when it cannot. */
export function receiveClosing(
  records: CommissionRecords,
  closing: Closing,
  way: CommissionWay,
  now: Date,
): CommissionRecords | null {
  if (closing.status !== "a-pagar" && closing.status !== "vencida") return null;
  return {
    ...records,
    [closing.key]: {
      ...records[closing.key],
      received: { way, day: dayKey(now), due: closing.due },
    },
  };
}

/** Desfazer recebimento: only Paga; it goes back to A pagar or Vencida. Null when it cannot. */
export function undoReceipt(
  records: CommissionRecords,
  closing: Closing,
): CommissionRecords | null {
  const record = records[closing.key];
  if (closing.status !== "paga" || !record?.received) return null;
  const { received: _received, ...rest } = record;
  const next = { ...records };
  if (rest.informed) next[closing.key] = rest;
  else delete next[closing.key];
  return next;
}

/** Pagamentos informados: told by the store and not received yet (the dot of Comissões). */
export function informedClosings(list: Closing[]) {
  return list.filter((closing) => closing.informed && closing.status !== "paga");
}

/** The filters of Comissões, with the situations they show. */
export const closingFilters = [
  { id: "todas", name: "Todas" },
  { id: "em-aberto", name: "Em aberto" },
  { id: "a-pagar", name: "A pagar" },
  { id: "vencidas", name: "Vencidas" },
  { id: "pagas", name: "Pagas" },
] as const;

export type ClosingFilterId = (typeof closingFilters)[number]["id"];

const filterStatus: Record<Exclude<ClosingFilterId, "todas">, ClosingStatus> = {
  "em-aberto": "em-aberto",
  "a-pagar": "a-pagar",
  vencidas: "vencida",
  pagas: "paga",
};

export function filterClosings(list: Closing[], filter: ClosingFilterId) {
  return filter === "todas"
    ? list
    : list.filter((closing) => closing.status === filterStatus[filter]);
}

/** The filter that shows a situation ("vencida" is in Vencidas). */
export function filterOf(status: ClosingStatus): ClosingFilterId {
  const found = closingFilters.find((one) => one.id !== "todas" && filterStatus[one.id] === status);
  return found?.id ?? "todas";
}

/**
 * Números de Comissões: A receber (A pagar and Vencidas), Vencido, Recebido neste mês (by the
 * day it was received) and Em aberto (this month, still adding up).
 */
export function closingNumbers(list: Closing[], now: Date) {
  const thisMonth = dayKey(now).slice(0, 7);
  const sum = (pick: (closing: Closing) => boolean) =>
    list.filter(pick).reduce((total, closing) => total + closing.totalCents, 0);
  return {
    toReceiveCents: sum((c) => c.status === "a-pagar" || c.status === "vencida"),
    overdueCents: sum((c) => c.status === "vencida"),
    receivedCents: sum((c) => c.received?.day.startsWith(thisMonth) ?? false),
    openCents: sum((c) => c.status === "em-aberto"),
  };
}

/** "Vencida · Pagamento informado em 01/12/2026": the situation with the store's warning. */
export function closingStatusText(closing: Closing) {
  const name = closingStatusName[closing.status];
  return closing.informed && closing.status !== "paga"
    ? `${name} · Pagamento informado em ${fullDate(closing.informed)}`
    : name;
}

/** "Novembro de 2026": the month, as the tables show it. */
export function closingMonth(month: string) {
  const label = monthLabel(month);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * What a closing charges, as its titles say it (Etapa 42): "Comissão", "Mensalidade" or
 * "Mensalidade e comissão".
 */
export function closingKind(closing: Pick<Closing, "commissionCents" | "monthlyCents">) {
  if (closing.monthlyCents > 0 && closing.commissionCents > 0) return "Mensalidade e comissão";
  return closing.monthlyCents > 0 ? "Mensalidade" : "Comissão";
}

/** "Comissão de novembro de 2026", "Mensalidade de …" or "Mensalidade e comissão de …". */
export function closingTitle(closing: Pick<Closing, "commissionCents" | "monthlyCents" | "month">) {
  return `${closingKind(closing)} de ${monthLabel(closing.month)}`;
}

/**
 * The automatic entries of Lançamentos (Etapa 21): each received closing is an entry on the
 * day it was received, "Comissão de [mês] — [loja]" (or Mensalidade, Etapa 42), category
 * Comissões, with the whole value. Desfazer recebimento takes the entry out with the receipt.
 */
export function commissionEntries(list: Closing[]) {
  return list
    .filter((closing) => closing.received)
    .map((closing) => ({
      id: `comissao:${closing.key}`,
      day: closing.received!.day,
      description: `${closingTitle(closing)} — ${closing.storeName}`,
      category: "Comissões",
      kind: "entrada" as const,
      cents: closing.totalCents,
    }));
}

/** The commissions spreadsheet: the columns of the Comissões table. */
export function closingsCsv(list: Closing[]) {
  return toCsv([
    [
      "Mês",
      "Loja",
      "Pedidos entregues",
      "Vendido em itens",
      "Comissão",
      "Mensalidade",
      "Total",
      "Vencimento",
      "Situação",
    ],
    ...list.map((closing) => [
      closingMonth(closing.month),
      closing.storeName,
      String(closing.delivered),
      csvMoney(closing.itemsCents),
      csvMoney(closing.commissionCents),
      csvMoney(closing.monthlyCents),
      csvMoney(closing.totalCents),
      fullDate(closing.due),
      closingStatusText(closing),
    ]),
  ]);
}

// ---- Etapa 21: Lançamentos (tela 53), seção 14.8 ----

export const DESCRIPTION_LENGTH = 60;
/** R$ 100.000,00, the largest value of an entry. */
export const MAX_ENTRY_CENTS = 10_000_000;

export type EntryKind = "entrada" | "saida";

/** The categories of each kind. Comissões is only for the automatic entries. */
export const entryCategories = {
  saida: ["Marketing", "Pessoal", "Tecnologia", "Impostos", "Aluguel", "Outras despesas"],
  entrada: ["Outras receitas"],
} as const satisfies Record<EntryKind, readonly string[]>;

export const COMMISSION_CATEGORY = "Comissões";

/** An entry made by hand (Nova entrada / Nova saída); "day" is "2026-12-19". */
export type ManualEntry = {
  id: string;
  kind: EntryKind;
  description: string;
  cents: number;
  day: string;
  category: string;
};

/** A line of Lançamentos: the ones made by hand and the received commissions (automatic). */
export type LedgerEntry = ManualEntry & { auto: boolean };

/** What the Nova entrada / Nova saída window holds; "digits" is "2890" for R$ 28,90. */
export type EntryForm = {
  kind: EntryKind;
  description: string;
  digits: string;
  day: string;
  category: string;
};

/** Salvar: the messages of each field; empty when everything is right. */
export function checkEntry(form: EntryForm, now: Date) {
  const errors: Partial<Record<"description" | "value" | "day" | "category", string>> = {};
  const description = form.description.trim();
  const cents = Number.parseInt(form.digits || "0", 10);
  if (!description) errors.description = "Escreva a descrição.";
  else if (description.length > DESCRIPTION_LENGTH) {
    errors.description = `A descrição pode ter até ${DESCRIPTION_LENGTH} letras.`;
  }
  if (!(cents > 0)) errors.value = "Digite um valor maior que zero.";
  else if (cents > MAX_ENTRY_CENTS) errors.value = "O valor pode ser de até R$ 100.000,00.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(form.day) || form.day > dayKey(now)) {
    errors.day = "Escolha um dia até hoje.";
  }
  if (!(entryCategories[form.kind] as readonly string[]).includes(form.category)) {
    errors.category = "Escolha uma categoria.";
  }
  return errors;
}

/** The entry as it is kept, or null when a field is wrong. */
export function newEntry(form: EntryForm, id: string, now: Date): ManualEntry | null {
  if (Object.keys(checkEntry(form, now)).length > 0) return null;
  return {
    id,
    kind: form.kind,
    description: form.description.trim(),
    cents: Number.parseInt(form.digits, 10),
    day: form.day,
    category: form.category,
  };
}

/** Every entry: the ones made by hand and each received commission, newest day first. */
export function ledgerEntries(manual: ManualEntry[], list: Closing[]): LedgerEntry[] {
  const auto = commissionEntries(list).map((entry): LedgerEntry => ({
    ...entry,
    category: COMMISSION_CATEGORY,
    auto: true,
  }));
  return [...manual.map((entry) => ({ ...entry, auto: false })), ...auto].sort(
    (a, b) => b.day.localeCompare(a.day) || a.description.localeCompare(b.description),
  );
}

/** The entries of one month ("2026-12"). */
export function entriesOfMonth(entries: LedgerEntry[], month: string) {
  return entries.filter((entry) => entry.day.startsWith(month));
}

/** Entradas, Saídas and Saldo (entradas − saídas) of a list. */
export function ledgerNumbers(entries: LedgerEntry[]) {
  const sum = (kind: EntryKind) =>
    entries.filter((entry) => entry.kind === kind).reduce((total, entry) => total + entry.cents, 0);
  const inCents = sum("entrada");
  const outCents = sum("saida");
  return { inCents, outCents, balanceCents: inCents - outCents };
}

export const ledgerFilters = [
  { id: "todos", name: "Todos" },
  { id: "entradas", name: "Entradas" },
  { id: "saidas", name: "Saídas" },
] as const;

export type LedgerFilterId = (typeof ledgerFilters)[number]["id"];

export function filterEntries(entries: LedgerEntry[], filter: LedgerFilterId) {
  if (filter === "todos") return entries;
  const kind: EntryKind = filter === "entradas" ? "entrada" : "saida";
  return entries.filter((entry) => entry.kind === kind);
}

/** "2026-12" plus or minus some months ("2026-12" and 1 give "2027-01"). */
export function addMonths(month: string, count: number) {
  const [year = 0, number = 1] = month.split("-").map(Number);
  return dayKey(new Date(year, number - 1 + count, 1)).slice(0, 7);
}

const shortMonths = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export type LedgerPoint = {
  key: string;
  label: string;
  short: string;
  inCents: number;
  outCents: number;
};

/** Entradas e saídas of the 6 months up to the chosen one, oldest first (tela 53). */
export function ledgerSeries(entries: LedgerEntry[], month: string): LedgerPoint[] {
  return Array.from({ length: 6 }, (_, index) => {
    const key = addMonths(month, index - 5);
    const numbers = ledgerNumbers(entriesOfMonth(entries, key));
    return {
      key,
      label: closingMonth(key),
      short: shortMonths[Number(key.slice(5)) - 1] ?? key,
      inCents: numbers.inCents,
      outCents: numbers.outCents,
    };
  });
}

export const entryKindName: Record<EntryKind, string> = { entrada: "Entrada", saida: "Saída" };

/** The Lançamentos spreadsheet: the columns of the table; a saída is a negative value. */
export function entriesCsv(entries: LedgerEntry[]) {
  return toCsv([
    ["Dia", "Descrição", "Categoria", "Tipo", "Valor"],
    ...entries.map((entry) => [
      fullDate(entry.day),
      entry.description,
      entry.category,
      entryKindName[entry.kind],
      `${entry.kind === "saida" ? "-" : ""}${csvMoney(entry.cents)}`,
    ]),
  ]);
}

/** "zupz-lancamentos-2026-12.csv": the name of the file, with the month it shows (Etapa 93). */
export function entriesCsvName(month: string) {
  return `zupz-lancamentos-${month}.csv`;
}

/** "−R$ 489,90": money that can be below zero (the Saldo); a saída shows with "−" too. */
export function signedBRL(cents: number) {
  return cents < 0 ? `−${formatBRL(-cents)}` : formatBRL(cents);
}

// ---- Etapa 23: Financeiro da loja (tela 32, seção 14.8: "Financeiro" and "Comissões") ----

/** The periods of the Financeiro da loja: Hoje, 7 dias, 30 dias, Este mês and Mês passado. */
export const storePeriods = periods.filter((period) => period.id !== "tudo");

export type StorePeriodId = Exclude<PeriodId, "tudo">;

/**
 * The numbers of one store in a period: Vendido em itens, Comissão da Zupt, Fica com a
 * loja (items − commission), Taxas de entrega (they go to the courier), Pedidos entregues
 * and Ticket médio (null when nothing was delivered).
 */
export function storeNumbers(orders: Order[]) {
  const totals = salesTotals(orders);
  return {
    ...totals,
    storeCents: totals.itemsCents - totals.zuptCents,
    deliveryCents: orders
      .filter((order) => order.status === "entregue")
      .reduce((sum, order) => sum + order.deliveryCents, 0),
  };
}

/**
 * Por entregador: deliveries and what each courier earned, most deliveries first. From Etapa
 * 29 the value is the courier's (the fee, or the store's value per delivery), given by
 * `valueOf`; without it, the delivery fee.
 */
export function salesByCourier(
  orders: Order[],
  valueOf: (order: Order) => number = (order) => order.deliveryCents,
) {
  const byName = new Map<string, { name: string; deliveries: number; feesCents: number }>();
  for (const order of orders) {
    if (order.status !== "entregue" || !order.courier) continue;
    const one = byName.get(order.courier.name) ?? {
      name: order.courier.name,
      deliveries: 0,
      feesCents: 0,
    };
    one.deliveries += 1;
    one.feesCents += valueOf(order);
    byName.set(order.courier.name, one);
  }
  return [...byName.values()].sort(
    (a, b) => b.deliveries - a.deliveries || a.name.localeCompare(b.name),
  );
}

/** Pagar com Pix and Avisar que paguei show only in A pagar or Vencida. */
export function canPayClosing(closing: Pick<Closing, "status">) {
  return closing.status === "a-pagar" || closing.status === "vencida";
}

/** Avisar que paguei: once, only in A pagar or Vencida; the day is today. Null when it cannot. */
export function informClosing(
  records: CommissionRecords,
  closing: Closing,
  now: Date,
): CommissionRecords | null {
  if (!canPayClosing(closing) || closing.informed) return null;
  return { ...records, [closing.key]: { ...records[closing.key], informed: dayKey(now) } };
}

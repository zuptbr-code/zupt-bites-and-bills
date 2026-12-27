/**
 * Etapa 42 (seção 16.16): how the Zupt charges the stores.
 *
 * Everything about the charge lives here; the screens only show and save. Three things:
 * - Porcentagem por venda: a part of the items of each delivered order. Each order keeps the
 *   percentage of the moment it was made (`Order.zuptRate`), so a change never touches the
 *   orders already made.
 * - Mensalidade: a fixed value per month. A change counts from the next month, so the rule
 *   keeps its history (`RuleChange`, by month).
 * - Teste grátis: 0 to 3 months from the day the Zupt approves the store; nothing is charged
 *   while it lasts. Since the correção do teste grátis (27/12/2026), the owner can take it out on
 *   any day: it ends the day before, and the orders made in it stay free.
 *
 * The regra geral (Configurações do dono) is what a store follows until the owner gives it a
 * regra própria (tela 67, Cobrança da loja).
 */
import { addDays, dayKey, monthLabel } from "./dates";
import type { Store } from "./sample-data";

/** A charge rule. The values are kept even when switched off, so switching back keeps them. */
export type BillingRule = {
  percentOn: boolean;
  /** Hundredths of a percent: 800 is 8%, 850 is 8,5%. */
  percentRate: number;
  monthlyOn: boolean;
  monthlyCents: number;
};

/** From this month on ("2027-01"), the mensalidade follows `rule`. */
export type RuleChange<R> = { from: string; rule: R };

export const TRIAL_CHOICES = [0, 1, 2, 3] as const;
export type TrialMonths = (typeof TRIAL_CHOICES)[number];

/** The regra geral, in Configurações do dono. */
export type GeneralBilling = {
  /** Oldest first; the first one starts at the beginning ("0000-00"). */
  changes: RuleChange<BillingRule>[];
  /** The teste grátis a store gets when it is approved. */
  trialMonths: TrialMonths;
};

/** One store's charge. A store without it follows the regra geral, with no teste grátis. */
export type StoreBilling = {
  /** The day the Zupt first approved the store; the teste grátis counts from it. */
  approvedDay?: string;
  /** Unset until the store is approved: it then gets the regra geral's teste grátis. */
  trialMonths?: TrialMonths;
  /**
   * Correção do teste grátis (27/12/2026): the day the owner took the teste grátis out ("Nenhum"
   * after the day of the approval). The teste ended the day before; `trialMonths` stays, so the
   * months already charged stay as they were.
   */
  trialStopped?: string;
  /** Oldest first; `null` is "Usar a regra geral". Empty: always the regra geral. */
  changes: RuleChange<BillingRule | null>[];
  /** The days the store was approved: from approval or reactivation to suspension. */
  active: { from: string; to?: string }[];
};

/** Before Etapa 42 the Zupt kept 8% of the items of every order: the orders without a rate. */
export const OLD_RATE = 800;

export const MAX_RATE = 5000;

export const START = "0000-00";

/** The regra geral the app starts with: the 8% of before, no mensalidade, no teste grátis. */
export const defaultRule: BillingRule = {
  percentOn: true,
  percentRate: OLD_RATE,
  monthlyOn: false,
  monthlyCents: 0,
};

export const defaultGeneral: GeneralBilling = {
  changes: [{ from: START, rule: defaultRule }],
  trialMonths: 0,
};

let current: GeneralBilling = defaultGeneral;

/** Called by the AppProvider whenever the regra geral changes (like the catalog). */
export function setCurrentGeneral(general: GeneralBilling) {
  current = general;
}

export function currentGeneral() {
  return current;
}

// ---- months and days ----

/** "2026-12" plus some months. */
export function nextMonths(month: string, count: number) {
  const [year = 0, number = 1] = month.split("-").map(Number);
  return dayKey(new Date(year, number - 1 + count, 1)).slice(0, 7);
}

/** The day `months` months after `day`, minus one: the last day of a teste grátis. */
export function trialEnd(day: string, months: number) {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  // A day that the month does not have (31 of February) becomes its last day.
  const last = new Date(year, month - 1 + months + 1, 0).getDate();
  return dayKey(addDays(new Date(year, month - 1 + months, Math.min(date, last)), -1));
}

// ---- the rule in force ----

function ruleIn<R>(changes: RuleChange<R>[], month: string): R | undefined {
  let found: R | undefined;
  for (const change of changes) if (change.from <= month) found = change.rule;
  return found;
}

function latest<R>(changes: RuleChange<R>[]): R | undefined {
  return changes.at(-1)?.rule;
}

/** The regra geral as it is now (the percentage of new orders). */
export function generalRule(general: GeneralBilling) {
  return latest(general.changes) ?? defaultRule;
}

/** Whether the store follows the regra geral now. */
export function usesGeneral(store: Pick<Store, "billing">) {
  return (latest(store.billing?.changes ?? []) ?? null) === null;
}

/** The store's rule as it is now: the percentage of new orders and what the screens show. */
export function currentRule(store: Pick<Store, "billing">, general: GeneralBilling) {
  return latest(store.billing?.changes ?? []) ?? generalRule(general);
}

/** The rule the mensalidade of a month follows. */
export function ruleOfMonth(
  store: Pick<Store, "billing">,
  general: GeneralBilling,
  month: string,
): BillingRule {
  return (
    ruleIn(store.billing?.changes ?? [], month) ?? ruleIn(general.changes, month) ?? defaultRule
  );
}

/**
 * A new rule: what is already decided up to this month stays, and the new one counts from the
 * next month (the mensalidade). The percentage counts at once, for the new orders.
 */
export function withChange<R>(changes: RuleChange<R>[], rule: R, now: Date): RuleChange<R>[] {
  const from = nextMonths(dayKey(now).slice(0, 7), 1);
  return [...changes.filter((change) => change.from < from), { from, rule }];
}

// ---- teste grátis ----

/**
 * The last day of the store's teste grátis; null when it has none (or is not approved yet).
 * Taken out on a day (`trialStopped`), it ended the day before, if that comes first.
 */
export function trialUntil(store: Pick<Store, "billing">) {
  const billing = store.billing;
  if (!billing?.approvedDay || !billing.trialMonths) return null;
  const end = trialEnd(billing.approvedDay, billing.trialMonths);
  if (!billing.trialStopped) return end;
  const before = dayKey(addDays(new Date(`${billing.trialStopped}T12:00`), -1));
  return before < end ? before : end;
}

/**
 * Correção do teste grátis: whether choosing "Nenhum" today takes a running teste grátis out
 * (after the day of the approval; on that day "Nenhum" is no teste at all, as before).
 */
export function trialStopsToday(store: Pick<Store, "billing">, now: Date) {
  const today = dayKey(now);
  const billing = store.billing;
  return (
    !!billing?.approvedDay &&
    billing.approvedDay !== today &&
    !billing.trialStopped &&
    inTrial(store, today)
  );
}

/** "Teste grátis tirado em 27/12/2026", once the owner took it out. */
export function trialStoppedText(store: Pick<Store, "billing">) {
  const day = store.billing?.trialStopped;
  if (!day) return null;
  const [year, month, date] = day.split("-");
  return `Teste grátis tirado em ${date}/${month}/${year}`;
}

/** The teste grátis the screens show for the store: "Nenhum" (0) once it was taken out. */
export function trialShown(store: Pick<Store, "billing">): TrialMonths {
  return store.billing?.trialStopped ? 0 : (store.billing?.trialMonths ?? 0);
}

export function inTrial(store: Pick<Store, "billing">, day: string) {
  const until = trialUntil(store);
  return until !== null && day <= until;
}

/** A store the Zupt has not approved yet: its teste grátis starts when it is approved. */
export function waitingApproval(store: Pick<Store, "billing" | "status">) {
  return (
    !store.billing?.approvedDay &&
    (store.status === "aguardando" || store.status === "nao-aprovada")
  );
}

/**
 * The teste grátis the owner can still choose for a store: any, before the approval; after
 * it, only one that has not ended before today, so what was charged stays charged. "Nenhum":
 * on the day of the approval, or (correção do teste grátis, 27/12/2026) while the teste lasts,
 * to take it out from today. A store approved before Etapa 42 has no teste grátis.
 */
export function trialChoices(store: Pick<Store, "billing" | "status">, now: Date): TrialMonths[] {
  if (waitingApproval(store)) return [...TRIAL_CHOICES];
  const approved = store.billing?.approvedDay;
  const current = trialShown(store);
  if (!approved) return [current];
  const today = dayKey(now);
  return TRIAL_CHOICES.filter(
    (months) =>
      months === current ||
      (months === 0
        ? approved === today || inTrial(store, today)
        : trialEnd(approved, months) >= today),
  );
}

// ---- porcentagem ----

/** The percentage (hundredths) of an order the store gets now: 0 during the teste grátis. */
export function rateFor(store: Pick<Store, "billing">, general: GeneralBilling, now: Date) {
  if (inTrial(store, dayKey(now))) return 0;
  const rule = currentRule(store, general);
  return rule.percentOn ? rule.percentRate : 0;
}

/** The Zupt's part of an order: its items times the percentage it kept. */
export function orderCommission(order: { itemsCents: number; zuptRate?: number }) {
  return Math.round((order.itemsCents * (order.zuptRate ?? OLD_RATE)) / 10000);
}

/** "8%", "8,5%" or "12,25%". */
export function rateText(rate: number) {
  return `${(rate / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}%`;
}

/** "8,5" typed by the owner becomes 850; null when it is not a number with up to 2 decimals. */
export function rateFromText(text: string) {
  const clean = text.trim().replace("%", "").trim().replace(",", ".");
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/** What the field shows for a rate: 850 is "8,5". */
export function rateField(rate: number) {
  return (rate / 100).toLocaleString("pt-BR", { maximumFractionDigits: 2, useGrouping: false });
}

// ---- mensalidade ----

/** The first month the mensalidade can be charged: the first whole month after the teste. */
export function firstChargeMonth(store: Pick<Store, "billing">) {
  const approved = store.billing?.approvedDay;
  if (!approved) return START;
  // Correção do teste grátis: a teste taken out ends the day before.
  const end = trialUntil(store) ?? trialEnd(approved, 0);
  const first = dayKey(addDays(new Date(`${end}T12:00`), 1));
  const month = first.slice(0, 7);
  return first.endsWith("-01") ? month : nextMonths(month, 1);
}

/**
 * Whether the store was approved at least one day of the month. A store without a record was
 * approved before Etapa 42: the whole time, when it is approved now.
 */
export function activeIn(store: Pick<Store, "billing" | "status">, month: string) {
  const active = store.billing?.active;
  if (!active) return store.status === "aprovada";
  const first = `${month}-01`;
  const last = `${month}-31`;
  return active.some((one) => one.from <= last && (one.to === undefined || one.to >= first));
}

/** The mensalidade of one month: 0 when there is none to pay. */
export function monthlyFor(
  store: Pick<Store, "billing" | "status">,
  general: GeneralBilling,
  month: string,
  now: Date,
) {
  if (month > dayKey(now).slice(0, 7)) return 0;
  if (month < firstChargeMonth(store) || !activeIn(store, month)) return 0;
  const rule = ruleOfMonth(store, general, month);
  return rule.monthlyOn ? rule.monthlyCents : 0;
}

/** The months, oldest first, from which the mensalidade may have been charged (up to 10 years). */
export function chargeMonths(now: Date) {
  const thisMonth = dayKey(now).slice(0, 7);
  return Array.from({ length: 120 }, (_, index) => nextMonths(thisMonth, index - 119));
}

// ---- the store's situation (Etapa 12 moves) ----

/**
 * What a move of the store's situation does to its charge: the first approval keeps the day
 * and the teste grátis; approval and reactivation start a period; suspension ends it.
 */
export function billingOnMove(
  store: Store,
  to: Store["status"],
  now: Date,
  general: GeneralBilling,
): StoreBilling | undefined {
  const today = dayKey(now);
  const before: StoreBilling = store.billing ?? {
    changes: [],
    // A store approved before Etapa 42 counts as approved since always.
    active: store.status === "aprovada" ? [{ from: `${START}-01` }] : [],
  };
  if (to === "aprovada") {
    // Only the first approval starts the teste grátis; a reactivation does not.
    const first = store.status === "aguardando" && !before.approvedDay;
    return {
      ...before,
      ...(first
        ? { approvedDay: today, trialMonths: before.trialMonths ?? general.trialMonths }
        : {}),
      active: [...before.active, { from: today }],
    };
  }
  if (to === "suspensa") {
    return {
      ...before,
      active: before.active.map((one) => (one.to === undefined ? { ...one, to: today } : one)),
    };
  }
  return store.billing;
}

// ---- forms ----

export type RuleForm = {
  percentOn: boolean;
  /** As typed: "8,5". */
  percent: string;
  monthlyOn: boolean;
  /** Digits of the money field. */
  monthly: string;
};

export function ruleFormOf(rule: BillingRule): RuleForm {
  return {
    percentOn: rule.percentOn,
    percent: rateField(rule.percentRate),
    monthlyOn: rule.monthlyOn,
    monthly: rule.monthlyCents > 0 ? String(rule.monthlyCents) : "",
  };
}

/** The messages of the rule's fields; empty when it can be saved. */
export function checkRuleForm(form: RuleForm) {
  const errors: Partial<Record<"percent" | "monthly", string>> = {};
  const rate = rateFromText(form.percent);
  if (form.percentOn) {
    if (!form.percent.trim()) errors.percent = "Digite a porcentagem.";
    else if (rate === null || rate <= 0 || rate > MAX_RATE) {
      errors.percent = `Digite uma porcentagem de 0,01% a ${rateText(MAX_RATE)}.`;
    }
  }
  if (form.monthlyOn && Number.parseInt(form.monthly || "0", 10) <= 0) {
    errors.monthly = "Digite o valor da mensalidade.";
  }
  return errors;
}

/** The rule of a form that passed the check (a switched-off value that is wrong keeps the old). */
export function ruleOf(form: RuleForm, before: BillingRule): BillingRule {
  const rate = rateFromText(form.percent);
  const cents = Number.parseInt(form.monthly || "0", 10);
  return {
    percentOn: form.percentOn,
    percentRate: rate !== null && rate > 0 && rate <= MAX_RATE ? rate : before.percentRate,
    monthlyOn: form.monthlyOn,
    monthlyCents: cents > 0 ? cents : before.monthlyCents,
  };
}

function sameRule(a: BillingRule | null | undefined, b: BillingRule | null | undefined) {
  if (!a || !b) return !a && !b;
  return (
    a.percentOn === b.percentOn &&
    a.percentRate === b.percentRate &&
    a.monthlyOn === b.monthlyOn &&
    a.monthlyCents === b.monthlyCents
  );
}

/** Salvar na regra geral (Configurações do dono); null when a field is wrong. */
export function saveGeneral(
  general: GeneralBilling,
  form: RuleForm,
  trialMonths: TrialMonths,
  now: Date,
): GeneralBilling | null {
  if (Object.keys(checkRuleForm(form)).length > 0) return null;
  const rule = ruleOf(form, generalRule(general));
  return {
    changes: sameRule(rule, generalRule(general))
      ? general.changes
      : withChange(general.changes, rule, now),
    trialMonths,
  };
}

/** Tela 67: "Usar a regra geral" (own = false) or a regra própria, and the teste grátis. */
export type StoreBillingForm = { own: boolean; rule: RuleForm; trialMonths: TrialMonths };

export function storeBillingFormOf(store: Store, general: GeneralBilling): StoreBillingForm {
  return {
    own: !usesGeneral(store),
    rule: ruleFormOf(currentRule(store, general)),
    trialMonths: store.billing?.trialStopped
      ? 0
      : (store.billing?.trialMonths ?? (waitingApproval(store) ? general.trialMonths : 0)),
  };
}

/**
 * Correção do teste grátis (27/12/2026): the teste grátis saved for a choice. "Nenhum" after the
 * day of the approval, while the teste lasts, takes it out from today (the months stay, so what
 * was charged stays charged); a teste already taken out stays out. Any other choice is the
 * months, as before (and a teste taken out comes back).
 */
function trialOf(
  before: StoreBilling,
  months: TrialMonths,
  today: string,
): Pick<StoreBilling, "trialMonths" | "trialStopped"> {
  const had = before.trialMonths ?? 0;
  if (months === 0 && before.trialStopped) {
    return { trialMonths: had, trialStopped: before.trialStopped };
  }
  if (months === 0 && had > 0 && before.approvedDay && before.approvedDay !== today) {
    return { trialMonths: had, trialStopped: today };
  }
  return { trialMonths: months };
}

/** Salvar a cobrança da loja; null when a field is wrong or the teste grátis cannot be chosen. */
export function saveStoreBilling(
  store: Store,
  general: GeneralBilling,
  form: StoreBillingForm,
  now: Date,
): StoreBilling | null {
  if (form.own && Object.keys(checkRuleForm(form.rule)).length > 0) return null;
  if (!trialChoices(store, now).includes(form.trialMonths)) return null;
  const before: StoreBilling = store.billing ?? {
    changes: [],
    active: store.status === "aprovada" ? [{ from: `${START}-01` }] : [],
  };
  const rule = form.own ? ruleOf(form.rule, currentRule(store, general)) : null;
  const was = latest(before.changes) ?? null;
  const { trialMonths: _months, trialStopped: _stopped, ...rest } = before;
  return {
    ...rest,
    ...trialOf(before, form.trialMonths, dayKey(now)),
    changes: sameRule(rule, was) ? before.changes : withChange(before.changes, rule, now),
  };
}

// ---- texts ----

/** "8% por venda + R$ 99,00 por mês", "Só mensalidade: R$ 99,00 por mês" or "Sem cobrança". */
export function ruleText(rule: BillingRule, money: (cents: number) => string) {
  const parts = [
    ...(rule.percentOn ? [`${rateText(rule.percentRate)} por venda`] : []),
    ...(rule.monthlyOn ? [`${money(rule.monthlyCents)} por mês`] : []),
  ];
  return parts.length > 0 ? parts.join(" + ") : "Sem cobrança";
}

/** "Teste grátis até 20/03/2027", while it lasts or before it starts. */
export function trialText(
  store: Pick<Store, "billing" | "status">,
  general: GeneralBilling,
  now: Date,
) {
  const until = trialUntil(store);
  if (until && until >= dayKey(now)) {
    const [year, month, day] = until.split("-");
    return `Teste grátis até ${day}/${month}/${year}`;
  }
  // Before the approval, the store gets its own choice or the one of the regra geral.
  const months = store.billing?.trialMonths ?? general.trialMonths;
  if (waitingApproval(store) && months) {
    return `Teste grátis de ${months === 1 ? "1 mês" : `${months} meses`}, a partir da aprovação`;
  }
  return null;
}

/**
 * Correção do teste grátis: "janeiro de 2027", the first mensalidade of a teste taken out today
 * (the first whole month after it; on the 1st, that month).
 */
export function stopChargeMonthText(now: Date) {
  const today = dayKey(now);
  const month = today.slice(0, 7);
  return monthLabel(today.endsWith("-01") ? month : nextMonths(month, 1));
}

/** "janeiro de 2027": the month a new mensalidade starts. */
export function changeMonthText(now: Date) {
  return monthLabel(nextMonths(dayKey(now).slice(0, 7), 1));
}

// ---- reading what was saved (the damaged parts are left out) ----

const isMonth = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}$/.test(value);
const isDay = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isTrial = (value: unknown): value is TrialMonths =>
  TRIAL_CHOICES.includes(value as TrialMonths);
const isCents = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0;

function readRule(value: unknown): BillingRule | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as Partial<Record<keyof BillingRule, unknown>>;
  if (
    typeof raw.percentOn !== "boolean" ||
    !isCents(raw.percentRate) ||
    raw.percentRate > MAX_RATE ||
    typeof raw.monthlyOn !== "boolean" ||
    !isCents(raw.monthlyCents)
  ) {
    return null;
  }
  return {
    percentOn: raw.percentOn,
    percentRate: raw.percentRate,
    monthlyOn: raw.monthlyOn,
    monthlyCents: raw.monthlyCents,
  };
}

function readChanges<R>(value: unknown, read: (rule: unknown) => R | undefined) {
  if (!Array.isArray(value)) return [];
  const changes: RuleChange<R>[] = [];
  for (const one of value) {
    if (typeof one !== "object" || one === null) continue;
    const raw = one as { from?: unknown; rule?: unknown };
    const rule = read(raw.rule);
    if (!isMonth(raw.from) || rule === undefined) continue;
    if (changes.length > 0 && raw.from <= changes.at(-1)!.from) continue;
    changes.push({ from: raw.from, rule });
  }
  return changes;
}

/** The saved regra geral; null when there is none (the app then starts with the default). */
export function readGeneral(value: unknown): GeneralBilling | null {
  if (typeof value !== "object" || value === null) return null;
  const raw = value as { changes?: unknown; trialMonths?: unknown };
  const changes = readChanges(raw.changes, (rule) => readRule(rule) ?? undefined);
  if (changes[0]?.from !== START) return null;
  return { changes, trialMonths: isTrial(raw.trialMonths) ? raw.trialMonths : 0 };
}

/** A store's saved charge; undefined when there is none or it is damaged. */
export function readStoreBilling(value: unknown): StoreBilling | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const raw = value as Partial<Record<keyof StoreBilling, unknown>>;
  const active = Array.isArray(raw.active)
    ? raw.active.filter(
        (one): one is { from: string; to?: string } =>
          typeof one === "object" &&
          one !== null &&
          isDay((one as { from?: unknown }).from) &&
          ((one as { to?: unknown }).to === undefined || isDay((one as { to?: unknown }).to)),
      )
    : [];
  return {
    ...(isDay(raw.approvedDay) ? { approvedDay: raw.approvedDay } : {}),
    ...(isTrial(raw.trialMonths) ? { trialMonths: raw.trialMonths } : {}),
    ...(isDay(raw.trialStopped) ? { trialStopped: raw.trialStopped } : {}),
    changes: readChanges(raw.changes, (rule) =>
      rule === null ? null : (readRule(rule) ?? undefined),
    ),
    active: active.map((one) => (one.to ? { from: one.from, to: one.to } : { from: one.from })),
  };
}

// Avaliações (fonte da verdade, seção 15.8, Etapa 30). Pure functions: who can rate, the
// buttons, the 7 days, the ratings of the stores and couriers, and Tirar avaliação.
import type { Catalog } from "./catalog";
import { addDays, dateLabel, dayKey } from "./dates";
import { byNewest, type Order, type Rating } from "./orders";
import { sampleCourierRatings, type Store } from "./sample-data";
import { formatRating, MIN_RATINGS } from "./sales";

export { MIN_RATINGS };

/**
 * Who rates whom: the customer rates the store and the courier, the store rates the courier
 * and the courier rates the store.
 */
export const ratingKinds = [
  "cliente-loja",
  "cliente-entregador",
  "loja-entregador",
  "entregador-loja",
] as const;
export type RatingKind = (typeof ratingKinds)[number];

/** Who rated, as the Avaliações screen of the owner shows it (tela 66). */
export const raterName: Record<RatingKind, "Cliente" | "Loja" | "Entregador"> = {
  "cliente-loja": "Cliente",
  "cliente-entregador": "Cliente",
  "loja-entregador": "Loja",
  "entregador-loja": "Entregador",
};

/** Avaliar até 7 dias depois do dia da entrega; the day itself is day 0. */
export const RATE_DAYS = 7;

export const RATE_TIME_OVER = "O prazo para avaliar acabou.";
export const PICK_PROBLEM = "Escolha o que deu errado.";
export const WRITE_REASON = "Escreva o motivo.";

export type RatingButtons = { good: string[]; bad: string[] };

/** Entregador (do cliente e da loja). */
export const courierButtons: RatingButtons = {
  good: ["Rápido", "Educado", "Cuidadoso com o pedido"],
  bad: ["Atrasou", "Pedido amassado", "Foi grosso"],
};
/** Loja de comida (do cliente). */
export const foodStoreButtons: RatingButtons = {
  good: ["Comida boa", "Pedido certo", "Bem embalado"],
  bad: ["Veio frio", "Veio faltando", "Veio errado"],
};
/** Mercado, farmácia e pet (do cliente). */
export const shopButtons: RatingButtons = {
  good: ["Pedido certo", "Bem embalado", "Boa qualidade"],
  bad: ["Veio faltando", "Veio errado", "Produto com problema"],
};
/** Loja (do entregador). */
export const storeByCourierButtons: RatingButtons = {
  good: ["Pedido pronto na hora", "Bem embalado"],
  bad: ["Demorou para ficar pronto", "Mal embalado", "Fui mal atendido"],
};

/** The buttons of each kind; the customer's of a store depend on what the store sells. */
export function buttonsFor(kind: RatingKind, store?: Pick<Store, "category">): RatingButtons {
  if (kind === "cliente-entregador" || kind === "loja-entregador") return courierButtons;
  if (kind === "entregador-loja") return storeByCourierButtons;
  return store?.category === "comida" || !store ? foodStoreButtons : shopButtons;
}

/** A nota de 1 ou 2 is low: only the problem buttons, and at least one. */
export function isLow(stars: number) {
  return stars >= 1 && stars <= 2;
}

/** The buttons shown for the stars chosen: none before a star, only problems with 1 or 2. */
export function shownButtons(buttons: RatingButtons, stars: number) {
  if (stars < 1) return [];
  return isLow(stars) ? buttons.bad : [...buttons.good, ...buttons.bad];
}

/** The buttons chosen that are still shown (going from 4 to 2 stars drops the good ones). */
export function keptTags(tags: string[], buttons: RatingButtons, stars: number) {
  const shown = shownButtons(buttons, stars);
  return shown.filter((tag) => tags.includes(tag));
}

/** Turns a button on or off. */
export function toggleTag(tags: string[], tag: string) {
  return tags.includes(tag) ? tags.filter((item) => item !== tag) : [...tags, tag];
}

/** What is wrong with a rating before sending: a low one needs a problem button. */
export function ratingError(draft: { stars: number; tags: string[] }, buttons: RatingButtons) {
  if (!isLow(draft.stars)) return null;
  return draft.tags.some((tag) => buttons.bad.includes(tag)) ? null : PICK_PROBLEM;
}

/** The rating of this kind in the order, removed or not. */
export function ratingOf(order: Pick<Order, "rating" | "ratings">, kind: RatingKind) {
  if (kind === "cliente-loja") return order.rating ?? null;
  return order.ratings?.[kind] ?? null;
}

/** A rating that counts: given and not taken out by the Zupt. */
export function visibleRating(order: Pick<Order, "rating" | "ratings">, kind: RatingKind) {
  const rating = ratingOf(order, kind);
  return rating && !rating.removed ? rating : null;
}

/** The last day to rate: 7 days after the day of the delivery ("2026-12-26"). */
export function lastRateDay(order: Pick<Order, "day">) {
  const [year = 0, month = 1, day = 1] = order.day.split("-").map(Number);
  return dayKey(addDays(new Date(year, month - 1, day), RATE_DAYS));
}

/** The order was delivered and the 7 days are not over. */
export function inRateTime(order: Pick<Order, "status" | "day">, now: Date) {
  return order.status === "entregue" && dayKey(now) <= lastRateDay(order);
}

/** The order was delivered, but the 7 days are over (tela 9 and 11). */
export function rateTimeOver(order: Pick<Order, "status" | "day">, now: Date) {
  return order.status === "entregue" && !inRateTime(order, now);
}

/**
 * Who can still rate this kind: the order was delivered, it is within the 7 days, nobody gave
 * this rating yet, and the courier ones need an order with a courier. Who the rater is (the
 * account, the store, the courier of the order) is checked by the screen.
 */
export function canRate(order: Order, kind: RatingKind, now: Date) {
  if (!inRateTime(order, now) || ratingOf(order, kind)) return false;
  return kind === "cliente-loja" ? true : order.courier !== null;
}

export type RatingDraft = { stars: number; tags: string[]; comment?: string };

/**
 * Sends one or more ratings of the order (tela 11 sends the store's and the courier's at once).
 * Only the customer writes a comment, and only to the store. Null when any of them cannot be
 * given or is not right.
 */
export function rateOrder(
  order: Order,
  given: Partial<Record<RatingKind, RatingDraft>>,
  now: Date,
  store?: Pick<Store, "category">,
): Order | null {
  const kinds = ratingKinds.filter((kind) => given[kind]);
  if (kinds.length === 0) return null;
  let next: Order = order;
  for (const kind of kinds) {
    const draft = given[kind];
    if (!draft || !canRate(order, kind, now)) return null;
    if (!Number.isInteger(draft.stars) || draft.stars < 1 || draft.stars > 5) return null;
    const buttons = buttonsFor(kind, store);
    const tags = keptTags(draft.tags, buttons, draft.stars);
    if (ratingError({ stars: draft.stars, tags }, buttons)) return null;
    const rating: Rating = {
      stars: draft.stars,
      comment: kind === "cliente-loja" ? (draft.comment ?? "").trim().slice(0, 300) : "",
      tags,
      day: dayKey(now),
    };
    next =
      kind === "cliente-loja"
        ? { ...next, rating }
        : { ...next, ratings: { ...next.ratings, [kind]: rating } };
  }
  return next;
}

function withChanged(order: Order, kind: RatingKind, rating: Rating): Order {
  return kind === "cliente-loja"
    ? { ...order, rating }
    : { ...order, ratings: { ...order.ratings, [kind]: rating } };
}

// --- Tirar avaliação e Devolver (tela 66) -------------------------------------------------

export const removeReasons = ["Ofensiva", "Não tem a ver com o pedido", "Outro motivo"] as const;
export type RemoveReason = (typeof removeReasons)[number];

/** The reason kept with the rating: "Outro motivo" needs the text. */
export function removeReasonText(reason: RemoveReason, text: string) {
  if (reason !== "Outro motivo") return { reason: reason as string, error: null };
  const clean = text.trim().slice(0, 200);
  return clean ? { reason: clean, error: null } : { reason: "", error: WRITE_REASON };
}

/** Tirar avaliação: it leaves the ratings, Sobre a loja and the courier's counts. */
export function removeRating(order: Order, kind: RatingKind, reason: string): Order | null {
  const rating = ratingOf(order, kind);
  if (!rating || rating.removed || !reason.trim()) return null;
  return withChanged(order, kind, { ...rating, removed: reason.trim() });
}

/** Devolver: the rating counts again. */
export function restoreRating(order: Order, kind: RatingKind): Order | null {
  const rating = ratingOf(order, kind);
  if (!rating?.removed) return null;
  const { removed: _removed, ...back } = rating;
  return withChanged(order, kind, back);
}

// --- Nota do entregador (telas 27, 39 e 64) ------------------------------------------------

function sameCourier(order: Order, phone: string) {
  const digits = (value: string) => value.replace(/\D/g, "");
  return order.courier !== null && digits(order.courier.phone) === digits(phone);
}

/**
 * The courier's rating: the example rating plus the customers' and the stores' in the app,
 * without the ones taken out. "rating" is null below 5 avaliações.
 */
export function courierRating(orders: Order[], phone: string) {
  const digits = phone.replace(/\D/g, "");
  const sample = sampleCourierRatings.find((item) => item.phone.replace(/\D/g, "") === digits);
  const stars = orders
    .filter((order) => sameCourier(order, phone))
    .flatMap((order) =>
      (["cliente-entregador", "loja-entregador"] as const)
        .map((kind) => visibleRating(order, kind)?.stars)
        .filter((value): value is number => value !== undefined),
    );
  const reviews = (sample?.reviews ?? 0) + stars.length;
  const total =
    (sample ? sample.rating * sample.reviews : 0) + stars.reduce((sum, value) => sum + value, 0);
  return {
    rating: reviews >= MIN_RATINGS ? formatRating(total / reviews) : null,
    reviews,
  };
}

/** How many times each courier button was chosen, without who or which order (tela 64). */
export function courierTagCounts(orders: Order[], phone: string) {
  const chosen = orders
    .filter((order) => sameCourier(order, phone))
    .flatMap((order) =>
      (["cliente-entregador", "loja-entregador"] as const).flatMap(
        (kind) => visibleRating(order, kind)?.tags ?? [],
      ),
    );
  return [...courierButtons.good, ...courierButtons.bad].map((tag) => ({
    tag,
    count: chosen.filter((item) => item === tag).length,
  }));
}

// --- Avaliações do dono (tela 66) ---------------------------------------------------------

export type RatingEntry = {
  number: string;
  kind: RatingKind;
  /** "19 de dezembro": the day it was sent, or the order's day for older ones. */
  date: string;
  day: string;
  rater: string;
  rated: string;
  stars: number;
  tags: string[];
  comment: string;
  removed: string | null;
};

/** Every rating given in the app, newest order first. */
export function ratingEntries(orders: Order[], catalog: Catalog): RatingEntry[] {
  return byNewest(orders).flatMap((order) => {
    const storeName =
      catalog.stores.find((store) => store.slug === order.storeSlug)?.name ?? "Loja";
    const courierName = order.courier?.name ?? "Entregador";
    const customerName = order.deletedAccount ? "Cliente" : order.customer?.name || "Cliente";
    const names: Record<RatingKind, [string, string]> = {
      "cliente-loja": [customerName, storeName],
      "cliente-entregador": [customerName, courierName],
      "loja-entregador": [storeName, courierName],
      "entregador-loja": [courierName, storeName],
    };
    return ratingKinds.flatMap((kind) => {
      const rating = ratingOf(order, kind);
      if (!rating) return [];
      const day = rating.day ?? order.day;
      const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
      return [
        {
          number: order.number,
          kind,
          date: rating.day ? dateLabel(new Date(year, month - 1, date)) : order.date,
          day,
          rater: names[kind][0],
          rated: names[kind][1],
          stars: rating.stars,
          tags: rating.tags ?? [],
          comment: rating.comment,
          removed: rating.removed ?? null,
        },
      ];
    });
  });
}

export const ratingFilters = [
  { id: "todas", label: "Todas" },
  { id: "lojas", label: "Lojas" },
  { id: "entregadores", label: "Entregadores" },
  { id: "baixas", label: "Notas baixas (1 e 2)" },
  { id: "tiradas", label: "Tiradas" },
] as const;
export type RatingFilter = (typeof ratingFilters)[number]["id"];

export function ratingsIn(entries: RatingEntry[], filter: RatingFilter) {
  switch (filter) {
    case "lojas":
      return entries.filter(
        (entry) => entry.kind === "cliente-loja" || entry.kind === "entregador-loja",
      );
    case "entregadores":
      return entries.filter(
        (entry) => entry.kind === "cliente-entregador" || entry.kind === "loja-entregador",
      );
    case "baixas":
      return entries.filter((entry) => isLow(entry.stars));
    case "tiradas":
      return entries.filter((entry) => entry.removed !== null);
    default:
      return entries;
  }
}

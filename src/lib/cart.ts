// Cart and money rules. All amounts are integer cents.
import { clockNow } from "./clock";
import { type MenuItem } from "./sample-data";
import { currentGeneral, orderCommission, rateFor } from "./billing";
import { deliveryFor, getItem, getStore } from "./catalog";
import {
  cleanPicks,
  fromCents,
  lineItemId,
  lineKey,
  missingPick,
  needsChoice,
  parseLineKey,
  picksText,
  priceVaries,
  unitCents,
  type Picks,
} from "./options";
import { byWeight, gramsOf, stepCents, weightText } from "./weight";

/**
 * The bag. Each key of `items` is a line: the item id, or the item id with the chosen options
 * (Etapa 40, see `lineKey` in options.ts); the value is the quantity.
 */
export type Cart = { storeSlug: string | null; items: Record<string, number> };
/** `itemId` is the line key: the item id, with the options when it has them. */
export type CartEntry = { itemId: string; qty: number };

export const emptyCart: Cart = { storeSlug: null, items: {} };

/**
 * Polimento 67 (seção 12, item 67): "Retirar na loja". Where the district of the delivery goes,
 * this word says the customer picks the order up at the store: no delivery to pay, when the
 * store accepts it (Aceito retirada). A store that does not accept it charges the delivery.
 */
export const PICKUP = "retirada-na-loja";

/** The customer picks up at this store (chose it, and the store accepts it). */
export function picksUp(store: { pickup?: boolean } | undefined, chose: boolean) {
  return chose && store?.pickup === true;
}

export function formatBRL(cents: number) {
  const reais = Math.floor(cents / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${reais},${(cents % 100).toString().padStart(2, "0")}`;
}

/**
 * The price on the menu: "A partir de" when an option changes it (Etapa 40); "o kg" for an
 * item sold by weight (Etapa 46).
 */
export function menuPrice(item: Pick<MenuItem, "id" | "priceCents" | "options" | "weightStep">) {
  const kg = byWeight(item) ? " o kg" : "";
  return priceVaries(item)
    ? `A partir de ${formatBRL(fromCents(item))}${kg}`
    : `${formatBRL(item.priceCents)}${kg}`;
}

/** How many things a line counts in the bag: an item sold by weight counts as one. */
function lineCount(item: Pick<MenuItem, "weightStep"> | undefined, qty: number) {
  return byWeight(item) ? 1 : qty;
}

/** The price of one step of the bag: one unit, or one step of weight (Etapa 46). */
export function stepPrice(item: MenuItem, picks: Picks) {
  const unit = unitCents(item, picks);
  return item.weightStep ? stepCents(unit, item.weightStep) : unit;
}

export function formatFee(cents: number) {
  return cents === 0 ? "Grátis" : formatBRL(cents);
}

export function countItems(cart: Cart) {
  return Object.entries(cart.items).reduce(
    (sum, [key, qty]) => sum + lineCount(getItem(lineItemId(key)), qty),
    0,
  );
}

/** Adds entries to the cart. A cart holds one store: another store's item is a conflict. */
export function addToCart(
  cart: Cart,
  entries: CartEntry[],
): { ok: true; cart: Cart } | { ok: false; storeSlug: string } {
  const first = entries[0];
  const firstItem = first ? getItem(lineItemId(first.itemId)) : undefined;
  if (!firstItem) return { ok: true, cart };
  if (cart.storeSlug && cart.storeSlug !== firstItem.storeSlug && countItems(cart) > 0) {
    return { ok: false, storeSlug: firstItem.storeSlug };
  }
  const items = { ...cart.items };
  for (const entry of entries) {
    items[entry.itemId] = (items[entry.itemId] ?? 0) + entry.qty;
  }
  return { ok: true, cart: { storeSlug: firstItem.storeSlug, items } };
}

/** Empties the cart and starts again with these entries (used when switching stores). */
export function replaceCart(entries: CartEntry[]): Cart {
  const result = addToCart(emptyCart, entries);
  return result.ok ? result.cart : emptyCart;
}

/** Zero (or less) removes the item; removing the last item empties the cart. */
export function setQuantity(cart: Cart, itemId: string, qty: number): Cart {
  const items = { ...cart.items };
  if (qty <= 0) delete items[itemId];
  else items[itemId] = qty;
  return Object.keys(items).length > 0 ? { storeSlug: cart.storeSlug, items } : emptyCart;
}

/**
 * Polimento 29 (pedido do dono, 24/12/2026): a line the customer took out of the bag, kept for a
 * few seconds so "Desfazer" puts it back where it was.
 */
export type RemovedLine = { key: string; qty: number; index: number; storeSlug: string };

/** How long "Desfazer" shows after a line leaves the bag, in milliseconds. */
export const UNDO_MS = 5000;

/**
 * Puts a removed line back at its place in the bag. If the line is there again, its quantity
 * goes up instead. Nothing changes when the bag now has another store's items.
 */
export function putBackLine(cart: Cart, line: RemovedLine): Cart {
  if (line.qty <= 0) return cart;
  if (cart.storeSlug && cart.storeSlug !== line.storeSlug && countItems(cart) > 0) return cart;
  const entries = Object.entries(cart.items);
  const at = entries.findIndex(([key]) => key === line.key);
  if (at >= 0) {
    entries[at] = [line.key, (entries[at]?.[1] ?? 0) + line.qty];
  } else {
    const index = Math.max(0, Math.min(line.index, entries.length));
    entries.splice(index, 0, [line.key, line.qty]);
  }
  return { storeSlug: line.storeSlug, items: Object.fromEntries(entries) };
}

export type CartLine = {
  /** The line key in the bag (item id and options). */
  key: string;
  item: MenuItem;
  picks: Picks;
  /** "Tamanho: Grande · Adicionais: Bacon"; "" without options. */
  optionsText: string;
  /** Units, or the number of steps of weight for an item sold by weight. */
  qty: number;
  /** The price of one unit, or of one step of weight. */
  unitCents: number;
  totalCents: number;
  /** Etapa 46, an item sold by weight: the weight chosen and the price per kg. */
  grams?: number;
  kgCents?: number;
};

export function cartLines(cart: Cart): CartLine[] {
  const lines: CartLine[] = [];
  for (const [key, qty] of Object.entries(cart.items)) {
    const { itemId, picks } = parseLineKey(key);
    const item = getItem(itemId);
    if (!item || qty <= 0) continue;
    const unit = stepPrice(item, picks);
    lines.push({
      key,
      item,
      picks,
      optionsText: picksText(item, picks),
      qty,
      unitCents: unit,
      totalCents: unit * qty,
      ...(item.weightStep
        ? { grams: gramsOf(item.weightStep, qty), kgCents: unitCents(item, picks) }
        : {}),
    });
  }
  return lines;
}

/**
 * Entries that can go into the bag: the item still exists and every option it must have is
 * picked (options the store took out are dropped). Used by Adicionar and by Repetir.
 */
export function fitEntries(entries: CartEntry[]): CartEntry[] {
  const kept: CartEntry[] = [];
  for (const entry of entries) {
    const { itemId, picks } = parseLineKey(entry.itemId);
    const item = getItem(itemId);
    if (!item || item.removed || missingPick(item, picks)) continue;
    kept.push({ itemId: lineKey(itemId, cleanPicks(item, picks)), qty: entry.qty });
  }
  return kept;
}

/** `district` is the bairro of the delivery address (Etapa 41: taxa por bairro). */
export function cartTotals(cart: Cart, district?: string | null) {
  const lines = cartLines(cart);
  const count = lines.reduce((sum, line) => sum + lineCount(line.item, line.qty), 0);
  const itemsCents = lines.reduce((sum, line) => sum + line.totalCents, 0);
  const store = cart.storeSlug ? getStore(cart.storeSlug) : undefined;
  const deliveryCents =
    count > 0 && store
      ? district === PICKUP && store.pickup
        ? 0
        : deliveryFor(store, district === PICKUP ? null : district)
      : 0;
  // Etapa 42: the percentage the store pays now (0 in the teste grátis).
  const zuptCents = store
    ? orderCommission({ itemsCents, zuptRate: rateFor(store, currentGeneral(), clockNow()) })
    : 0;
  const minOrderCents = store ? store.minOrderCents : 0;
  return {
    count,
    itemsCents,
    deliveryCents,
    totalCents: itemsCents + deliveryCents,
    storeCents: itemsCents - zuptCents,
    courierCents: deliveryCents,
    zuptCents,
    minOrderCents,
    missingForMinimumCents: count > 0 ? Math.max(0, minOrderCents - itemsCents) : 0,
  };
}

/** How many of an item the bag has, adding its lines with different options (Etapa 40). */
export function itemCount(cart: Cart, itemId: string) {
  return Object.entries(cart.items).reduce(
    (sum, [key, qty]) => (lineItemId(key) === itemId ? sum + qty : sum),
    0,
  );
}

/**
 * The round "+" of the menu and of Buscar. An item with a choice to make (Etapa 40) or sold
 * by weight (Etapa 46) opens its page; an item sold by weight in the bag shows a check, not a
 * number.
 */
export function addButton(item: MenuItem, qty: number) {
  const weight = item.weightStep ? weightText(gramsOf(item.weightStep, qty)) : null;
  let label = `Adicionar ${item.name}`;
  if (qty > 0) {
    label = weight
      ? `Adicionar mais ${item.name}, ${weight} na sacola`
      : `Adicionar mais um ${item.name}, ${qty} na sacola`;
  }
  return { label, opens: needsChoice(item) || byWeight(item), check: qty > 0 && weight !== null };
}

/** Price of one cart line (the key may carry options). */
export function itemTotalCents(key: string, qty: number) {
  const { itemId, picks } = parseLineKey(key);
  const item = getItem(itemId);
  return item ? stepPrice(item, picks) * qty : 0;
}

/** Totals of a finished order, from its lines. */
export function orderTotals(lines: CartEntry[]) {
  return cartTotals(replaceCart(lines.map(({ itemId, qty }) => ({ itemId, qty }))));
}

export type PaymentMethod = "pix" | "cartao" | "dinheiro";
/**
 * Ideia 6 do cardápio (28/12/2026): on the maquininha, débito, crédito or Pix na maquininha. It
 * is a detail of "cartao", so the orders from before (without it) stay "Cartão".
 */
export type CardKind = "debito" | "credito" | "pix-maquininha";
export const CARD_KINDS: readonly CardKind[] = ["debito", "credito", "pix-maquininha"];
/** The names on the screens: "Cartão de débito", "Cartão de crédito", "Pix na maquininha". */
export const cardKindName: Record<CardKind, string> = {
  debito: "Cartão de débito",
  credito: "Cartão de crédito",
  "pix-maquininha": "Pix na maquininha",
};
/** The short names of the switches of the store: "Débito", "Crédito", "Pix na maquininha". */
export const cardKindShort: Record<CardKind, string> = {
  debito: "Débito",
  credito: "Crédito",
  "pix-maquininha": "Pix na maquininha",
};
export function isCardKind(value: unknown): value is CardKind {
  return typeof value === "string" && (CARD_KINDS as readonly string[]).includes(value);
}
/**
 * Payment always happens at delivery. `cashCents` is the note the customer will hand over;
 * `card`, with "cartao", is the kind on the maquininha (ideia 6).
 */
export type Payment = { method: PaymentMethod; cashCents: number | null; card?: CardKind };

export const paymentLabel: Record<PaymentMethod, string> = {
  pix: "Pix na entrega",
  cartao: "Cartão na entrega",
  dinheiro: "Dinheiro na entrega",
};
/** Polimento 70: retirando na loja, o pagamento é feito na retirada. */
export const pickupPaymentLabel: Record<PaymentMethod, string> = {
  pix: "Pix na retirada",
  cartao: "Cartão na retirada",
  dinheiro: "Dinheiro na retirada",
};
export function paymentLabelOf(method: PaymentMethod, pickup: boolean) {
  return (pickup ? pickupPaymentLabel : paymentLabel)[method];
}

/**
 * Ideia 6: the text of a payment, with the kind of card when there is one ("Cartão de débito
 * na entrega", "Pix na maquininha, na retirada"); without it, as before ("Cartão na entrega").
 */
export function paymentText(payment: Pick<Payment, "method" | "card">, pickup: boolean) {
  if (payment.method !== "cartao" || !isCardKind(payment.card)) {
    return paymentLabelOf(payment.method, pickup);
  }
  const when = pickup ? "na retirada" : "na entrega";
  const name = cardKindName[payment.card];
  return payment.card === "pix-maquininha" ? `${name}, ${when}` : `${name} ${when}`;
}

/**
 * Ideia 6: the payment kept with the order, with only the fields it has (the kind only with
 * Cartão, and only a known one).
 */
export function cleanPayment(payment: Payment): Payment {
  const cashCents =
    typeof payment.cashCents === "number" && Number.isFinite(payment.cashCents)
      ? payment.cashCents
      : null;
  return {
    method: payment.method,
    cashCents,
    ...(payment.method === "cartao" && isCardKind(payment.card) ? { card: payment.card } : {}),
  };
}

/**
 * Sacola (Etapa 22): the warning when the chosen way is one the bag's store does not take
 * (for example after changing stores); null when it takes it. Pix is always taken.
 */
export function paymentNotAccepted(method: PaymentMethod, accepted: PaymentMethod[]) {
  if (accepted.includes(method)) return null;
  const name = method === "cartao" ? "cartão" : "dinheiro";
  return `Esta loja não aceita ${name}. Troque a forma de pagamento.`;
}

/**
 * Ideia 6: with Cartão, the kind must be chosen and the store's maquininha must take it; null
 * when it does (and for Pix and Dinheiro).
 */
export function cardNotAccepted(payment: Pick<Payment, "method" | "card">, kinds: CardKind[]) {
  if (payment.method !== "cartao") return null;
  if (!isCardKind(payment.card)) return "Escolha o tipo do cartão: toque em Trocar.";
  if (kinds.includes(payment.card)) return null;
  const name = { debito: "cartão de débito", credito: "cartão de crédito" }[
    payment.card as "debito" | "credito"
  ];
  return `Esta loja não aceita ${name ?? "Pix na maquininha"}. Troque a forma de pagamento.`;
}

/** Change the courier must bring; null when the cash does not cover the total. */
export function changeCents(totalCents: number, cashCents: number) {
  return cashCents >= totalCents ? cashCents - totalCents : null;
}

/** Reads typed digits as cents: "10000" is R$ 100,00. */
export function centsFromDigits(text: string) {
  const digits = text.replace(/\D/g, "").slice(0, 7);
  return digits ? Number.parseInt(digits, 10) : 0;
}

// ---------------------------------------------------------------------------
// Conta rachada (fonte da verdade, seção 8). All amounts are integer cents.

/** You plus up to five friends. */
export const MAX_FRIENDS = 5;
/** The id of the person using the app inside a split. */
export const YOU = "voce";

export type SplitFriend = {
  id: string;
  name: string;
  /** What the friend paid by Pix. It only counts while it matches the friend's current share. */
  paidCents: number | null;
};

/** Units of each item that belong to each friend; whatever is left of each item is yours. */
export type Split = { friends: SplitFriend[]; units: Record<string, Record<string, number>> };

export const noSplit: Split = { friends: [], units: {} };

export type SplitPerson = {
  id: string;
  name: string;
  units: number;
  itemsCents: number;
  deliveryCents: number;
  totalCents: number;
  paid: boolean;
};

export function splitActive(split: Split) {
  return split.friends.length > 0;
}

/** Why a name cannot be added, or null when it can. */
export function friendNameProblem(split: Split, name: string) {
  const text = name.trim();
  if (!text) return "Digite o nome do amigo.";
  if (split.friends.length >= MAX_FRIENDS) return `Dá para rachar com até ${MAX_FRIENDS} amigos.`;
  const same = (other: string) => other.trim().toLowerCase() === text.toLowerCase();
  if (same("Você") || split.friends.some((friend) => same(friend.name))) {
    return "Esse nome já está na conta.";
  }
  return null;
}

export function addFriend(split: Split, name: string, id: string): Split {
  if (friendNameProblem(split, name)) return split;
  return { ...split, friends: [...split.friends, { id, name: name.trim(), paidCents: null }] };
}

/** The friend leaves; the items they had go back to you. */
export function removeFriend(split: Split, id: string): Split {
  const units: Split["units"] = {};
  for (const [itemId, owners] of Object.entries(split.units)) {
    const rest = { ...owners };
    delete rest[id];
    units[itemId] = rest;
  }
  return { friends: split.friends.filter((friend) => friend.id !== id), units };
}

/**
 * Keeps the split in line with the bag: only items still in the bag and friends still in
 * the split, and never more units for the friends than the bag has (later friends lose first).
 */
export function fitSplit(split: Split, cart: Cart): Split {
  const units: Split["units"] = {};
  for (const [itemId, qty] of Object.entries(cart.items)) {
    let left = qty;
    const owners: Record<string, number> = {};
    for (const friend of split.friends) {
      const wanted = split.units[itemId]?.[friend.id] ?? 0;
      const kept = Math.max(0, Math.min(Math.floor(wanted), left));
      if (kept > 0) owners[friend.id] = kept;
      left -= kept;
    }
    if (Object.keys(owners).length > 0) units[itemId] = owners;
  }
  return { friends: split.friends, units };
}

/** Units of an item that are yours: what the friends do not have. */
export function yourUnits(split: Split, cart: Cart, itemId: string) {
  const owners = fitSplit(split, cart).units[itemId] ?? {};
  return (cart.items[itemId] ?? 0) - Object.values(owners).reduce((sum, qty) => sum + qty, 0);
}

/** Gives a friend this many units of an item, taken from (or given back to) you. */
export function setFriendUnits(
  split: Split,
  cart: Cart,
  itemId: string,
  friendId: string,
  qty: number,
): Split {
  const fitted = fitSplit(split, cart);
  if (!fitted.friends.some((friend) => friend.id === friendId)) return fitted;
  const current = fitted.units[itemId]?.[friendId] ?? 0;
  const most = current + yourUnits(fitted, cart, itemId);
  const next = Math.max(0, Math.min(Math.floor(qty), most));
  return fitSplit(
    {
      ...fitted,
      units: { ...fitted.units, [itemId]: { ...fitted.units[itemId], [friendId]: next } },
    },
    cart,
  );
}

/**
 * How much each person pays. Each unit costs its owner the item price; the delivery is
 * divided equally among the people with at least one item, and the cents left over are yours.
 */
export function splitShares(cart: Cart, split: Split, district?: string | null) {
  const fitted = fitSplit(split, cart);
  const totals = cartTotals(cart, district);
  const people = [{ id: YOU, name: "Você", paidCents: null as number | null }, ...fitted.friends];
  const count = (personId: string) =>
    Object.keys(cart.items).reduce(
      (sum, itemId) =>
        sum +
        (personId === YOU
          ? yourUnits(fitted, cart, itemId)
          : (fitted.units[itemId]?.[personId] ?? 0)),
      0,
    );
  const itemsOf = (personId: string) =>
    Object.keys(cart.items).reduce((sum, itemId) => {
      const qty =
        personId === YOU
          ? yourUnits(fitted, cart, itemId)
          : (fitted.units[itemId]?.[personId] ?? 0);
      return sum + itemTotalCents(itemId, qty);
    }, 0);
  const withItems = people.filter((person) => count(person.id) > 0).length;
  const each = withItems > 0 ? Math.floor(totals.deliveryCents / withItems) : 0;

  const friends: SplitPerson[] = fitted.friends.map((friend) => {
    const units = count(friend.id);
    const itemsCents = itemsOf(friend.id);
    const deliveryCents = units > 0 ? each : 0;
    const totalCents = itemsCents + deliveryCents;
    return {
      id: friend.id,
      name: friend.name,
      units,
      itemsCents,
      deliveryCents,
      totalCents,
      paid: totalCents > 0 && friend.paidCents === totalCents,
    };
  });
  const friendsItems = friends.reduce((sum, friend) => sum + friend.itemsCents, 0);
  const friendsDelivery = friends.reduce((sum, friend) => sum + friend.deliveryCents, 0);
  const you: SplitPerson = {
    id: YOU,
    name: "Você",
    units: count(YOU),
    itemsCents: totals.itemsCents - friendsItems,
    deliveryCents: totals.deliveryCents - friendsDelivery,
    totalCents: totals.totalCents - friendsItems - friendsDelivery,
    paid: false,
  };
  const paidCents = friends
    .filter((friend) => friend.paid)
    .reduce((sum, friend) => sum + friend.totalCents, 0);
  return {
    people: [you, ...friends],
    /** What the friends already paid you through Pix (outside the Zupt). */
    paidCents,
    /**
     * What you pay when the order arrives: always the whole order (versão 6, seção 16.3). The
     * friends pay their part to you, so the store always gets the full total.
     */
    atDeliveryCents: totals.totalCents,
  };
}

/** Marks a friend's Pix to you as paid with their current share, or unmarks it. */
export function setFriendPaid(
  split: Split,
  cart: Cart,
  friendId: string,
  paid: boolean,
  district?: string | null,
): Split {
  const share = splitShares(cart, split, district).people.find((person) => person.id === friendId);
  return {
    ...split,
    friends: split.friends.map((friend) =>
      friend.id === friendId
        ? { ...friend, paidCents: paid && share && share.totalCents > 0 ? share.totalCents : null }
        : friend,
    ),
  };
}

/** The invitation text shared with friends. */
export function inviteText(storeName: string | null) {
  return storeName
    ? `Vamos rachar a conta no Zupt? O pedido é da ${storeName}. Cada um paga o que pediu e a entrega é dividida por igual.`
    : "Vamos pedir juntos no Zupt? Cada um paga o que pediu e a entrega é dividida por igual.";
}

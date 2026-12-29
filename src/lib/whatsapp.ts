import { formatBRL } from "./cart";
import type { Order } from "./orders";
import { panelWordsOf, wordsOf } from "./palavras";
import type { Store } from "./sample-data";
import { checkPhone, formatPhone, phoneDigits } from "./validation";

/**
 * Etapa 43 (seção 16.17): the base of the WhatsApp automático, without sending anything.
 *
 * The Zupt sends through ONE official WhatsApp number (WhatsApp Business Platform, da Meta),
 * with the store's name in each message. Each store chooses here what goes in its name; the
 * customer authorizes in Perfil. Nothing is sent until the database exists and the Zupt
 * connects its number (docs/whatsapp.md): then the server reads these same rules and texts.
 */

/** False until the Zupt connects the official number, after the database (docs/whatsapp.md). */
export const WHATSAPP_ON = false;

/** The notices the customer can get about an order, in the order the order goes. */
export const CUSTOMER_NOTICES = ["aceito", "saiu", "entregue"] as const;
export type CustomerNotice = (typeof CUSTOMER_NOTICES)[number];

export const customerNoticeName: Record<CustomerNotice, string> = {
  aceito: "Pedido aceito",
  saiu: "Saiu para entrega",
  entregue: "Pedido entregue",
};

export const WELCOME_MAX = 300;

/** What a store chose in WhatsApp automático (tela 68). */
export type StoreWhatsapp = {
  /** Avisos para o cliente: each one on or off. Recusado and cancelado always go. */
  customer: Record<CustomerNotice, boolean>;
  /** Pedido novo no WhatsApp da loja, to this celular. */
  newOrder: boolean;
  newOrderPhone: string;
  /** Atendimento automático: the robot answers the customer with the menu. */
  bot: boolean;
  /** Mensagem de boas-vindas of the robot ("" uses the standard one). */
  welcome: string;
};

/** The standard welcome: "Olá! Aqui é a Brasa do Bairro." */
export function standardWelcome(storeName: string) {
  return `Olá! Aqui é a ${storeName}.`;
}

/** A store that has not saved this screen: the 3 notices on, the rest off. */
export function defaultWhatsapp(store: Pick<Store, "phone">): StoreWhatsapp {
  return {
    customer: { aceito: true, saiu: true, entregue: true },
    newOrder: false,
    newOrderPhone: store.phone,
    bot: false,
    welcome: "",
  };
}

export function whatsappOf(store: Pick<Store, "phone" | "whatsapp">): StoreWhatsapp {
  return store.whatsapp ?? defaultWhatsapp(store);
}

/** The messages of Salvar: only what is on is checked. */
export function checkWhatsapp(settings: StoreWhatsapp) {
  const errors: Partial<Record<"newOrderPhone" | "welcome", string>> = {};
  if (settings.newOrder) {
    const error = checkPhone(settings.newOrderPhone);
    if (error) errors.newOrderPhone = error;
  }
  if (settings.bot && settings.welcome.trim().length > WELCOME_MAX) {
    errors.welcome = `A mensagem pode ter até ${WELCOME_MAX} letras.`;
  }
  return errors;
}

/** What Salvar keeps: the texts without extra spaces. */
export function cleanWhatsapp(settings: StoreWhatsapp): StoreWhatsapp {
  return {
    customer: { ...settings.customer },
    newOrder: settings.newOrder,
    newOrderPhone: formatPhone(settings.newOrderPhone),
    bot: settings.bot,
    welcome: settings.welcome.trim(),
  };
}

/** "3 avisos · atendimento desligado": the line in Configurações da loja. */
export function whatsappText(settings: StoreWhatsapp) {
  const on = CUSTOMER_NOTICES.filter((kind) => settings.customer[kind]).length + 1;
  return `${on} ${on === 1 ? "aviso" : "avisos"} para o cliente · atendimento ${settings.bot ? "ligado" : "desligado"}`;
}

// ---- the texts (the same the Zupt sends to the Meta to approve) ----

type OrderPart = Pick<Order, "number" | "totalCents" | "arrival"> & {
  refusalReason?: string | null;
  cancelReason?: string;
};

/** The customer's message when the order reaches a step, in the store's name. */
export function customerMessage(
  kind: CustomerNotice | "recusado" | "cancelado",
  order: OrderPart,
  storeName: string,
  // Etapa T9 do polimento (27/12/2026): the words of the store's category; comida stays the same.
  category?: string | null,
) {
  switch (kind) {
    case "aceito":
      return `${storeName}: seu pedido ${order.number} foi aceito e já vai ser preparado.`;
    case "saiu":
      return `${storeName}: seu pedido ${order.number} saiu para entrega${order.arrival ? ` e chega às ${order.arrival}` : ""}. O código de entrega está no app.`;
    case "entregue":
      return `${storeName}: seu pedido ${order.number} foi entregue (${formatBRL(order.totalCents)}). ${wordsOf(category).thanks} Avalie o pedido no app.`;
    case "recusado":
      return `${storeName} não pôde aceitar o seu pedido ${order.number}${order.refusalReason ? `: ${order.refusalReason}` : "."}`;
    case "cancelado":
      return `${storeName} cancelou o seu pedido ${order.number}${order.cancelReason ? `: ${order.cancelReason}` : "."}`;
  }
}

/** The store's message for a new order. */
export function newOrderMessage(order: Pick<Order, "number" | "totalCents">) {
  return `Pedido novo no Zupz: ${order.number}, ${formatBRL(order.totalCents)}. Abra o painel para aceitar.`;
}

/** The options of the robot's menu, always these, in this order. */
export const BOT_OPTIONS = [
  "Onde está meu pedido?",
  "Ver o cardápio",
  "Horário da loja",
  "Falar com a loja",
] as const;

/** The options of the robot's menu with the words of the store's category (Etapa T9). */
export function botOptionsOf(category?: string | null) {
  const seeItems = panelWordsOf(category).botSeeItems;
  return BOT_OPTIONS.map((option) => (option === "Ver o cardápio" ? seeItems : option));
}

/** The robot's first answer: the welcome and the numbered menu. */
export function botMenu(
  settings: Pick<StoreWhatsapp, "welcome">,
  storeName: string,
  category?: string | null,
) {
  const welcome = settings.welcome.trim() || standardWelcome(storeName);
  const options = botOptionsOf(category)
    .map((option, index) => `${index + 1}. ${option}`)
    .join("\n");
  return `${welcome}\nResponda com o número:\n${options}`;
}

// ---- who gets what (the server uses this after the database) ----

export type WhatsappMessage = { to: string; text: string };

/** "(35) 99801-1020" becomes "5535998011020", the number the WhatsApp uses. */
export function whatsappNumber(phone: string) {
  const digits = phoneDigits(phone);
  return digits.length === 11 ? `55${digits}` : null;
}

/**
 * The messages an order sends when it reaches its step: to the customer, when he authorized
 * and the store left that notice on (recusado and cancelado always); to the store, for a new
 * order, when it turned that on. Nothing goes while WHATSAPP_ON is false (the caller checks).
 */
export function messagesFor(
  order: OrderPart & Pick<Order, "status">,
  store: Pick<Store, "name" | "phone" | "whatsapp"> & { category?: string | null },
  customer: { phone: string; whatsapp: boolean },
): WhatsappMessage[] {
  const settings = whatsappOf(store);
  const list: WhatsappMessage[] = [];
  const toCustomer = customer.whatsapp ? whatsappNumber(customer.phone) : null;
  if (toCustomer) {
    const status = order.status;
    const always = status === "recusado" || (status === "cancelado" && Boolean(order.cancelReason));
    const chosen = (CUSTOMER_NOTICES as readonly string[]).includes(status)
      ? settings.customer[status as CustomerNotice]
      : false;
    if (always || chosen) {
      list.push({
        to: toCustomer,
        text: customerMessage(
          status as CustomerNotice | "recusado" | "cancelado",
          order,
          store.name,
          store.category,
        ),
      });
    }
  }
  if (order.status === "aguardando" && settings.newOrder) {
    const toStore = whatsappNumber(settings.newOrderPhone);
    if (toStore) list.push({ to: toStore, text: newOrderMessage(order) });
  }
  return list;
}

/** The saved settings, cleaned; undefined when there is nothing usable. */
export function readWhatsapp(value: unknown): StoreWhatsapp | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as Partial<Record<keyof StoreWhatsapp, unknown>>;
  const customer = (raw.customer ?? {}) as Partial<Record<CustomerNotice, unknown>>;
  return {
    customer: {
      aceito: customer.aceito !== false,
      saiu: customer.saiu !== false,
      entregue: customer.entregue !== false,
    },
    newOrder: raw.newOrder === true,
    newOrderPhone: typeof raw.newOrderPhone === "string" ? raw.newOrderPhone : "",
    bot: raw.bot === true,
    welcome: typeof raw.welcome === "string" ? raw.welcome.slice(0, WELCOME_MAX) : "",
  };
}

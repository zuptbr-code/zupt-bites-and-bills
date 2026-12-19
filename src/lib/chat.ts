// Conversa entre o cliente e a loja (fonte da verdade, telas 23 e 28). Pure functions.
import { isActive, type Order } from "./orders";
import type { Notice } from "./sample-data";

export type ChatSide = "cliente" | "loja";

export type ChatMessage = {
  id: string;
  from: ChatSide;
  text: string;
  /** Clock time it was sent ("19:20"). */
  time: string;
};

/** Every conversation, by order number. */
export type Chats = Record<string, ChatMessage[]>;

export const MESSAGE_LENGTH = 200;

/** The ready-made messages of each side. */
export const quickMessages: Record<ChatSide, readonly string[]> = {
  cliente: ["Pode deixar na portaria", "Estou descendo", "Onde você está?"],
  loja: ["Já saiu para entrega", "Estou chegando", "Pode descer"],
};

/** Once the order is over (entregue, recusado or cancelado) the conversation is read-only. */
export function canChat(order: Pick<Order, "status">) {
  return isActive(order);
}

/** Why the text cannot be sent, or null. */
export function messageProblem(text: string) {
  const clean = text.trim();
  if (!clean) return "Escreva a mensagem.";
  if (clean.length > MESSAGE_LENGTH) return `A mensagem pode ter até ${MESSAGE_LENGTH} letras.`;
  return null;
}

export function messagesOf(chats: Chats, orderNumber: string) {
  return chats[orderNumber] ?? [];
}

/** Adds a message to the order's conversation, or returns null when it cannot be sent. */
export function sendMessage(
  chats: Chats,
  order: Pick<Order, "number" | "status">,
  from: ChatSide,
  text: string,
  time: string,
  id: string,
): Chats | null {
  if (!canChat(order) || messageProblem(text)) return null;
  const message: ChatMessage = { id, from, text: text.trim(), time };
  return { ...chats, [order.number]: [...messagesOf(chats, order.number), message] };
}

// --- Mensagens novas (Etapa 9) ---------------------------------------------------------

/** How many messages of each conversation each side has already seen, by order number. */
export type ChatSeen = Record<string, Partial<Record<ChatSide, number>>>;

/** The messages from the other side that this side has not seen yet. */
export function unseenCount(chats: Chats, seen: ChatSeen, orderNumber: string, side: ChatSide) {
  const from = seen[orderNumber]?.[side] ?? 0;
  return messagesOf(chats, orderNumber)
    .slice(from)
    .filter((message) => message.from !== side).length;
}

/** Opening the conversation: this side has now seen every message in it. */
export function markSeen(
  chats: Chats,
  seen: ChatSeen,
  orderNumber: string,
  side: ChatSide,
): ChatSeen {
  const total = messagesOf(chats, orderNumber).length;
  if ((seen[orderNumber]?.[side] ?? 0) === total) return seen;
  return { ...seen, [orderNumber]: { ...seen[orderNumber], [side]: total } };
}

/** "1 mensagem nova" / "2 mensagens novas", for the button's spoken name. */
export function newMessagesText(count: number) {
  return count === 1 ? "1 mensagem nova" : `${count} mensagens novas`;
}

/** Whether the notice is a "Nova mensagem" notice of this order. */
export function isMessageNotice(
  notice: Pick<Notice, "opens" | "orderNumber">,
  orderNumber: string,
) {
  return notice.opens === "conversa" && notice.orderNumber === orderNumber;
}

/** "Nova mensagem de [loja]": the customer's notice when the store writes. */
export function messageNotice(
  orderNumber: string,
  storeName: string,
  message: ChatMessage,
): Notice {
  return {
    id: `${orderNumber}-mensagem-${message.id}`,
    group: "Hoje",
    title: `Nova mensagem de ${storeName}`,
    text: message.text,
    when: message.time,
    icon: "z",
    opens: "conversa",
    orderNumber,
    unread: true,
  };
}

import { describe, expect, it } from "vitest";

import {
  MESSAGE_LENGTH,
  canChat,
  isMessageNotice,
  markSeen,
  messageNotice,
  messageProblem,
  messagesOf,
  quickMessages,
  sendMessage,
  unseenCount,
  type Chats,
  type ChatSeen,
} from "@/lib/chat";

const active = { number: "1042", status: "saiu" as const };

describe("conversa", () => {
  it("has the ready-made messages of each side", () => {
    expect(quickMessages.cliente).toEqual([
      "Pode deixar na portaria",
      "Estou descendo",
      "Onde você está?",
    ]);
    expect(quickMessages.loja).toEqual(["Já saiu para entrega", "Estou chegando", "Pode descer"]);
  });

  it("checks the text: not empty and up to 200 letters", () => {
    expect(messageProblem("   ")).toBe("Escreva a mensagem.");
    expect(messageProblem("a".repeat(MESSAGE_LENGTH))).toBeNull();
    expect(messageProblem("a".repeat(MESSAGE_LENGTH + 1))).toBe(
      "A mensagem pode ter até 200 letras.",
    );
  });

  it("adds messages in order, trimmed, to the right order", () => {
    let chats: Chats = {};
    chats = sendMessage(chats, active, "cliente", "  Estou descendo ", "19:40", "a") ?? chats;
    chats = sendMessage(chats, active, "loja", "Pode descer", "19:41", "b") ?? chats;
    expect(messagesOf(chats, "1042")).toEqual([
      { id: "a", from: "cliente", text: "Estou descendo", time: "19:40" },
      { id: "b", from: "loja", text: "Pode descer", time: "19:41" },
    ]);
    expect(messagesOf(chats, "1031")).toEqual([]);
  });

  it("is read-only once the order is over", () => {
    for (const status of ["entregue", "recusado", "cancelado"] as const) {
      expect(canChat({ status })).toBe(false);
      expect(sendMessage({}, { number: "1031", status }, "cliente", "Oi", "10:00", "x")).toBeNull();
    }
    expect(canChat({ status: "aguardando" })).toBe(true);
    expect(sendMessage({}, active, "loja", " ", "10:00", "x")).toBeNull();
  });

  it("tells the customer when the store writes", () => {
    const notice = messageNotice("1042", "Brasa do Bairro", {
      id: "b",
      from: "loja",
      text: "Estou chegando",
      time: "19:41",
    });
    expect(notice).toMatchObject({
      title: "Nova mensagem de Brasa do Bairro",
      text: "Estou chegando",
      opens: "conversa",
      orderNumber: "1042",
      unread: true,
    });
  });

  it("counts the messages from the other side that were not seen yet (Etapa 9)", () => {
    let chats: Chats = {};
    let seen: ChatSeen = {};
    chats = sendMessage(chats, active, "cliente", "Estou descendo", "19:40", "a") ?? chats;
    chats = sendMessage(chats, active, "cliente", "Pode deixar na portaria", "19:40", "b") ?? chats;
    // The customer's own messages never count for the customer.
    expect(unseenCount(chats, seen, "1042", "cliente")).toBe(0);
    expect(unseenCount(chats, seen, "1042", "loja")).toBe(2);

    // The store opens the conversation: everything is seen.
    seen = markSeen(chats, seen, "1042", "loja");
    expect(unseenCount(chats, seen, "1042", "loja")).toBe(0);
    expect(markSeen(chats, seen, "1042", "loja")).toBe(seen);

    // A new message from the customer counts again; the store's answer counts for the customer.
    chats = sendMessage(chats, active, "cliente", "Onde você está?", "19:45", "c") ?? chats;
    chats = sendMessage(chats, active, "loja", "Estou chegando", "19:46", "d") ?? chats;
    expect(unseenCount(chats, seen, "1042", "loja")).toBe(1);
    expect(unseenCount(chats, seen, "1042", "cliente")).toBe(1);
    expect(unseenCount(chats, seen, "1031", "loja")).toBe(0);
  });

  it("finds the message notices of an order", () => {
    expect(isMessageNotice({ opens: "conversa", orderNumber: "1042" }, "1042")).toBe(true);
    expect(isMessageNotice({ opens: "conversa", orderNumber: "1031" }, "1042")).toBe(false);
    expect(isMessageNotice({ opens: "pedido", orderNumber: "1042" }, "1042")).toBe(false);
  });
});

import { describe, expect, it } from "vitest";

import {
  MESSAGE_LENGTH,
  canChat,
  messageNotice,
  messageProblem,
  messagesOf,
  quickMessages,
  sendMessage,
  type Chats,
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
});

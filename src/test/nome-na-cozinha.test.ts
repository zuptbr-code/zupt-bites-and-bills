import { describe, expect, it } from "vitest";
import { firstNameOf, kitchenLines, ticketLines, type Ticket } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 74: o primeiro nome do cliente na via da cozinha, para chamar o pedido.
const ticket: Ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const text = (lines: { text: string }[]) => lines.map((line) => line.text.trim());

describe("Polimento 74: o nome na via da cozinha", () => {
  it("só o primeiro nome", () => {
    expect(firstNameOf("Marina Souza Lima")).toBe("Marina");
    expect(firstNameOf("  João  ")).toBe("João");
    expect(firstNameOf("Cliente")).toBeNull();
    expect(firstNameOf("")).toBeNull();
  });

  it("sai embaixo da hora, em negrito, sem o telefone nem o sobrenome", () => {
    const lines = kitchenLines(
      { ...ticket, customer: { name: "Marina Souza", phone: "(35) 98888-1111" } },
      58,
    );
    const line = lines.find((one) => one.text.trim() === "Cliente: Marina");
    expect(line?.bold).toBe(true);
    const all = text(lines).join(" ");
    expect(all).not.toContain("Souza");
    expect(all).not.toContain("98888");
  });

  it("conta apagada (Cliente) não ganha a linha", () => {
    const lines = kitchenLines({ ...ticket, customer: { name: "Cliente", phone: "" } }, 80);
    expect(text(lines).join(" ")).not.toContain("Cliente:");
  });

  it("a via da entrega continua com o nome inteiro", () => {
    expect(text(ticketLines(ticket, 58, false, "entrega"))).toContain("Maria Teste");
  });
});

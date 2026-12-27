import { describe, expect, it } from "vitest";
import { itemCountText, kitchenLines, ticketLines, type Ticket } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 77: "Total: 3 itens" no fim da via da cozinha.
const ticket: Ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const texts = (lines: { text: string }[]) => lines.map((line) => line.text.trim());

describe("Polimento 77: o total de itens", () => {
  it("conta as quantidades; o item por peso conta como um", () => {
    expect(itemCountText([{ qty: 1 }, { qty: 2 }])).toBe("Total: 3 itens");
    expect(itemCountText([{ qty: 1 }])).toBe("Total: 1 item");
    expect(itemCountText([{ qty: 1, grams: 350 }, { qty: 2 }])).toBe("Total: 3 itens");
  });

  it("sai no fim da via da cozinha, em negrito, e não na da entrega", () => {
    const lines = kitchenLines(ticket, 58);
    const at = lines.findIndex((line) => line.text.trim() === "Total: 3 itens");
    expect(at).toBe(lines.length - 2);
    expect(lines[at]?.bold).toBe(true);
    expect(texts(ticketLines(ticket, 58, false, "entrega"))).not.toContain("Total: 3 itens");
  });
});

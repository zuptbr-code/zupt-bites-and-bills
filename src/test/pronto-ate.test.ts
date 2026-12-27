import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kitchenLines, readyByText, ticketLines, ticketOf, type Ticket } from "@/lib/print";
import { sampleOrdersFor, testTicket } from "@/lib/sample-data";

// Polimento 76: "Pronto até 19:40" na via da cozinha.
const ticket: Ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const texts = (lines: { text: string }[]) => lines.map((line) => line.text.trim());

describe("Polimento 76: até que horas", () => {
  it("retirada: pronto até a hora combinada; entrega: a hora que chega ao cliente", () => {
    expect(readyByText({ readyBy: "19:40", pickup: true })).toBe("PRONTO ATÉ 19:40");
    expect(readyByText({ readyBy: "19:40" })).toBe("CHEGA AO CLIENTE ÀS 19:40");
    expect(readyByText({})).toBeNull();
  });

  it("sai na via da cozinha, em negrito, e não na da entrega", () => {
    expect(ticket.readyBy).toBe("19:40");
    const line = kitchenLines(ticket, 58).find(
      (one) => one.text.trim() === "CHEGA AO CLIENTE ÀS 19:40",
    );
    expect(line?.bold).toBe(true);
    expect(texts(kitchenLines({ ...ticket, pickup: true }, 80))).toContain("PRONTO ATÉ 19:40");
    expect(texts(ticketLines(ticket, 58, false, "entrega")).join(" ")).not.toContain("19:40 ");
  });

  it("vem do pedido aceito; antes de aceitar, não tem a linha", () => {
    const order = sampleOrdersFor(new Date(2026, 11, 27, 19, 10)).find((one) => one.arrival)!;
    expect(ticketOf(order, "Loja").readyBy).toBe(order.arrival);
    const waiting = { ...order, arrival: null };
    expect(ticketOf(waiting, "Loja")).not.toHaveProperty("readyBy");
    expect(texts(kitchenLines(ticketOf(waiting, "Loja"), 58)).join(" ")).not.toMatch(
      /PRONTO|CHEGA AO/,
    );
  });

  it("Imprimir ao aceitar já sai com a hora", () => {
    const screen = readFileSync("src/routes/painel.$slug_.pedido.$numero.tsx", "utf8");
    expect(screen).toContain("addMinutes(clockTime(clockNow()), store.minutes)");
  });
});

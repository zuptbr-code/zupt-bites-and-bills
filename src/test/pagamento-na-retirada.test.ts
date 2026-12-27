import { describe, expect, it } from "vitest";
import { ticketLines, type Ticket } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 78: na impressão do pedido de retirada, "Pix na retirada" (e cartão e dinheiro).
const base: Ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const all = (ticket: Ticket, kind: "comanda" | "entrega" = "comanda") =>
  ticketLines(ticket, 58, false, kind).map((line) => line.text.trim());

describe("Polimento 78: o pagamento na retirada", () => {
  it("retirada: Pix, cartão e dinheiro na retirada, nas duas folhas que têm o pagamento", () => {
    const pix = {
      ...base,
      pickup: true as const,
      payment: { method: "pix" as const, cashCents: null },
    };
    expect(all(pix)).toContain("Pagamento: Pix na retirada");
    expect(all(pix, "entrega")).toContain("Pagamento: Pix na retirada");
    const card = {
      ...base,
      pickup: true as const,
      payment: { method: "cartao" as const, cashCents: null },
    };
    expect(all(card)).toContain("Pagamento: Cartão na retirada");
    const cash = { ...base, pickup: true as const };
    expect(all(cash)).toContain("Pagamento: Dinheiro na retirada");
  });

  it("entrega: continua como antes", () => {
    expect(all(base)).toContain("Pagamento: Dinheiro na entrega");
    expect(all(base).join(" ")).not.toContain("na retirada");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { customerKeyOf, daysBetween, historyText, purchasesBefore } from "@/lib/customer-history";
import { orderOfRow, orderPatch } from "@/lib/orders-db";
import type { Order } from "@/lib/orders";
import { kitchenLines, ticketLines, withoutAccents, type Ticket } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 73: há quanto tempo o cliente não compra, nas duas vias da impressão.
type Part = Parameters<typeof historyText>[0];
const order = (number: string, day: string, extra: Partial<Part> = {}): Part => ({
  number,
  storeSlug: "brasa-do-bairro",
  status: "entregue",
  day,
  customerId: "marina",
  ...extra,
});

describe("Polimento 73: a conta dos pedidos do cliente", () => {
  it("o primeiro pedido na loja é de cliente novo", () => {
    const now = order("10", "2026-12-27", { status: "aguardando" });
    expect(historyText(now, [now])).toBe("CLIENTE NOVO: 1º pedido na loja");
  });

  it("conta só os pedidos dele nesta loja, antes deste, sem recusados e cancelados", () => {
    const now = order("10", "2026-12-27", { status: "aguardando" });
    const orders = [
      order("1", "2026-11-20"),
      order("2", "2026-12-02"),
      order("3", "2026-12-05", { status: "cancelado" }),
      order("4", "2026-12-06", { status: "recusado" }),
      order("5", "2026-12-07", { storeSlug: "cantina-da-nona" }),
      order("6", "2026-12-08", { customerId: "outra" }),
      order("12", "2026-12-28"),
      now,
    ];
    expect(purchasesBefore(now, orders).map((one) => one.number)).toEqual(["1", "2"]);
    expect(historyText(now, orders)).toBe("3º pedido. O último foi há 25 dias");
  });

  it("hoje, ontem e a volta depois de meses", () => {
    const today = order("10", "2026-12-27");
    expect(historyText(today, [order("9", "2026-12-27"), today])).toBe(
      "2º pedido. O último foi hoje",
    );
    expect(historyText(today, [order("9", "2026-12-26"), today])).toBe(
      "2º pedido. O último foi ontem",
    );
    expect(historyText(today, [order("8", "2026-08-01"), order("9", "2026-09-20"), today])).toBe(
      "Voltou depois de 3 meses (3º pedido)",
    );
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
  });

  it("sem a conta, pelo celular; conta apagada, sem a linha", () => {
    const byPhone = (number: string, day: string): Part => {
      const { customerId: _, ...rest } = order(number, day);
      return { ...rest, customer: { name: "M", phone: "(35) 99999-0000" } };
    };
    const now = byPhone("10", "2026-12-27");
    expect(customerKeyOf(now)).toBe("celular:35999990000");
    expect(historyText(now, [byPhone("9", "2026-12-20"), now])).toBe(
      "2º pedido. O último foi há 7 dias",
    );
    expect(historyText(order("10", "2026-12-27", { deletedAccount: true }), [])).toBeNull();
  });
});

describe("Polimento 73: na impressão", () => {
  const ticket: Ticket = { ...testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10)) };

  it("a via da cozinha e a de entrega trazem a linha", () => {
    const kitchen = kitchenLines(ticket, 58).map((line) => line.text.trim());
    expect(kitchen.join(" ")).toContain("8º pedido. O último foi há 25 dias");
    const delivery = ticketLines(ticket, 80, false, "entrega").map((line) => line.text);
    expect(delivery).toContain("8º pedido. O último foi há 25 dias");
    expect(withoutAccents("8º pedido")).toBe("8o pedido");
  });

  it("sem a linha, a impressão continua como antes", () => {
    const { history: _, ...plain } = ticket;
    const kitchen = kitchenLines(plain, 58).map((line) => line.text);
    expect(kitchen.join(" ")).not.toContain("pedido. O último");
  });

  it("a conta vem do Painel e nunca volta para o banco", () => {
    const row = { number: 7, customer_id: "u1", status: "entregue", data: {} };
    const read = orderOfRow(row as never, null, null);
    expect(read.customerId).toBe("u1");
    expect(orderPatch(read, { ...read, customerId: "u2" } as Order)).toEqual({});
    const printer = readFileSync("src/components/usePrinter.ts", "utf8");
    expect(printer).toContain("ticketOf(order, store.name, historyText(order, orders))");
  });
});

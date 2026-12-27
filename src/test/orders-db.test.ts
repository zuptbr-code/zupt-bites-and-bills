import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { moveOrder } from "@/lib/orders";
import {
  chatsOfRows,
  exampleOrdersPayload,
  noticesOfRows,
  orderOfRow,
  orderPatch,
  orderToPlace,
} from "@/lib/orders-db";
import { customer, sampleNoticesFor, sampleOrdersFor } from "@/lib/sample-data";

const today = new Date(2026, 11, 21, 19, 30);
const orders = sampleOrdersFor(today);
const hers = orders.find((order) => !order.otherCustomer && order.status === "aguardando");
const first = hers ?? orders.find((order) => !order.otherCustomer)!;

describe("Etapa 51: pedidos no banco", () => {
  it("never sends the delivery code, the number or 'otherCustomer' inside the order", () => {
    const data = orderToPlace({ ...first, otherCustomer: true });
    expect(data).not.toHaveProperty("deliveryCode");
    expect(data).not.toHaveProperty("number");
    expect(data).not.toHaveProperty("otherCustomer");
    expect(data["storeSlug"]).toBe(first.storeSlug);
  });

  it("reads the order back with the number, the step and the code of the banco", () => {
    const row = {
      number: 1050,
      customer_id: "eu",
      status: "aceito",
      data: orderToPlace(first),
    };
    const mine = orderOfRow(row, "4321", "eu");
    expect(mine).toEqual({
      ...first,
      number: "1050",
      status: "aceito",
      deliveryCode: "4321",
      // Polimento 73: who placed it stays in the app, for the comanda.
      customerId: "eu",
    });
    expect(mine.otherCustomer).toBeUndefined();
  });

  it("keeps the orders of other customers out of the customer's Pedidos", () => {
    const row = {
      number: 7,
      customer_id: "outra",
      status: "aguardando",
      data: orderToPlace(first),
    };
    expect(orderOfRow(row, null, "eu").otherCustomer).toBe(true);
    expect(orderOfRow(row, null, null).otherCustomer).toBe(true);
    expect(orderOfRow(row, null, null).deliveryCode).toBe("");
  });

  it("sends only the parts of the order that changed", () => {
    const waiting = { ...first, status: "aguardando" as const, times: { aguardando: "19:00" } };
    const accepted = moveOrder(waiting, "aceito", "loja", today, { minutes: 30 })!;
    const patch = orderPatch(waiting, accepted);
    expect(Object.keys(patch).sort()).toEqual(["arrival", "status", "times"]);
    expect(patch["status"]).toBe("aceito");
    expect(orderPatch(accepted, accepted)).toEqual({});
    expect(orderPatch(waiting, { ...waiting, deliveryCode: "0000" })).toEqual({});
  });

  it("puts the messages in the order they were sent, by order", () => {
    const chats = chatsOfRows([
      {
        id: "b",
        number: 9,
        side: "loja",
        text: "Já saiu",
        time: "19:20",
        sent_at: "2026-12-21T22:20:00Z",
      },
      {
        id: "a",
        number: 9,
        side: "cliente",
        text: "Oi",
        time: "19:10",
        sent_at: "2026-12-21T22:10:00Z",
      },
    ]);
    expect(chats["9"]?.map((message) => message.id)).toEqual(["a", "b"]);
    expect(chats["9"]?.[1]).toEqual({ id: "b", from: "loja", text: "Já saiu", time: "19:20" });
  });

  it("shows the newest notice first, with unread from the banco", () => {
    const [one, two] = sampleNoticesFor(today);
    const list = noticesOfRows([
      { id: one!.id, data: one!, read: true, created_at: "2026-12-21T10:00:00Z" },
      { id: two!.id, data: two!, read: false, created_at: "2026-12-21T11:00:00Z" },
    ]);
    expect(list.map((notice) => notice.id)).toEqual([two!.id, one!.id]);
    expect(list.map((notice) => notice.unread)).toEqual([true, false]);
  });

  it("sends the example orders of today with their numbers, codes and customer", () => {
    const payload = exampleOrdersPayload(orders, customer.email);
    expect(payload).toHaveLength(orders.length);
    for (const [index, item] of payload.entries()) {
      const order = orders[index]!;
      expect(item.order.number).toBe(order.number);
      expect(item.order).not.toHaveProperty("deliveryCode");
      expect(item.code).toBe(order.deliveryCode);
      expect(item.customer_email).toBe(order.otherCustomer ? null : customer.email);
    }
  });

  it("creates the tables of the orders in the banco de teste", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261222000000_pedidos.sql"),
      "utf8",
    );
    for (const table of ["orders", "order_codes", "order_events", "order_messages", "notices"]) {
      expect(sql).toContain(`create table public.${table}`);
    }
    expect(sql).toContain("create sequence public.order_numbers start 1043");
    expect(sql).toContain("create function public.place_order");
    expect(sql).toContain("alter publication supabase_realtime add table");
    expect(sql).not.toMatch(/drop table|alter table .* rename/i);
  });
});

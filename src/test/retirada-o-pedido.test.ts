// Polimento 68 (seção 12, item 68): retirada na loja, o pedido. Em Preparando, "Pronto para
// buscar", sem chamar entregador; o cliente recebe o aviso; na loja, o código do pedido e
// "Retirado". A comanda sai com "RETIRADA NA LOJA"; o banco trava o resto.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { noSplit, type Cart } from "@/lib/cart";
import { sampleCatalog, setCurrentCatalog, setStorePickup } from "@/lib/catalog";
import { placeCheck } from "@/lib/order-check";
import { moveOrder, noticesFor, statusNameOf, type Order } from "@/lib/orders";
import { kitchenLines, ticketLines, ticketOf } from "@/lib/print";

const lunch = new Date(2026, 11, 22, 20, 0);
const catalog = setStorePickup(sampleCatalog, "brasa-do-bairro", true);
const cart: Cart = { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 1 } };
const customer = { name: "Marina", phone: "(11) 98888-0000" };

function pickupOrder(): Order {
  setCurrentCatalog(catalog);
  const result = placeCheck(
    {
      cart,
      notes: {},
      address: null,
      payment: { method: "pix", cashCents: null },
      split: noSplit,
      pickup: true,
    },
    catalog,
    customer,
    lunch,
  );
  if (!("order" in result)) throw new Error(result.problem);
  return { ...result.order, number: "2001", deliveryCode: "4321" };
}

afterEach(() => setCurrentCatalog(sampleCatalog));

describe("Retirada na loja: o pedido (Polimento 68)", () => {
  it("de Pronto para buscar a Retirado, com o código, sem entregador", () => {
    const placed = pickupOrder();
    const accepted = moveOrder(placed, "aceito", "loja", lunch, { minutes: 20 })!;
    const cooking = moveOrder(accepted, "preparando", "loja", lunch)!;
    const ready = moveOrder(cooking, "pronto", "loja", lunch, { called: "ninguem" })!;
    expect(statusNameOf(ready)).toBe("Pronto para buscar");
    // Nunca sai com entregador.
    expect(
      moveOrder(ready, "saiu", "loja", lunch, { courier: { name: "Rafael", phone: "1" } }),
    ).toBeNull();
    expect(
      moveOrder(ready, "saiu", "entregador", lunch, { courier: { name: "Rafael", phone: "1" } }),
    ).toBeNull();
    // O código errado não entrega; o certo, sim.
    expect(moveOrder(ready, "entregue", "loja", lunch, { code: "0000" })).toBeNull();
    const done = moveOrder(ready, "entregue", "loja", lunch, { code: "4321" })!;
    expect(done.status).toBe("entregue");
    expect(statusNameOf(done)).toBe("Retirado");
  });

  it("a entrega continua igual: Pronto não pula para Entregue", () => {
    const placed = { ...pickupOrder() };
    delete placed.pickup;
    const ready = { ...placed, status: "pronto" as const };
    expect(moveOrder(ready, "entregue", "loja", lunch, { code: "4321" })).toBeNull();
    expect(statusNameOf(ready)).toBe("Pronto para retirar");
  });

  it("o cliente recebe o aviso de que pode buscar", () => {
    const ready = { ...pickupOrder(), status: "pronto" as const, times: { pronto: "20:20" } };
    const [notice] = noticesFor(ready, "Brasa do Bairro");
    expect(notice?.title).toBe("Seu pedido está pronto");
    expect(notice?.text).toBe("Pode buscar na Brasa do Bairro. Diga o código do pedido na loja.");
    const done = { ...ready, status: "entregue" as const };
    expect(noticesFor(done, "Brasa do Bairro").map((one) => one.title)).toContain(
      "Pedido retirado",
    );
    // Na entrega, Pronto não avisa o cliente (como antes).
    const delivery = { ...ready };
    delete delivery.pickup;
    expect(noticesFor(delivery, "Brasa do Bairro")).toEqual([]);
  });

  it("a comanda diz RETIRADA NA LOJA, sem endereço nem taxa de entrega", () => {
    setCurrentCatalog(catalog);
    const ticket = ticketOf(pickupOrder(), "Brasa do Bairro");
    const text = ticketLines(ticket, 58).map((line) => line.text.trim());
    expect(text).toContain("RETIRADA NA LOJA");
    expect(text).toContain("CLIENTE");
    expect(text).not.toContain("ENTREGAR PARA");
    expect(text.some((line) => line.startsWith("Taxa de entrega"))).toBe(false);
    expect(text.join(" ")).toContain("COBRAR NA RETIRADA");
    const kitchen = kitchenLines(ticket, 58).map((line) => line.text.trim());
    expect(kitchen).toContain("RETIRADA NA LOJA");
  });

  it("o banco só deixa o pedido de retirada passar direto para Retirado", () => {
    const sql = readFileSync("supabase/migrations/20261227040000_retirada_o_pedido.sql", "utf8");
    expect(sql).toContain("('pronto', 'entregue', 'loja')");
    expect(sql).toContain("old.status = 'pronto' and new.status = 'entregue' and not pickup");
    expect(sql).toContain("pickup and new.status in ('saiu', 'chegou')");
    expect(sql).toContain("create trigger guard_pickup before update on public.orders");
    expect(sql).not.toMatch(/\bdrop\b|\brename\b|\bdelete\b/i);
  });

  it("as telas mostram a retirada", () => {
    const store = readFileSync("src/routes/painel.$slug_.pedido.$numero.tsx", "utf8");
    expect(store).toContain('pronto: { to: "entregue", name: "Retirado" }');
    expect(store).toContain('moveOrder(numero, "pronto", { called: "ninguem" })');
    const mine = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(mine).toContain('messages.pronto = "Seu pedido está pronto. Pode buscar na loja."');
    expect(mine).toContain("data-buscar-na-loja");
    const track = readFileSync("src/components/OrderTrack.tsx", "utf8");
    expect(track).toContain('["Aceito", "Preparando", "Pronto", "Retirado"]');
    const admin = readFileSync("src/routes/admin.pedidos_.$numero.tsx", "utf8");
    expect(admin).toContain('order.pickup ? "Retirada na loja" : "Entregar em"');
  });
});

// Polimento 67 (seção 12, item 67): retirada na loja. A loja liga "Aceito retirada"; na
// sacola, o cliente escolhe Entrega ou Retirar na loja; retirando, não paga entrega e não
// precisa de endereço. O servidor refaz o preço com a entrega zero.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { cartTotals, noSplit, PICKUP, picksUp, type Cart } from "@/lib/cart";
import { sampleCatalog, setCurrentCatalog, setStorePickup } from "@/lib/catalog";
import { storeOfRow, storeRow } from "@/lib/catalog-db";
import { placeCheck, placeProblemText, type PlaceInput } from "@/lib/order-check";
import { PICKUP_ADDRESS } from "@/lib/orders";
import { sampleAddresses } from "@/lib/sample-data";

const address = sampleAddresses[0]!;
const customer = { name: "Marina", phone: "(11) 98888-0000" };
const cart: Cart = { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 2 } };
const lunch = new Date(2026, 11, 22, 20, 0);
const withPickup = setStorePickup(sampleCatalog, "brasa-do-bairro", true);
const input = (over: Partial<PlaceInput> = {}): PlaceInput => ({
  cart,
  notes: {},
  address,
  payment: { method: "pix", cashCents: null },
  split: noSplit,
  ...over,
});

afterEach(() => setCurrentCatalog(sampleCatalog));

describe("Retirada na loja (Polimento 67)", () => {
  it("começa desligada em todas as lojas", () => {
    expect(sampleCatalog.stores.every((store) => store.pickup !== true)).toBe(true);
    const sql = readFileSync("supabase/migrations/20261227030000_retirada_na_loja.sql", "utf8");
    expect(sql).toContain("add column if not exists pickup boolean not null default false");
    expect(sql).not.toMatch(/\bdrop\b|\brename\b|\bdelete\b/i);
  });

  it("só conta onde a loja aceita retirada", () => {
    const store = withPickup.stores.find((one) => one.slug === "brasa-do-bairro");
    expect(picksUp(store, true)).toBe(true);
    expect(picksUp(store, false)).toBe(false);
    expect(picksUp({ pickup: false }, true)).toBe(false);
    expect(picksUp(undefined, true)).toBe(false);
  });

  it("retirando, a entrega é zero e o total é só dos itens", () => {
    setCurrentCatalog(withPickup);
    const delivered = cartTotals(cart, address.district);
    const pickedUp = cartTotals(cart, PICKUP);
    expect(delivered.deliveryCents).toBeGreaterThan(0);
    expect(pickedUp.deliveryCents).toBe(0);
    expect(pickedUp.totalCents).toBe(pickedUp.itemsCents);
    // A parte da Zupt continua sendo sobre os itens.
    expect(pickedUp.zuptCents).toBe(delivered.zuptCents);
  });

  it("numa loja que não aceita, a retirada não tira a entrega", () => {
    setCurrentCatalog(sampleCatalog);
    expect(cartTotals(cart, PICKUP).deliveryCents).toBe(cartTotals(cart, null).deliveryCents);
  });

  it("o pedido de retirada vai sem endereço e com a entrega zero", () => {
    setCurrentCatalog(withPickup);
    const result = placeCheck(input({ address: null, pickup: true }), withPickup, customer, lunch);
    expect("order" in result).toBe(true);
    if (!("order" in result)) return;
    expect(result.order.pickup).toBe(true);
    expect(result.order.place).toBeUndefined();
    expect(result.order.address).toBe(PICKUP_ADDRESS);
    expect(result.order.deliveryCents).toBe(0);
    expect(result.order.totalCents).toBe(result.order.itemsCents);
  });

  it("o servidor recusa a retirada onde a loja não aceita, e a entrega sem endereço", () => {
    setCurrentCatalog(sampleCatalog);
    expect(
      placeCheck(input({ address: null, pickup: true }), sampleCatalog, customer, lunch),
    ).toEqual({ problem: "retirada" });
    expect(placeCheck(input({ address: null }), sampleCatalog, customer, lunch)).toEqual({
      problem: "endereco",
    });
    expect(placeProblemText.retirada).toBe(
      "Esta loja não está aceitando retirada agora. Escolha a entrega.",
    );
  });

  it("a entrega continua igual quando o cliente não escolhe retirar", () => {
    setCurrentCatalog(withPickup);
    const result = placeCheck(input(), withPickup, customer, lunch);
    expect("order" in result && result.order.pickup).toBeFalsy();
    if ("order" in result) expect(result.order.place?.district).toBe(address.district);
  });

  it("o banco guarda o Aceito retirada da loja", () => {
    const store = withPickup.stores.find((one) => one.slug === "brasa-do-bairro")!;
    expect(storeRow(store, 0).pickup).toBe(true);
    expect(storeOfRow({ ...storeRow(store, 0), pickup: false }).pickup).toBeUndefined();
    expect(storeOfRow(storeRow(store, 0)).pickup).toBe(true);
  });

  it("a função do pedido aceita a retirada sem endereço", () => {
    const fn = readFileSync("supabase/functions/pedido/index.ts", "utf8");
    expect(fn).toContain("(!pickup && !sent.addressId)");
    expect(fn).toContain("address: pickup ? null : (address.data as Address)");
  });

  it("a sacola mostra Entrega ou Retirar na loja e o Painel o Aceito retirada", () => {
    const bag = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(bag).toContain('aria-label="Como receber o pedido"');
    expect(bag).toContain('{ on: true, label: "Retirar na loja" }');
    expect(bag).toContain("data-retirada-na-loja");
    const panel = readFileSync("src/routes/painel.$slug_.dados.tsx", "utf8");
    expect(panel).toContain('label="Aceito retirada"');
  });
});

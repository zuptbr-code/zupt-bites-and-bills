import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { arrivalNumbers } from "@/lib/new-order-sound";
import { arrivalToSee, arrivedNow, canSayArrived, type Order } from "@/lib/orders";

// Polimento 72: Cheguei na loja. O cliente avisa; a loja vê e toca "Vi, já vou entregar".
const customer = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
const store = readFileSync("src/routes/painel.$slug_.pedido.$numero.tsx", "utf8");
const list = readFileSync("src/routes/painel.$slug.tsx", "utf8");
const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
const sound = readFileSync("src/components/useNewOrderSound.ts", "utf8");
const migration = readFileSync("supabase/migrations/20261227050000_cheguei_na_loja.sql", "utf8")
  .split("\n")
  .filter((line) => !line.startsWith("--"))
  .join("\n");

type Part = Pick<
  Order,
  "number" | "storeSlug" | "status" | "pickup" | "arrivedAt" | "arrivalSeenAt"
>;
const pickup = (extra: Partial<Part> = {}): Part => ({
  number: "1",
  storeSlug: "brasa-do-bairro",
  status: "preparando",
  pickup: true,
  ...extra,
});

describe("Polimento 72: as regras do Cheguei", () => {
  it("só na retirada, uma vez, enquanto o pedido está na loja", () => {
    expect(canSayArrived(pickup())).toBe(true);
    expect(canSayArrived(pickup({ status: "aceito" }))).toBe(true);
    expect(canSayArrived(pickup({ status: "pronto" }))).toBe(true);
    expect(canSayArrived(pickup({ status: "aguardando" }))).toBe(false);
    expect(canSayArrived(pickup({ status: "entregue" }))).toBe(false);
    expect(canSayArrived(pickup({ status: "cancelado" }))).toBe(false);
    expect(canSayArrived(pickup({ arrivedAt: "19:40" }))).toBe(false);
    const { pickup: _, ...delivery } = pickup({ status: "pronto" });
    expect(canSayArrived(delivery)).toBe(false);
  });

  it("a loja vê até tocar em Vi, já vou entregar", () => {
    expect(arrivalToSee(pickup())).toBe(false);
    expect(arrivalToSee(pickup({ arrivedAt: "19:40" }))).toBe(true);
    expect(arrivalToSee(pickup({ arrivedAt: "19:40", arrivalSeenAt: "19:41" }))).toBe(false);
    expect(arrivedNow(pickup({ arrivedAt: "19:40", arrivalSeenAt: "19:41" }))).toBe(true);
    expect(arrivedNow(pickup({ arrivedAt: "19:40", status: "entregue" }))).toBe(false);
  });

  it("o som toca pelos clientes que chegaram e a loja não viu, só da loja", () => {
    const orders = [
      pickup({ number: "1", arrivedAt: "19:40" }),
      pickup({ number: "2", arrivedAt: "19:40", arrivalSeenAt: "19:41" }),
      pickup({ number: "3" }),
      pickup({ number: "4", arrivedAt: "19:40", storeSlug: "cantina-da-nona" }),
    ];
    expect(arrivalNumbers(orders, "brasa-do-bairro")).toEqual(["1"]);
    expect(sound).toContain("(soundOn && unlocked && arrivals.length > 0)");
  });
});

describe("Polimento 72: as telas", () => {
  it("o cliente tem o Cheguei e vê o que a loja fez", () => {
    expect(customer).toMatch(/\{canSayArrived\(order\) && \(\s*<button[\s\S]*?data-cheguei=""/);
    expect(customer).toContain("onClick={() => sayArrived(numero)}");
    expect(customer).toContain("A loja viu que você chegou.");
    expect(customer).toContain("Você avisou a loja às {order.arrivedAt}.");
  });

  it("a loja vê O cliente chegou, com a hora, e o Vi, já vou entregar", () => {
    expect(store).toMatch(/\{arrivedNow\(order\) && \(\s*<section\s+data-cliente-chegou=""/);
    expect(store).toContain("O cliente chegou");
    expect(store).toContain("onClick={() => seeArrival(numero)}");
    expect(store).toContain("Vi, já vou entregar");
    expect(list).toContain('{order.arrivalSeenAt ? "Cliente na loja" : "O cliente chegou"}');
    // 7.302: the text comes from readyChipText ("Esperando o cliente" when picking up).
    expect(list).toContain("{readyChipText(order)}");
  });

  it("cada lado usa a sua função do banco, e o save_order não muda", () => {
    expect(provider).toContain("pickupArrivedDb(orderNumber)");
    expect(provider).toContain("pickupArrivalSeenDb(orderNumber)");
    expect(migration).toContain(
      "create or replace function public.pickup_arrived(p_number integer)",
    );
    expect(migration).toContain(
      "create or replace function public.pickup_arrival_seen(p_number integer)",
    );
    expect(migration).not.toMatch(/save_order|\bdrop\b|\brename\b|\bdelete\b/i);
    expect(migration).toMatch(
      /revoke all on function public\.pickup_arrived\(integer\) from public, anon;/,
    );
    expect(migration).toContain("'A loja viu que você chegou'");
  });
});

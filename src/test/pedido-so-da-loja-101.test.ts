// Etapa 101 do plano final (U3, parte 1): a função do pedido lê só a loja do pedido e os itens
// dela, em partes. A conta do preço e as recusas continuam as mesmas.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { noSplit, type Cart } from "@/lib/cart";
import { sampleCatalog, setCurrentCatalog, type Catalog } from "@/lib/catalog";
import { MAX_PAGES, readAllPages } from "@/lib/db-pages";
import { placeCheck, type PlaceInput } from "@/lib/order-check";
import { sampleAddresses } from "@/lib/sample-data";

/** A banco that gives at most `max` rows per reading, like the Supabase (1.000). */
function fakeBanco(total: number, max = 1000) {
  const rows = Array.from({ length: total }, (_, i) => i);
  const asked: [number, number][] = [];
  const read = async (from: number, to: number) => {
    asked.push([from, to]);
    return { data: rows.slice(from, Math.min(to + 1, from + max)), error: null };
  };
  return { rows, asked, read };
}

describe("Etapa 101: ler em partes", () => {
  it("lê mais de 1.000 linhas, todas e em ordem", async () => {
    const banco = fakeBanco(2500);
    const got = await readAllPages(banco.read);
    expect(got.error).toBeNull();
    expect(got.data).toEqual(banco.rows);
    expect(banco.asked).toEqual([
      [0, 999],
      [1000, 1999],
      [2000, 2999],
      [2500, 3499],
    ]);
  });

  it("um banco que dá menos linhas que o pedido ainda dá todas", async () => {
    const banco = fakeBanco(1200, 500);
    expect((await readAllPages(banco.read)).data).toEqual(banco.rows);
  });

  it("lista vazia e lista pequena", async () => {
    expect((await readAllPages(fakeBanco(0).read)).data).toEqual([]);
    expect((await readAllPages(fakeBanco(33).read)).data).toHaveLength(33);
  });

  it("um erro no meio dá o erro e nenhuma linha", async () => {
    let calls = 0;
    const got = await readAllPages(async (from, to) => {
      calls++;
      if (calls === 2) return { data: null, error: { message: "sem internet" } };
      return { data: Array.from({ length: to - from + 1 }, (_, i) => from + i), error: null };
    });
    expect(got).toEqual({ data: null, error: { message: "sem internet" } });
  });

  it("nunca lê sem fim", async () => {
    let calls = 0;
    const got = await readAllPages(async () => {
      calls++;
      return { data: [1], error: null };
    });
    expect(got.data).toBeNull();
    expect(calls).toBe(MAX_PAGES);
  });
});

describe("Etapa 101: o pedido com só a loja do pedido", () => {
  afterEach(() => setCurrentCatalog(sampleCatalog));

  const address = sampleAddresses[0]!;
  const customer = { name: "Marina", phone: "(11) 98888-0000" };
  const input = (cart: Cart): PlaceInput => ({
    cart,
    notes: {},
    address,
    payment: { method: "pix", cashCents: null },
    split: noSplit,
  });
  const onlyStore = (slug: string): Catalog => ({
    ...sampleCatalog,
    stores: sampleCatalog.stores.filter((store) => store.slug === slug),
    items: sampleCatalog.items.filter((item) => item.storeSlug === slug),
  });
  const check = (catalog: Catalog, cart: Cart, now: Date) => {
    setCurrentCatalog(catalog);
    return placeCheck(input(cart), catalog, customer, now);
  };
  const lunch = new Date(2026, 11, 22, 12, 0);

  it("dá o mesmo pedido, centavo por centavo, para cada loja de exemplo", () => {
    for (const store of sampleCatalog.stores) {
      const item = sampleCatalog.items.find(
        (one) => one.storeSlug === store.slug && !one.options?.length && !one.weightStep,
      );
      if (!item) continue;
      const cart: Cart = { storeSlug: store.slug, items: { [item.id]: 3 } };
      expect(check(onlyStore(store.slug), cart, lunch)).toEqual(check(sampleCatalog, cart, lunch));
    }
  });

  it("dá as mesmas recusas", () => {
    const cart: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } };
    const night = new Date(2026, 11, 22, 23, 30);
    expect(check(onlyStore("cantina-da-nona"), cart, night)).toEqual({ problem: "loja-fechada" });
    expect(check(sampleCatalog, cart, night)).toEqual({ problem: "loja-fechada" });
    const empty: Cart = { storeSlug: "cantina-da-nona", items: {} };
    expect(check(onlyStore("cantina-da-nona"), empty, lunch)).toEqual({ problem: "sacola-vazia" });
  });

  it("uma sacola adulterada, com item de outra loja, continua recusada ou sem o item de fora", () => {
    // O app nunca monta essa sacola (Cart tem uma loja só). Antes a função achava o item de
    // fora em todas as lojas; agora ele não é lido.
    const gone: Cart = { storeSlug: "nao-existe", items: { "lasanha-da-casa": 1 } };
    expect(check(sampleCatalog, gone, lunch)).toEqual({ problem: "loja-nao-aprovada" });
    expect(check(onlyStore("nao-existe"), gone, lunch)).toEqual({ problem: "sacola-vazia" });
    const other = sampleCatalog.items.find((item) => item.storeSlug !== "cantina-da-nona")!;
    const mixed: Cart = {
      storeSlug: "cantina-da-nona",
      items: { "lasanha-da-casa": 1, [other.id]: 1 },
    };
    const alone: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } };
    const got = check(onlyStore("cantina-da-nona"), mixed, lunch);
    const want = check(onlyStore("cantina-da-nona"), alone, lunch);
    expect("order" in got && "order" in want).toBe(true);
    if ("order" in got && "order" in want) expect(got.order.totalCents).toBe(want.order.totalCents);
  });

  it("a função pede ao banco só a loja do pedido, a cobrança dela e os itens dela, em partes", () => {
    const fn = readFileSync("supabase/functions/pedido/index.ts", "utf8");
    expect(fn).toContain('const slug = sent.cart.storeSlug ?? "";');
    expect(fn).toContain('server.from("stores").select(STORE_COLUMNS).eq("slug", slug)');
    expect(fn).toContain('.eq("store_slug", slug)\n        .order("id")\n        .range(from, to)');
    expect(fn).toContain('.select("store_slug, billing").eq("store_slug", slug)');
    expect(fn).not.toContain('server.from("menu_items").select(ITEM_COLUMNS),');
  });
});

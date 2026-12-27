import { describe, expect, it } from "vitest";

import {
  addToCart,
  cartTotals,
  centsFromDigits,
  changeCents,
  countItems,
  emptyCart,
  formatBRL,
  itemTotalCents,
  orderTotals,
  replaceCart,
  setQuantity,
} from "@/lib/cart";
import { searchCatalog } from "@/lib/search";
import { sampleOrdersFor } from "@/lib/sample-data";
import { myOrders } from "@/lib/account";

// The example orders of 19/12/2026, 20:00 (seção 14.8).
const sampleOrders = sampleOrdersFor(new Date(2026, 11, 19, 20, 0));

// Marina's delivered orders (the customer's own, seção 14.8).
const delivered = myOrders(sampleOrders).filter((order) => order.status === "entregue");
const lastDeliveredExample = delivered[0];

const ownerCheck = replaceCart([
  { itemId: "brasa-classico", qty: 2 },
  { itemId: "batata-rustica", qty: 1 },
  { itemId: "guarana-lata", qty: 2 },
]);

describe("money rules", () => {
  it("adds items and delivery into the total", () => {
    const totals = cartTotals(ownerCheck);
    expect(formatBRL(totals.itemsCents)).toBe("R$ 86,80");
    expect(formatBRL(totals.deliveryCents)).toBe("R$ 4,90");
    expect(formatBRL(totals.totalCents)).toBe("R$ 91,70");
  });

  it("gives Zupt 8% of the items, the store the rest and the courier the delivery fee", () => {
    const totals = cartTotals(ownerCheck);
    expect(formatBRL(totals.storeCents)).toBe("R$ 79,86");
    expect(formatBRL(totals.courierCents)).toBe("R$ 4,90");
    expect(formatBRL(totals.zuptCents)).toBe("R$ 6,94");
    expect(totals.storeCents + totals.courierCents + totals.zuptCents).toBe(totals.totalCents);
  });

  it("keeps the three parts equal to the total for any quantity", () => {
    for (let qty = 1; qty <= 40; qty++) {
      const totals = cartTotals(replaceCart([{ itemId: "guarana-lata", qty }]));
      expect(totals.storeCents + totals.courierCents + totals.zuptCents).toBe(totals.totalCents);
    }
  });

  it("asks R$ 20,00 minimum at Brasa do Bairro", () => {
    const below = cartTotals(replaceCart([{ itemId: "guarana-lata", qty: 2 }]));
    expect(formatBRL(below.missingForMinimumCents)).toBe("R$ 7,00");
    expect(cartTotals(ownerCheck).missingForMinimumCents).toBe(0);
  });
});

describe("cart rules", () => {
  it("removes an item at zero and empties the cart with the last one", () => {
    const withoutBatata = setQuantity(ownerCheck, "batata-rustica", 0);
    expect(withoutBatata.items["batata-rustica"]).toBeUndefined();
    expect(countItems(withoutBatata)).toBe(4);
    const one = replaceCart([{ itemId: "brasa-duplo", qty: 1 }]);
    expect(setQuantity(one, "brasa-duplo", 0)).toEqual(emptyCart);
  });

  it("recalculates when a quantity changes", () => {
    const three = setQuantity(ownerCheck, "brasa-classico", 3);
    expect(formatBRL(cartTotals(three).totalCents)).toBe("R$ 120,60");
  });

  it("refuses an item from another store until the cart is replaced", () => {
    const result = addToCart(ownerCheck, [{ itemId: "lasanha-da-casa", qty: 1 }]);
    expect(result).toEqual({ ok: false, storeSlug: "cantina-da-nona" });
    const switched = replaceCart([{ itemId: "lasanha-da-casa", qty: 1 }]);
    expect(switched).toEqual({ storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } });
  });

  it("repeats the last order as 1 Brasa Clássico and 1 Batata rústica", () => {
    const result = addToCart(emptyCart, lastDeliveredExample?.lines ?? []);
    expect(result).toEqual({
      ok: true,
      cart: { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 1, "batata-rustica": 1 } },
    });
  });
});

describe("payment and order rules", () => {
  it("works out the change for cash: R$ 100,00 on R$ 91,70 leaves R$ 8,30", () => {
    const total = cartTotals(ownerCheck).totalCents;
    expect(formatBRL(changeCents(total, centsFromDigits("R$ 100,00")) ?? -1)).toBe("R$ 8,30");
    expect(changeCents(total, 9170)).toBe(0);
    expect(changeCents(total, 5000)).toBeNull();
  });

  it("prices the add button by quantity: 2 Brasa Clássico are R$ 57,80", () => {
    expect(formatBRL(itemTotalCents("brasa-classico", 2))).toBe("R$ 57,80");
  });

  it("matches the totals of the earlier orders", () => {
    const totals = delivered.map((order) => formatBRL(orderTotals(order.lines).totalCents));
    expect(totals).toEqual(["R$ 49,80", "R$ 39,00", "R$ 83,40"]);
    // The totals saved in every example order match the money rules.
    for (const order of sampleOrders) {
      const rules = orderTotals(order.lines);
      expect([order.itemCount, order.itemsCents, order.deliveryCents, order.totalCents]).toEqual([
        rules.count,
        rules.itemsCents,
        rules.deliveryCents,
        rules.totalCents,
      ]);
    }
  });
});

describe("search rules", () => {
  it("splits the result into stores and items", () => {
    const found = searchCatalog({ term: "brasa", filters: [] });
    expect(found.stores.map((store) => store.name)).toEqual(["Brasa do Bairro"]);
    expect(found.items.map((item) => item.name)).toEqual(["Brasa Clássico", "Brasa Duplo"]);
  });

  it("filters by time and free delivery", () => {
    const quick = searchCatalog({ term: "", filters: ["ate30"] });
    // Etapa C1: the farmácia of the examples takes 30 minutes too.
    expect(quick.stores.map((store) => store.slug)).toEqual(["brasa-do-bairro", "farmacia-saude"]);
    const free = searchCatalog({ term: "", filters: ["gratis"] });
    expect(free.stores.map((store) => store.slug)).toEqual(["cantina-da-nona"]);
    expect(searchCatalog({ term: "", filters: ["ate30", "gratis"] }).stores).toEqual([]);
  });
});

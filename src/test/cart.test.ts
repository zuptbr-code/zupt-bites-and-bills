import { describe, expect, it } from "vitest";

import {
  addToCart,
  cartTotals,
  countItems,
  emptyCart,
  formatBRL,
  replaceCart,
  setQuantity,
} from "@/lib/cart";
import { lastOrder } from "@/lib/sample-data";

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
    const result = addToCart(ownerCheck, [{ itemId: "lasanha-bolonhesa", qty: 1 }]);
    expect(result).toEqual({ ok: false, storeSlug: "cantina-da-nona" });
    const switched = replaceCart([{ itemId: "lasanha-bolonhesa", qty: 1 }]);
    expect(switched).toEqual({ storeSlug: "cantina-da-nona", items: { "lasanha-bolonhesa": 1 } });
  });

  it("repeats the last order as 1 Brasa Clássico and 1 Batata rústica", () => {
    const result = addToCart(emptyCart, lastOrder.items);
    expect(result).toEqual({
      ok: true,
      cart: { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 1, "batata-rustica": 1 } },
    });
  });
});

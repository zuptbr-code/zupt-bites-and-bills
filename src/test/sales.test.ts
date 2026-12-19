import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import type { Order } from "@/lib/orders";
import { sampleOrders } from "@/lib/sample-data";
import { formatRating, salesOf, storeRating, withRatings } from "@/lib/sales";

const rated = (number: string, stars: number): Order => {
  const order = sampleOrders.find((item) => item.number === number);
  if (!order) throw new Error(number);
  return { ...order, rating: { stars, comment: "" } };
};

describe("nota da loja", () => {
  it("keeps the example rating while nobody rated in the app", () => {
    expect(storeRating({ slug: "x", rating: "4,8", reviews: 320 }, sampleOrders)).toEqual({
      rating: "4,8",
      reviews: 320,
    });
  });

  it("averages the example reviews with the new ratings", () => {
    const store = { slug: "brasa-do-bairro", rating: "4,0", reviews: 2 };
    // (4 × 2 + 1) / 3 = 3,0
    expect(storeRating(store, [rated("1031", 1)])).toEqual({ rating: "3,0", reviews: 3 });
    // (4 × 2 + 1 + 5) / 4 = 3,5
    expect(
      storeRating(store, [rated("1031", 1), { ...rated("1042", 5), storeSlug: "brasa-do-bairro" }]),
    ).toEqual({ rating: "3,5", reviews: 4 });
  });

  it("gives a new store its first rating", () => {
    const store = { slug: "cantina-da-nona", rating: "Nova", reviews: 0 };
    expect(storeRating(store, [rated("1024", 4)])).toEqual({ rating: "4,0", reviews: 1 });
  });

  it("only counts ratings of the same store", () => {
    const shown = withRatings(sampleCatalog, [rated("1024", 1)]);
    expect(shown.stores.find((store) => store.slug === "brasa-do-bairro")).toMatchObject({
      rating: "4,8",
      reviews: 320,
    });
    // (4,9 × 214 + 1) / 215 = 4,88 → 4,9 with one more review
    expect(shown.stores.find((store) => store.slug === "cantina-da-nona")).toMatchObject({
      rating: "4,9",
      reviews: 215,
    });
    expect(formatRating(4.25)).toBe("4,3");
  });
});

describe("vendas", () => {
  it("counts only delivered orders of the store", () => {
    const sales = salesOf(sampleOrders, "brasa-do-bairro");
    // 1042 is still on its way; only 1031 was delivered.
    expect(sales.orders.map((order) => order.number)).toEqual(["1031"]);
    expect(sales.itemsCents).toBe(4490);
    expect(sales.zuptCents).toBe(359); // 8% of 44,90 = 3,592
    expect(sales.storeCents).toBe(4131);
    expect(sales.deliveryCents).toBe(490);
  });

  it("adds up several orders, newest first", () => {
    const delivered = { ...sampleOrders[0]!, number: "1050", status: "entregue" as const };
    const sales = salesOf([...sampleOrders, delivered], "brasa-do-bairro");
    expect(sales.orders.map((order) => order.number)).toEqual(["1050", "1031"]);
    expect(sales.itemsCents).toBe(8680 + 4490);
    expect(sales.zuptCents).toBe(1054); // 8% of 131,70 = 10,536
    expect(sales.storeCents).toBe(13170 - 1054);
    expect(sales.deliveryCents).toBe(980);
  });

  it("is zero for a store with no deliveries", () => {
    expect(salesOf(sampleOrders, "loja-nova")).toEqual({
      orders: [],
      itemsCents: 0,
      zuptCents: 0,
      storeCents: 0,
      deliveryCents: 0,
    });
  });
});

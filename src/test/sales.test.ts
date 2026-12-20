import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import type { Order } from "@/lib/orders";
import { sampleOrdersFor } from "@/lib/sample-data";
import { formatRating, salesOf, storeComments, storeRating, withRatings } from "@/lib/sales";
import { isPreview, previewFrom } from "@/lib/preview";
import { myOrders } from "@/lib/account";

// The example orders of 19/12/2026, 20:00 (seção 14.8).
const sampleOrders = sampleOrdersFor(new Date(2026, 11, 19, 20, 0));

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
    const store = { slug: "brasa-do-bairro", rating: "4,0", reviews: 4 };
    // (4 × 4 + 1) / 5 = 3,4
    expect(storeRating(store, [rated("1031", 1)])).toEqual({ rating: "3,4", reviews: 5 });
    // (4 × 4 + 1 + 5) / 6 = 3,67
    expect(
      storeRating(store, [rated("1031", 1), { ...rated("1042", 5), storeSlug: "brasa-do-bairro" }]),
    ).toEqual({ rating: "3,7", reviews: 6 });
  });

  it("keeps a new store 'Nova' until 5 avaliações (Etapa 30)", () => {
    const store = { slug: "cantina-da-nona", rating: "Nova", reviews: 0 };
    expect(storeRating(store, [rated("1024", 4)])).toEqual({ rating: "Nova", reviews: 1 });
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
    const sales = salesOf(myOrders(sampleOrders), "brasa-do-bairro");
    // Marina's orders: 1042 is still on its way; only 1031 was delivered.
    expect(sales.orders.map((order) => order.number)).toEqual(["1031"]);
    expect(sales.itemsCents).toBe(4490);
    expect(sales.zuptCents).toBe(359); // 8% of 44,90 = 3,592
    expect(sales.storeCents).toBe(4131);
    expect(sales.deliveryCents).toBe(490);
  });

  it("adds up several orders, newest first", () => {
    const marina = myOrders(sampleOrders);
    const delivered = { ...marina[0]!, number: "1050", status: "entregue" as const };
    const sales = salesOf([...marina, delivered], "brasa-do-bairro");
    expect(sales.orders.map((order) => order.number)).toEqual(["1050", "1031"]);
    expect(sales.itemsCents).toBe(8680 + 4490);
    // Each order's 8%, summed (seção 14.8): 6,94 (of 86,80) + 3,59 (of 44,90).
    expect(sales.zuptCents).toBe(694 + 359);
    expect(sales.storeCents).toBe(13170 - 1053);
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

describe("avaliações em Sobre a loja (tela 33)", () => {
  it("sem comentário no app: lista vazia", () => {
    expect(storeComments(sampleOrders, "brasa-do-bairro")).toEqual([]);
    expect(storeComments([rated("1031", 5)], "brasa-do-bairro")).toEqual([]);
  });

  it("mostra estrelas, primeiro nome, data e comentário, do mais novo ao mais antigo", () => {
    const one = { ...rated("1031", 5), rating: { stars: 5, comment: " Chegou quentinho " } };
    const two = {
      ...rated("1042", 3),
      storeSlug: one.storeSlug,
      rating: { stars: 3, comment: "Demorou um pouco" },
    };
    const found = storeComments([one, two], one.storeSlug);
    expect(found.map((item) => item.number)).toEqual(["1042", "1031"]);
    expect(found[1]).toEqual({
      number: "1031",
      stars: 5,
      name: one.customer?.name.split(" ")[0],
      date: one.date,
      comment: "Chegou quentinho",
    });
    expect(storeComments([two], "cantina-da-nona")).toEqual([]);
  });

  it("sem o nome de quem pediu, aparece Cliente", () => {
    const order = { ...rated("1031", 4), rating: { stars: 4, comment: "Bom" } };
    delete order.customer;
    expect(storeComments([order], order.storeSlug)[0]?.name).toBe("Cliente");
  });
});

describe("prévia (seção 8)", () => {
  it("só o painel da loja abre a prévia nesta etapa", () => {
    expect(isPreview("painel")).toBe(true);
    expect(isPreview(undefined)).toBe(false);
    expect(isPreview("outra")).toBe(false);
  });

  it("o Painel da Zupt também abre a prévia e o Voltar sabe de onde veio (Etapa 12)", () => {
    expect(previewFrom("zupt")).toBe("zupt");
    expect(previewFrom("painel")).toBe("painel");
    expect(previewFrom("outra")).toBeNull();
    expect(isPreview("zupt")).toBe(true);
  });
});

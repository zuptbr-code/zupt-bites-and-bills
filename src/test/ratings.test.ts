import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import type { Order } from "@/lib/orders";
import {
  PICK_PROBLEM,
  WRITE_REASON,
  buttonsFor,
  canRate,
  courierButtons,
  courierRating,
  courierTagCounts,
  foodStoreButtons,
  keptTags,
  lastRateDay,
  rateOrder,
  rateTimeOver,
  ratingEntries,
  ratingError,
  ratingOf,
  ratingsIn,
  removeRating,
  removeReasonText,
  restoreRating,
  shopButtons,
  shownButtons,
  storeByCourierButtons,
  toggleTag,
  visibleRating,
} from "@/lib/ratings";
import { storeComments, storeRating, withRatings } from "@/lib/sales";
import { sampleOrdersFor } from "@/lib/sample-data";

// The example orders of 19/12/2026, 20:00 (seção 14.8).
const now = new Date(2026, 11, 19, 20, 0);
const sampleOrders = sampleOrdersFor(now);
const orderOf = (number: string): Order => {
  const order = sampleOrders.find((item) => item.number === number);
  if (!order) throw new Error(number);
  return order;
};
const rafael = "(35) 99812-3401";

describe("botões das avaliações", () => {
  it("gives each kind its buttons (seção 15.8)", () => {
    expect(buttonsFor("cliente-entregador")).toBe(courierButtons);
    expect(buttonsFor("loja-entregador")).toBe(courierButtons);
    expect(buttonsFor("entregador-loja")).toBe(storeByCourierButtons);
    expect(buttonsFor("cliente-loja", { category: "comida" })).toBe(foodStoreButtons);
    expect(buttonsFor("cliente-loja", { category: "mercado" })).toBe(shopButtons);
    expect(buttonsFor("cliente-loja", { category: "farmacia" })).toBe(shopButtons);
    expect(buttonsFor("cliente-loja", { category: "pet" })).toBe(shopButtons);
    expect(courierButtons).toEqual({
      good: ["Rápido", "Educado", "Cuidadoso com o pedido"],
      bad: ["Atrasou", "Pedido amassado", "Foi grosso"],
    });
    expect(storeByCourierButtons.bad).toEqual([
      "Demorou para ficar pronto",
      "Mal embalado",
      "Fui mal atendido",
    ]);
  });

  it("shows only the problems with 1 or 2 stars and all with 3 to 5", () => {
    expect(shownButtons(courierButtons, 0)).toEqual([]);
    expect(shownButtons(courierButtons, 1)).toEqual(courierButtons.bad);
    expect(shownButtons(courierButtons, 2)).toEqual(courierButtons.bad);
    expect(shownButtons(courierButtons, 3)).toHaveLength(6);
    expect(shownButtons(courierButtons, 5)).toHaveLength(6);
  });

  it("drops the good buttons when the rating goes low", () => {
    const tags = toggleTag(toggleTag([], "Rápido"), "Atrasou");
    expect(tags).toEqual(["Rápido", "Atrasou"]);
    expect(keptTags(tags, courierButtons, 2)).toEqual(["Atrasou"]);
    expect(toggleTag(tags, "Rápido")).toEqual(["Atrasou"]);
  });

  it("asks for a problem on a low rating", () => {
    expect(ratingError({ stars: 2, tags: [] }, courierButtons)).toBe(PICK_PROBLEM);
    expect(ratingError({ stars: 1, tags: ["Rápido"] }, courierButtons)).toBe(PICK_PROBLEM);
    expect(ratingError({ stars: 1, tags: ["Foi grosso"] }, courierButtons)).toBeNull();
    expect(ratingError({ stars: 3, tags: [] }, courierButtons)).toBeNull();
    expect(PICK_PROBLEM).toBe("Escolha o que deu errado.");
  });
});

describe("prazo e quem avalia", () => {
  it("lets rate up to 7 days after the day of the delivery", () => {
    // 1031 was delivered 7 days ago: today is the last day.
    const order = orderOf("1031");
    expect(lastRateDay(order)).toBe("2026-12-19");
    expect(canRate(order, "cliente-loja", now)).toBe(true);
    expect(canRate(order, "cliente-loja", new Date(2026, 11, 20, 0, 5))).toBe(false);
    expect(rateTimeOver(order, new Date(2026, 11, 20, 0, 5))).toBe(true);
    // 1024 was 11 days ago.
    expect(canRate(orderOf("1024"), "cliente-loja", now)).toBe(false);
    expect(rateTimeOver(orderOf("1024"), now)).toBe(true);
  });

  it("only rates delivered orders, and the courier only with a courier", () => {
    expect(canRate(orderOf("1042"), "cliente-loja", now)).toBe(false);
    expect(rateTimeOver(orderOf("1042"), now)).toBe(false);
    const noCourier = { ...orderOf("1031"), courier: null };
    expect(canRate(noCourier, "cliente-loja", now)).toBe(true);
    expect(canRate(noCourier, "cliente-entregador", now)).toBe(false);
    expect(canRate(noCourier, "loja-entregador", now)).toBe(false);
    expect(canRate(noCourier, "entregador-loja", now)).toBe(false);
  });

  it("sends the store's and the courier's ratings at once, one time each", () => {
    const order = orderOf("1031");
    const rated = rateOrder(
      order,
      {
        "cliente-loja": { stars: 5, tags: ["Comida boa"], comment: "  Muito bom!  " },
        "cliente-entregador": { stars: 4, tags: ["Rápido"], comment: "ignorado" },
      },
      now,
      { category: "comida" },
    );
    expect(rated?.rating).toEqual({
      stars: 5,
      comment: "Muito bom!",
      tags: ["Comida boa"],
      day: "2026-12-19",
    });
    expect(rated?.ratings?.["cliente-entregador"]).toEqual({
      stars: 4,
      comment: "",
      tags: ["Rápido"],
      day: "2026-12-19",
    });
    if (!rated) throw new Error("rated");
    expect(canRate(rated, "cliente-loja", now)).toBe(false);
    expect(rateOrder(rated, { "cliente-loja": { stars: 1, tags: ["Veio frio"] } }, now)).toBeNull();
    // The store and the courier still have their own.
    const byStore = rateOrder(rated, { "loja-entregador": { stars: 5, tags: [] } }, now);
    const byCourier = byStore
      ? rateOrder(byStore, { "entregador-loja": { stars: 2, tags: ["Mal embalado"] } }, now)
      : null;
    expect(byCourier?.ratings?.["loja-entregador"]?.stars).toBe(5);
    expect(byCourier?.ratings?.["entregador-loja"]?.tags).toEqual(["Mal embalado"]);
    expect(byCourier?.rating?.stars).toBe(5);
  });

  it("does not send a rating that is not right", () => {
    const order = orderOf("1031");
    expect(rateOrder(order, {}, now)).toBeNull();
    expect(rateOrder(order, { "cliente-loja": { stars: 0, tags: [] } }, now)).toBeNull();
    expect(rateOrder(order, { "cliente-loja": { stars: 6, tags: [] } }, now)).toBeNull();
    expect(rateOrder(order, { "cliente-loja": { stars: 2, tags: [] } }, now)).toBeNull();
    // A button of another list does not count.
    expect(
      rateOrder(order, { "cliente-loja": { stars: 2, tags: ["Foi grosso"] } }, now, {
        category: "comida",
      }),
    ).toBeNull();
    // Good buttons sent with a low rating are dropped.
    const low = rateOrder(
      order,
      { "cliente-loja": { stars: 2, tags: ["Comida boa", "Veio frio"] } },
      now,
      { category: "comida" },
    );
    expect(low?.rating?.tags).toEqual(["Veio frio"]);
    // One bad rating in the pair stops both.
    expect(
      rateOrder(
        order,
        {
          "cliente-loja": { stars: 5, tags: [] },
          "cliente-entregador": { stars: 1, tags: [] },
        },
        now,
      ),
    ).toBeNull();
  });
});

describe("tirar avaliação", () => {
  const rated = rateOrder(
    orderOf("1031"),
    {
      "cliente-loja": { stars: 1, tags: ["Veio frio"], comment: "Horrível" },
      "cliente-entregador": { stars: 1, tags: ["Foi grosso"] },
    },
    now,
    { category: "comida" },
  ) as Order;

  it("needs the text for Outro motivo", () => {
    expect(removeReasonText("Ofensiva", "")).toEqual({ reason: "Ofensiva", error: null });
    expect(removeReasonText("Outro motivo", "  ")).toEqual({ reason: "", error: WRITE_REASON });
    expect(removeReasonText("Outro motivo", " Spam ")).toEqual({ reason: "Spam", error: null });
  });

  it("takes the rating out of the ratings and gives it back", () => {
    const removed = removeRating(rated, "cliente-loja", "Ofensiva");
    expect(removed?.rating?.removed).toBe("Ofensiva");
    if (!removed) throw new Error("removed");
    expect(visibleRating(removed, "cliente-loja")).toBeNull();
    expect(ratingOf(removed, "cliente-loja")?.stars).toBe(1);
    expect(removeRating(removed, "cliente-loja", "Ofensiva")).toBeNull();
    expect(removeRating(rated, "loja-entregador", "Ofensiva")).toBeNull();
    expect(removeRating(rated, "cliente-loja", " ")).toBeNull();
    // It leaves Sobre a loja and the store's rating.
    expect(storeComments([removed], removed.storeSlug)).toEqual([]);
    const store = { slug: removed.storeSlug, rating: "4,0", reviews: 9 };
    expect(storeRating(store, [removed])).toEqual({ rating: "4,0", reviews: 9 });
    expect(withRatings(sampleCatalog, [removed])).toBe(sampleCatalog);
    const back = restoreRating(removed, "cliente-loja");
    expect(back?.rating).toEqual(rated.rating);
    expect(restoreRating(rated, "cliente-loja")).toBeNull();
  });

  it("takes a courier rating out of his rating and counts", () => {
    const removed = removeRating(rated, "cliente-entregador", "Não tem a ver com o pedido");
    if (!removed) throw new Error("removed");
    expect(courierRating([removed], rafael)).toEqual({ rating: "4,9", reviews: 48 });
    expect(courierTagCounts([removed], rafael).find((item) => item.tag === "Foi grosso")).toEqual({
      tag: "Foi grosso",
      count: 0,
    });
  });
});

describe("nota do entregador", () => {
  it("averages the example rating with the customers' and the stores'", () => {
    expect(courierRating(sampleOrders, rafael)).toEqual({ rating: "4,9", reviews: 48 });
    const one = rateOrder(
      orderOf("1031"),
      {
        "cliente-entregador": { stars: 1, tags: ["Atrasou"] },
        "loja-entregador": { stars: 3, tags: ["Atrasou", "Educado"] },
      },
      now,
    ) as Order;
    // (4,9 × 48 + 1 + 3) / 50 = 4,78
    expect(courierRating([one], rafael)).toEqual({ rating: "4,8", reviews: 50 });
    // The courier's rating of the store does not count for him.
    expect(courierTagCounts([one], rafael)).toEqual([
      { tag: "Rápido", count: 0 },
      { tag: "Educado", count: 1 },
      { tag: "Cuidadoso com o pedido", count: 0 },
      { tag: "Atrasou", count: 2 },
      { tag: "Pedido amassado", count: 0 },
      { tag: "Foi grosso", count: 0 },
    ]);
  });

  it("shows the rating only from 5 avaliações", () => {
    const julia = "(35) 99734-2210";
    expect(courierRating(sampleOrders, julia)).toEqual({ rating: null, reviews: 0 });
    const base = { ...orderOf("1031"), courier: { name: "Júlia", phone: julia } };
    const ratedBy = (number: string) =>
      rateOrder({ ...base, number }, { "loja-entregador": { stars: 4, tags: [] } }, now) as Order;
    const four = ["1", "2", "3", "4"].map(ratedBy);
    expect(courierRating(four, julia)).toEqual({ rating: null, reviews: 4 });
    expect(courierRating([...four, ratedBy("5")], julia)).toEqual({ rating: "4,0", reviews: 5 });
  });

  it("keeps the store's rating 'Nova' below 5 avaliações", () => {
    const store = { slug: "brasa-do-bairro", rating: "Nova", reviews: 0 };
    const order = { ...orderOf("1031"), rating: { stars: 4, comment: "" } };
    expect(storeRating(store, [order])).toEqual({ rating: "Nova", reviews: 1 });
    const five = ["1", "2", "3", "4", "5"].map((number) => ({ ...order, number }));
    expect(storeRating(store, five)).toEqual({ rating: "4,0", reviews: 5 });
  });
});

describe("avaliações do dono", () => {
  it("lists every rating with who rated and who was rated, and filters them", () => {
    expect(ratingEntries(sampleOrders, sampleCatalog)).toEqual([]);
    const rated = rateOrder(
      orderOf("1031"),
      {
        "cliente-loja": { stars: 5, tags: [], comment: "Bom" },
        "cliente-entregador": { stars: 2, tags: ["Atrasou"] },
        "loja-entregador": { stars: 4, tags: [] },
        "entregador-loja": { stars: 3, tags: [] },
      },
      now,
    ) as Order;
    const removed = removeRating(rated, "entregador-loja", "Ofensiva") as Order;
    // An order saved before Etapa 30: its old rating is the store's, with no buttons.
    const old = { ...orderOf("1024"), rating: { stars: 1, comment: "" } };
    const entries = ratingEntries([removed, old], sampleCatalog);
    expect(entries.map((entry) => [entry.kind, entry.rater, entry.rated, entry.stars])).toEqual([
      ["cliente-loja", "Marina", "Brasa do Bairro", 5],
      ["cliente-entregador", "Marina", "Rafael", 2],
      ["loja-entregador", "Brasa do Bairro", "Rafael", 4],
      ["entregador-loja", "Rafael", "Brasa do Bairro", 3],
      ["cliente-loja", "Marina", "Cantina da Nona", 1],
    ]);
    expect(entries[0]?.date).toBe("19 de dezembro");
    expect(entries[3]?.removed).toBe("Ofensiva");
    expect(entries[4]).toMatchObject({ tags: [], date: old.date, removed: null });
    expect(ratingsIn(entries, "todas")).toHaveLength(5);
    expect(ratingsIn(entries, "lojas")).toHaveLength(3);
    expect(ratingsIn(entries, "entregadores")).toHaveLength(2);
    expect(ratingsIn(entries, "baixas")).toHaveLength(2);
    expect(ratingsIn(entries, "tiradas")).toHaveLength(1);
  });
});

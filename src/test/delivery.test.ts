import { describe, expect, it } from "vitest";

import {
  addFriend,
  cartTotals,
  noSplit,
  replaceCart,
  setFriendUnits,
  splitShares,
} from "@/lib/cart";
import {
  checkDistrictFees,
  checkStoreDelivery,
  couriersOf,
  deliveryFor,
  districtFeeFor,
  getStore,
  sameDistrict,
  sampleCatalog,
  saveStore,
  storeFormOf,
} from "@/lib/catalog";
import { newOrder } from "@/lib/orders";
import { searchCatalog } from "@/lib/search";

// Etapa 41 (seção 16.15): Brasa do Bairro cobra R$ 4,90, R$ 6,90 em Santa Dorotéia
// e R$ 7,90 em São Geraldo (exemplo).
const brasa = getStore("brasa-do-bairro")!;
const bag = replaceCart([
  { itemId: "brasa-classico", qty: 2 },
  { itemId: "guarana-lata", qty: 1 },
]);

describe("taxa de entrega por bairro (Etapa 41)", () => {
  it("compara o bairro sem acento, maiúscula ou espaço a mais", () => {
    expect(sameDistrict("São Geraldo", "  sao   GERALDO ")).toBe(true);
    expect(sameDistrict("Centro", "Jardim Novo")).toBe(false);
    expect(sameDistrict("", "")).toBe(false);
  });

  it("o bairro com taxa própria paga a dele; os outros pagam a da loja", () => {
    expect(deliveryFor(brasa, "São Geraldo")).toBe(790);
    expect(deliveryFor(brasa, "santa doroteia")).toBe(690);
    expect(deliveryFor(brasa, "Centro")).toBe(490);
    expect(deliveryFor(brasa, null)).toBe(490);
    expect(districtFeeFor(brasa, "Centro")).toBeUndefined();
    expect(deliveryFor(getStore("cantina-da-nona")!, "São Geraldo")).toBe(
      getStore("cantina-da-nona")!.deliveryCents,
    );
  });

  it("a sacola soma a taxa do bairro do endereço", () => {
    expect(cartTotals(bag).deliveryCents).toBe(490);
    const far = cartTotals(bag, "São Geraldo");
    expect(far.deliveryCents).toBe(790);
    expect(far.totalCents).toBe(cartTotals(bag).totalCents + 300);
  });

  it("a conta rachada divide a taxa do bairro", () => {
    const split = setFriendUnits(
      addFriend(noSplit, "João", "joao"),
      bag,
      "brasa-classico",
      "joao",
      1,
    );
    const shares = splitShares(bag, split, "São Geraldo");
    const sum = shares.people.reduce((total, person) => total + person.totalCents, 0);
    expect(sum).toBe(cartTotals(bag, "São Geraldo").totalCents);
    expect(shares.people.map((person) => person.deliveryCents)).toEqual([395, 395]);
  });

  it("o pedido guarda a taxa do bairro do endereço escolhido", () => {
    const order = (district: string) =>
      newOrder({
        number: "1050",
        cart: bag,
        notes: {},
        address: "Rua A, 10",
        place: {
          street: "Rua A",
          number: "10",
          complement: "",
          district,
          city: "Pouso Alegre",
          reference: "",
        },
        payment: { method: "pix", cashCents: null },
        now: new Date(2026, 11, 19, 20, 0),
        code: "0457",
      })!;
    expect(order("São Geraldo").deliveryCents).toBe(790);
    expect(order("Centro").deliveryCents).toBe(490);
  });

  it("o filtro Entrega grátis olha a taxa do bairro", () => {
    const withFree = (district: string | null) =>
      searchCatalog({ term: "", filters: ["gratis"], district }).stores.map((store) => store.slug);
    const free = withFree(null);
    expect(free.every((slug) => deliveryFor(getStore(slug)!, null) === 0)).toBe(true);
    // A Brasa nunca é grátis: nem no Centro nem em São Geraldo.
    expect(withFree(null)).not.toContain("brasa-do-bairro");
    expect(withFree("São Geraldo")).not.toContain("brasa-do-bairro");
  });

  it("confere os bairros antes de salvar", () => {
    expect(checkDistrictFees([])).toBeNull();
    expect(checkDistrictFees([{ district: " ", fee: "500" }])).toBe(
      "Digite o nome de cada bairro.",
    );
    expect(checkDistrictFees([{ district: "Centro", fee: "" }])).toBe(
      "Digite uma taxa maior que zero para cada bairro.",
    );
    expect(
      checkDistrictFees([
        { district: "São Geraldo", fee: "500" },
        { district: "sao geraldo", fee: "600" },
      ]),
    ).toBe("O bairro sao geraldo está duas vezes.");
    const form = { ...storeFormOf(brasa), districtFees: [{ district: "", fee: "500" }] };
    expect(checkStoreDelivery(form).districtFees).toBe("Digite o nome de cada bairro.");
  });

  it("salva, troca e tira os bairros da loja", () => {
    const couriers = couriersOf("brasa-do-bairro");
    const form = storeFormOf(brasa);
    expect(form.districtFees).toEqual([
      { district: "Santa Dorotéia", fee: "690" },
      { district: "São Geraldo", fee: "790" },
    ]);
    const saved = saveStore(
      sampleCatalog,
      "brasa-do-bairro",
      { ...form, districtFees: [{ district: "  Jardim   Novo ", fee: "850" }] },
      couriers,
    )!;
    const after = getStore("brasa-do-bairro", saved)!;
    expect(after.districtFees).toEqual([{ district: "Jardim Novo", cents: 850 }]);
    expect(deliveryFor(after, "jardim novo")).toBe(850);

    const removed = saveStore(saved, "brasa-do-bairro", { ...form, districtFees: [] }, couriers)!;
    expect(getStore("brasa-do-bairro", removed)!.districtFees).toBeUndefined();

    // A screen that does not ask the bairros keeps them.
    const { districtFees: _none, ...other } = form;
    const kept = saveStore(saved, "brasa-do-bairro", other, couriers)!;
    expect(getStore("brasa-do-bairro", kept)!.districtFees).toEqual(after.districtFees);

    expect(
      saveStore(
        sampleCatalog,
        "brasa-do-bairro",
        { ...form, districtFees: [{ district: "X", fee: "" }] },
        couriers,
      ),
    ).toBeNull();
  });
});

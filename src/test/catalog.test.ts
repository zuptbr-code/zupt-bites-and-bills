import { describe, expect, it } from "vitest";

import { addToCart, cartTotals, emptyCart } from "@/lib/cart";
import {
  canOrderItem,
  checkCourier,
  checkItemForm,
  checkStoreAbout,
  checkStoreDelivery,
  createStore,
  getItem,
  getStore,
  itemsOfStore,
  removeItem,
  sampleCatalog,
  saveItem,
  saveStore,
  sectionsWithItems,
  setItemAvailable,
  setStoreOpen,
  slugify,
  storeFormOf,
  visibleStores,
  type ItemForm,
  type StoreForm,
} from "@/lib/catalog";
import { searchCatalog } from "@/lib/search";

const pizzaria: StoreForm = {
  name: "Pizzaria do Zé",
  kind: "Pizza",
  category: "comida",
  minutes: "45",
  delivery: "500",
  minimum: "",
};
const calabresa: ItemForm = {
  name: "Pizza calabresa",
  description: "Molho, mussarela e calabresa",
  price: "4590",
  section: "Pizzas",
  photo: "",
  available: true,
};

describe("lojas e itens (seção 8 e F6)", () => {
  it("loja nova começa fechada, sem itens e sem aparecer para o cliente", () => {
    const made = createStore(sampleCatalog, pizzaria);
    expect(made?.slug).toBe("pizzaria-do-ze");
    const store = made && getStore(made.slug, made.catalog);
    expect(store).toMatchObject({
      open: false,
      sections: [],
      photo: "",
      minutes: 45,
      deliveryCents: 500,
      minOrderCents: 0,
    });
    expect(made && visibleStores(made.catalog).some((s) => s.slug === "pizzaria-do-ze")).toBe(
      false,
    );
  });

  it("com um item, a loja aparece; a seção nova entra na loja", () => {
    const made = createStore(sampleCatalog, pizzaria)!;
    const saved = saveItem(made.catalog, made.slug, null, calabresa)!;
    expect(visibleStores(saved.catalog).map((s) => s.slug)).toContain("pizzaria-do-ze");
    expect(getStore(made.slug, saved.catalog)?.sections).toEqual(["Pizzas"]);
    expect(getItem(saved.id, saved.catalog)).toMatchObject({ priceCents: 4590, photo: "" });
    // Fechada: aparece, mas não deixa pedir.
    expect(canOrderItem(getItem(saved.id, saved.catalog)!, saved.catalog)).toBe(false);
    const opened = setStoreOpen(saved.catalog, made.slug, true);
    expect(canOrderItem(getItem(saved.id, opened)!, opened)).toBe(true);
  });

  it("endereços não se repetem e 'nova' fica reservado", () => {
    const one = createStore(sampleCatalog, pizzaria)!;
    const two = createStore(one.catalog, pizzaria)!;
    expect(two.slug).toBe("pizzaria-do-ze-2");
    expect(createStore(sampleCatalog, { ...pizzaria, name: "Nova" })?.slug).toBe("nova-2");
    expect(slugify("Pão & Café da Vó")).toBe("pao-cafe-da-vo");
  });

  it("item pausado fica Indisponível e não pode ser pedido", () => {
    const paused = setItemAvailable(sampleCatalog, "brasa-classico", false);
    const item = getItem("brasa-classico", paused)!;
    expect(item.available).toBe(false);
    expect(canOrderItem(item, paused)).toBe(false);
    expect(itemsOfStore("brasa-do-bairro", paused)).toContainEqual(item);
  });

  it("item apagado sai das listas, mas os pedidos antigos ainda leem o nome", () => {
    const gone = removeItem(sampleCatalog, "guarana-lata");
    expect(itemsOfStore("brasa-do-bairro", gone).map((i) => i.id)).not.toContain("guarana-lata");
    expect(getItem("guarana-lata", gone)?.name).toBe("Guaraná lata");
    expect(sectionsWithItems("brasa-do-bairro", gone)).toEqual(["Burgers", "Porções"]);
  });

  it("editar item muda o preço da loja sem mudar os outros", () => {
    const saved = saveItem(sampleCatalog, "brasa-do-bairro", "brasa-classico", {
      name: "Brasa Clássico",
      description: "Novo",
      price: "3000",
      section: "Burgers",
      photo: getItem("brasa-classico")!.photo,
      available: true,
    })!;
    expect(saved.id).toBe("brasa-classico");
    expect(getItem("brasa-classico", saved.catalog)?.priceCents).toBe(3000);
    expect(getItem("brasa-classico", saved.catalog)?.alt).toBe(getItem("brasa-classico")?.alt);
    expect(saved.catalog.items).toHaveLength(sampleCatalog.items.length);
    // Outra loja não pode editar o item.
    expect(saveItem(sampleCatalog, "mercado-sol", "brasa-classico", calabresa)).toBeNull();
  });

  it("dados da loja: guarda taxa, mínimo e entregadores", () => {
    const form = { ...storeFormOf(getStore("mercado-sol")!), delivery: "", minimum: "1500" };
    const next = saveStore(sampleCatalog, "mercado-sol", form, [
      { name: " Ana ", phone: "35988887777" },
    ])!;
    expect(getStore("mercado-sol", next)).toMatchObject({ deliveryCents: 0, minOrderCents: 1500 });
    expect(next.couriers["mercado-sol"]).toEqual([{ name: "Ana", phone: "(35) 98888-7777" }]);
    expect(saveStore(sampleCatalog, "mercado-sol", { ...form, minutes: "5" }, [])).toBeNull();
    expect(
      saveStore(sampleCatalog, "mercado-sol", form, [{ name: "Ana", phone: "123" }]),
    ).toBeNull();
  });

  it("conferência dos campos da loja, do item e do entregador", () => {
    expect(checkStoreAbout({ ...pizzaria, name: "", kind: " ", category: "" })).toEqual({
      name: "Digite o nome da loja.",
      category: "Escolha o tipo da loja.",
      kind: "Digite a especialidade, como Pizza ou Padaria.",
    });
    expect(checkStoreDelivery({ ...pizzaria, minutes: "9" }).minutes).toBe(
      "Digite um tempo de 10 a 120 minutos.",
    );
    expect(checkStoreDelivery({ ...pizzaria, minutes: "121" }).minutes).toBeDefined();
    expect(checkStoreDelivery({ ...pizzaria, minutes: "120" })).toEqual({});
    expect(checkItemForm({ ...calabresa, name: "", price: "0", section: "" })).toEqual({
      name: "Digite o nome do item.",
      price: "Digite um preço maior que zero.",
      section: "Escolha ou escreva uma seção.",
    });
    expect(checkItemForm({ ...calabresa, description: "x".repeat(121) }).description).toBe(
      "A descrição pode ter até 120 letras.",
    );
    expect(checkCourier({ name: "", phone: "1" })).toEqual({
      name: "Digite o nome do entregador.",
      phone: "Digite o celular com DDD: 11 números.",
    });
  });

  it("a sacola e a busca leem a loja como ela está", () => {
    // Com o catálogo de exemplo (o atual nos testes), o mínimo da Brasa é R$ 20,00.
    const bag = addToCart(emptyCart, [{ itemId: "guarana-lata", qty: 1 }]);
    expect(bag.ok && cartTotals(bag.cart).missingForMinimumCents).toBe(1350);
    expect(searchCatalog({ term: "", filters: [] }).stores).toHaveLength(3);
  });
});

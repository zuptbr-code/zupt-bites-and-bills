import { describe, expect, it } from "vitest";

import { moveStoreStatus } from "@/lib/admin";
import { addToCart, cartTotals, emptyCart } from "@/lib/cart";
import {
  canOrderItem,
  checkCourier,
  checkItemForm,
  checkPlace,
  checkStoreAbout,
  checkStoreDelivery,
  checkCourierPay,
  couriersOf,
  checkStoreProfile,
  createStore,
  getItem,
  getStore,
  itemsOfStore,
  removeItem,
  sampleCatalog,
  saveItem,
  saveStore,
  saveStoreHours,
  saveStorePlace,
  saveStoreProfile,
  sectionsWithItems,
  menuGroups,
  OTHER_ITEMS,
  storeAddressLine,
  storeLink,
  storePlaceOf,
  storeProfileOf,
  setItemAvailable,
  setStoreOpen,
  slugify,
  storeFormOf,
  storeShows,
  visibleStores,
  type ItemForm,
  type PlaceForm,
  type StoreForm,
} from "@/lib/catalog";
import { emptyWeek } from "@/lib/hours";
import { searchCatalog } from "@/lib/search";

const pizzaria: StoreForm = {
  name: "Pizzaria do Zé",
  kind: "Pizza",
  category: "comida",
  minutes: "45",
  delivery: "500",
  minimum: "",
};
const lugar: PlaceForm = {
  street: "Rua Nova",
  number: "12",
  complement: "",
  district: "Centro",
  city: "Pouso Alegre",
  // Etapa 111: a cidade escolhida na lista, com o número do IBGE.
  cityCode: 3152501,
  phone: "35999990000",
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
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com");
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

  it("com um item e aprovada, a loja aparece; a seção nova entra na loja", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    expect(getStore(made.slug, made.catalog)).toMatchObject({ status: "aguardando", open: false });
    const saved = saveItem(made.catalog, made.slug, null, calabresa)!;
    // Esperando a aprovação: com item, ainda não aparece e não abre (Etapa 12).
    expect(visibleStores(saved.catalog).map((s) => s.slug)).not.toContain("pizzaria-do-ze");
    expect(setStoreOpen(saved.catalog, made.slug, true)).toBe(saved.catalog);
    const approved = moveStoreStatus(saved.catalog, made.slug, "aprovada", "dono")!;
    expect(visibleStores(approved).map((s) => s.slug)).toContain("pizzaria-do-ze");
    expect(getStore(made.slug, approved)?.sections).toEqual(["Pizzas"]);
    expect(getItem(saved.id, approved)).toMatchObject({ priceCents: 4590, photo: "" });
    // Fechada: aparece, mas não deixa pedir.
    expect(canOrderItem(getItem(saved.id, approved)!, approved)).toBe(false);
    const opened = setStoreOpen(approved, made.slug, true);
    expect(canOrderItem(getItem(saved.id, opened)!, opened)).toBe(true);
  });

  it("só a loja aprovada com item aparece, abre e recebe pedido (Etapa 12)", () => {
    const suspended = moveStoreStatus(
      sampleCatalog,
      "brasa-do-bairro",
      "suspensa",
      "dono",
      "Reclamações de atraso.",
    )!;
    const brasa = getStore("brasa-do-bairro", suspended)!;
    expect(storeShows(brasa, suspended)).toBe(false);
    expect(visibleStores(suspended).map((s) => s.slug)).not.toContain("brasa-do-bairro");
    expect(canOrderItem(getItem("brasa-classico", suspended)!, suspended)).toBe(false);
    expect(setStoreOpen(suspended, "brasa-do-bairro", true)).toBe(suspended);
    expect(storeShows(getStore("brasa-do-bairro", sampleCatalog)!, sampleCatalog)).toBe(true);
  });

  it("endereços não se repetem e 'nova' fica reservado", () => {
    const one = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    const two = createStore(one.catalog, pizzaria, lugar, "loja@exemplo.com")!;
    expect(two.slug).toBe("pizzaria-do-ze-2");
    expect(
      createStore(sampleCatalog, { ...pizzaria, name: "Nova" }, lugar, "loja@exemplo.com")?.slug,
    ).toBe("nova-2");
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

  it("a página da loja mostra cada item uma vez só, na seção dele (pedido do dono, 23/12/2026)", () => {
    const groups = menuGroups("brasa-do-bairro", sampleCatalog);
    const ids = groups.flatMap((group) => group.items.map((item) => item.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(
      itemsOfStore("brasa-do-bairro", sampleCatalog)
        .map((i) => i.id)
        .sort(),
    );
    expect(groups.map((group) => group.title)).toEqual(
      sectionsWithItems("brasa-do-bairro", sampleCatalog),
    );
    // An item saved outside the store's sections still shows, in "Outros itens".
    const lost = {
      ...sampleCatalog,
      items: sampleCatalog.items.map((item) =>
        item.id === "guarana-lata" ? { ...item, section: "Sumiu" } : item,
      ),
    };
    const last = menuGroups("brasa-do-bairro", lost).at(-1);
    expect(last?.title).toBe(OTHER_ITEMS);
    expect(last?.items.map((item) => item.id)).toEqual(["guarana-lata"]);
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
    const form = {
      ...storeFormOf(getStore("mercado-sol")!),
      delivery: "",
      minimum: "1500",
      courier: "450",
    };
    const next = saveStore(sampleCatalog, "mercado-sol", form, [
      { name: " Ana ", phone: "35988887777" },
    ])!;
    expect(getStore("mercado-sol", next)).toMatchObject({
      deliveryCents: 0,
      minOrderCents: 1500,
      courierCents: 450,
    });
    // Etapa 29: com entrega grátis, o valor por entrega é obrigatório.
    expect(saveStore(sampleCatalog, "mercado-sol", { ...form, courier: "" }, [])).toBeNull();
    expect(next.couriers["mercado-sol"]).toEqual([{ name: "Ana", phone: "(35) 98888-7777" }]);
    expect(saveStore(sampleCatalog, "mercado-sol", { ...form, minutes: "5" }, [])).toBeNull();
    expect(
      saveStore(sampleCatalog, "mercado-sol", form, [{ name: "Ana", phone: "123" }]),
    ).toBeNull();
  });

  it("valor por entrega (Etapa 29): só com entrega grátis, maior que zero e até R$ 100,00", () => {
    expect(checkCourierPay({ delivery: "", courier: "" })).toEqual({
      courier: "Digite um valor maior que zero.",
    });
    expect(checkCourierPay({ delivery: "", courier: "10001" })).toEqual({
      courier: "O valor pode ser até R$ 100,00.",
    });
    expect(checkCourierPay({ delivery: "", courier: "10000" })).toEqual({});
    expect(checkCourierPay({ delivery: "490", courier: "" })).toEqual({});
    // O Cadastrar loja não pergunta: não confere.
    expect(checkCourierPay({ delivery: "" })).toEqual({});
    expect(getStore("cantina-da-nona")?.courierCents).toBe(500);
    // Com taxa de entrega, o valor guardado não muda.
    const form = { ...storeFormOf(getStore("cantina-da-nona")!), delivery: "300", courier: "" };
    const next = saveStore(sampleCatalog, "cantina-da-nona", form, couriersOf("cantina-da-nona"))!;
    expect(getStore("cantina-da-nona", next)).toMatchObject({
      deliveryCents: 300,
      courierCents: 500,
    });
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
    expect(checkItemForm({ ...calabresa, description: "x".repeat(301) }).description).toBe(
      "A descrição pode ter até 300 letras.",
    );
    expect(
      checkItemForm({ ...calabresa, description: "x".repeat(300) }).description,
    ).toBeUndefined();
    expect(checkCourier({ name: "", phone: "1" })).toEqual({
      name: "Digite o nome do entregador.",
      phone: "Digite o celular com DDD: 11 números.",
    });
  });

  it("a sacola e a busca leem a loja como ela está", () => {
    // Com o catálogo de exemplo (o atual nos testes), o mínimo da Brasa é R$ 20,00.
    const bag = addToCart(emptyCart, [{ itemId: "guarana-lata", qty: 1 }]);
    expect(bag.ok && cartTotals(bag.cart).missingForMinimumCents).toBe(1350);
    expect(searchCatalog({ term: "", filters: [] }).stores).toHaveLength(5);
  });
});

describe("perfil, endereço e contato da loja (seção 8, Etapa 10)", () => {
  it("lojas de exemplo com endereço, celular e sobre", () => {
    const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
    expect(storeAddressLine(brasa.address)).toBe("Rua das Palmeiras, 85, Centro, Pouso Alegre");
    expect(brasa.phone).toBe("(35) 99801-1020");
    expect(brasa.about).toBe("Hambúrguer artesanal feito na brasa, com pão da casa.");
    expect(storeAddressLine(getStore("cantina-da-nona", sampleCatalog)!.address)).toBe(
      "Rua dos Ipês, 210, Jardim Novo, Pouso Alegre",
    );
    expect(getStore("mercado-sol", sampleCatalog)!.phone).toBe("(35) 99603-5566");
  });

  it("loja nova: sem logo, capa, horário e sobre, com o endereço e o celular do cadastro", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    const store = getStore(made.slug, made.catalog)!;
    expect(store).toMatchObject({ photo: "", cover: "", hours: null, about: "" });
    expect(store.phone).toBe("(35) 99999-0000");
    expect(storeAddressLine(store.address)).toBe("Rua Nova, 12, Centro, Pouso Alegre");
    expect(store.address?.cityCode).toBe(3152501);
    expect(
      createStore(sampleCatalog, pizzaria, { ...lugar, street: " " }, "loja@exemplo.com"),
    ).toBeNull();
    // Etapa 111: sem a cidade da lista, a loja não é cadastrada.
    const { cityCode: _code, ...byHand } = lugar;
    expect(createStore(sampleCatalog, pizzaria, byHand, "loja@exemplo.com")).toBeNull();
  });

  it("perfil: guarda logo, capa, nome e sobre; o link não muda com o nome", () => {
    const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
    const form = {
      ...storeProfileOf(brasa),
      name: "Brasa Nova",
      about: "  Novo texto  ",
      photo: "data:image/jpeg;base64,AAAA",
      cover: "",
    };
    const next = saveStoreProfile(sampleCatalog, "brasa-do-bairro", form)!;
    expect(getStore("brasa-do-bairro", next)).toMatchObject({
      name: "Brasa Nova",
      about: "Novo texto",
      photo: "data:image/jpeg;base64,AAAA",
      cover: "",
      alt: "Brasa Nova",
    });
    expect(storeLink("https://zupt.app/", "brasa-do-bairro")).toBe(
      "https://zupt.app/loja/brasa-do-bairro",
    );
    expect(saveStoreProfile(sampleCatalog, "brasa-do-bairro", { ...form, name: "" })).toBeNull();
  });

  it("sobre a loja: até 300 letras", () => {
    const form = storeProfileOf(getStore("mercado-sol", sampleCatalog)!);
    expect(checkStoreProfile({ ...form, about: "a".repeat(300) })).toEqual({});
    expect(checkStoreProfile({ ...form, about: "a".repeat(301) })).toEqual({
      about: "O texto pode ter até 300 letras.",
    });
  });

  it("endereço e contato: as mensagens de Endereço e do celular", () => {
    expect(checkPlace({ ...lugar, street: "", number: "", district: "", city: "" })).toEqual({
      street: "Preencha rua.",
      number: "Preencha número.",
      district: "Preencha bairro.",
      city: "Escolha a cidade.",
    });
    // Etapa 111: só vale a cidade da lista, com o número; escrita à mão, não.
    const { cityCode: _code, ...byHand } = lugar;
    expect(checkPlace(byHand)).toEqual({ city: "Escolha a cidade." });
    expect(checkPlace({ ...lugar, cityCode: 12 })).toEqual({ city: "Escolha a cidade." });
    expect(checkPlace({ ...lugar, phone: "3599" })).toEqual({
      phone: "Digite o celular com DDD: 11 números.",
    });
    expect(checkPlace({ ...lugar, complement: "" })).toEqual({});
    const next = saveStorePlace(sampleCatalog, "mercado-sol", {
      ...lugar,
      complement: "Loja 2",
    })!;
    expect(storeAddressLine(getStore("mercado-sol", next)!.address)).toBe(
      "Rua Nova, 12, Loja 2, Centro, Pouso Alegre",
    );
    expect(storePlaceOf(getStore("mercado-sol", next)!).phone).toBe("(35) 99999-0000");
    // O número da cidade fica guardado no endereço da loja.
    expect(getStore("mercado-sol", next)!.address).toEqual({
      street: "Rua Nova",
      number: "12",
      complement: "Loja 2",
      district: "Centro",
      city: "Pouso Alegre",
      cityCode: 3152501,
    });
    expect(saveStorePlace(sampleCatalog, "mercado-sol", byHand)).toBeNull();
  });

  it("horário: guarda a semana certa e recusa a errada", () => {
    const week = emptyWeek();
    week[2] = { open: true, from: "18:00", to: "02:00" };
    const next = saveStoreHours(sampleCatalog, "mercado-sol", week)!;
    expect(getStore("mercado-sol", next)!.hours![2]).toEqual(week[2]);
    week[3] = { open: true, from: "10:00", to: "10:00" };
    expect(saveStoreHours(sampleCatalog, "mercado-sol", week)).toBeNull();
  });
});

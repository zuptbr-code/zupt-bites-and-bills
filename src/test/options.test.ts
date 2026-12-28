import { afterEach, describe, expect, it } from "vitest";

import {
  cartLines,
  cartTotals,
  fitEntries,
  itemTotalCents,
  menuPrice,
  replaceCart,
} from "@/lib/cart";
import { sampleCatalog, saveItem, setCurrentCatalog, type Catalog } from "@/lib/catalog";
import {
  checkGroupForm,
  cleanPicks,
  fromCents,
  groupHint,
  groupOf,
  lineItemId,
  lineKey,
  missingPick,
  needsChoice,
  parseLineKey,
  picksText,
  priceVaries,
  readGroups,
  unitCents,
  type GroupForm,
  type OptionGroup,
} from "@/lib/options";
import { newOrder, repeatEntries } from "@/lib/orders";
import { ticketLines, ticketOf } from "@/lib/print";
import { centsFromDigits, splitShares } from "@/lib/cart";

// Opções do item (Etapa 40, seção 16.14).

const pizzaGroups: OptionGroup[] = [
  {
    id: "tamanho",
    name: "Tamanho",
    kind: "um",
    max: 1,
    choices: [
      { id: "media", name: "Média", priceCents: 0 },
      { id: "grande", name: "Grande", priceCents: 1000 },
    ],
  },
  {
    id: "sabores",
    name: "Sabores",
    kind: "sabores",
    max: 2,
    choices: [
      { id: "mussarela", name: "Mussarela", priceCents: 0 },
      { id: "calabresa", name: "Calabresa", priceCents: 300 },
      { id: "camarao", name: "Camarão", priceCents: 1500 },
    ],
  },
  {
    id: "borda",
    name: "Adicionais",
    kind: "varios",
    max: 2,
    choices: [
      { id: "catupiry", name: "Borda de catupiry", priceCents: 800 },
      { id: "bacon", name: "Bacon", priceCents: 400 },
      { id: "oregano", name: "Orégano a mais", priceCents: 0 },
    ],
  },
];
const pizza = { id: "pizza", priceCents: 4500, options: pizzaGroups };

/** The example catalog with a pizza in the Cantina da Nona. */
function withPizza(): Catalog {
  const saved = saveItem(sampleCatalog, "cantina-da-nona", null, {
    name: "Pizza",
    description: "Massa fina",
    price: "4500",
    section: "Pizzas",
    photo: "",
    available: true,
    options: pizzaGroups,
  });
  if (!saved) throw new Error("the pizza should be saved");
  return saved.catalog;
}

afterEach(() => setCurrentCatalog(sampleCatalog));

describe("opções do item: preço", () => {
  it("adds the size and the adicionais, and charges only the most expensive sabor", () => {
    expect(unitCents(pizza, {})).toBe(4500);
    expect(unitCents(pizza, { tamanho: ["grande"] })).toBe(5500);
    // Meio a meio: Mussarela e Camarão costs the Camarão.
    expect(unitCents(pizza, { tamanho: ["grande"], sabores: ["mussarela", "camarao"] })).toBe(7000);
    expect(
      unitCents(pizza, {
        tamanho: ["media"],
        sabores: ["calabresa"],
        borda: ["catupiry", "bacon"],
      }),
    ).toBe(4500 + 300 + 800 + 400);
  });

  it("starts at the cheapest choice of the groups the customer must pick", () => {
    expect(fromCents(pizza)).toBe(4500);
    expect(
      fromCents({
        id: "x",
        priceCents: 1000,
        options: [{ ...pizzaGroups[0]!, choices: [{ id: "p", name: "P", priceCents: 500 }] }],
      }),
    ).toBe(1500);
    expect(priceVaries(pizza)).toBe(true);
    expect(priceVaries({ id: "y", priceCents: 1000 })).toBe(false);
    expect(menuPrice({ id: "y", priceCents: 1000 })).toBe("R$ 10,00");
    expect(menuPrice(pizza)).toBe("A partir de R$ 45,00");
  });

  it("keeps only choices that exist, in order, up to the max", () => {
    expect(
      cleanPicks(pizza, {
        tamanho: ["grande", "media"],
        sabores: ["camarao", "mussarela", "calabresa"],
        borda: ["nada"],
        outro: ["x"],
      }),
    ).toEqual({ tamanho: ["media"], sabores: ["mussarela", "calabresa"] });
  });
});

describe("opções do item: o que é obrigatório", () => {
  it("opens the item from the menu only when there is a choice to make", () => {
    expect(needsChoice(pizza)).toBe(true);
    expect(needsChoice({ id: "a", priceCents: 1, options: [pizzaGroups[2]!] })).toBe(false);
    expect(needsChoice({ id: "b", priceCents: 1 })).toBe(false);
  });

  it("asks for each Escolhe 1 and Meio a meio group, never for adicionais", () => {
    expect(missingPick(pizza, {})).toEqual({ groupId: "tamanho", message: "Escolha: Tamanho" });
    expect(missingPick(pizza, { tamanho: ["media"] })?.groupId).toBe("sabores");
    expect(missingPick(pizza, { tamanho: ["media"], sabores: ["mussarela"] })).toBeNull();
  });

  it("writes the options as the customer and the store read them", () => {
    expect(
      picksText(pizza, {
        borda: ["bacon", "catupiry"],
        sabores: ["camarao", "mussarela"],
        tamanho: ["grande"],
      }),
    ).toBe("Tamanho: Grande · Sabores: Mussarela e Camarão · Adicionais: Borda de catupiry, Bacon");
    expect(picksText(pizza, {})).toBe("");
    expect(groupHint(pizzaGroups[0]!)).toBe("Escolha 1");
    expect(groupHint(pizzaGroups[1]!)).toBe("Escolha até 2 sabores. Você paga o mais caro.");
    expect(groupHint(pizzaGroups[2]!)).toBe("Escolha até 2");
  });
});

describe("opções do item: linhas da sacola", () => {
  it("keeps one line per item and options, whatever the order of the picks", () => {
    const one = lineKey("pizza", { tamanho: ["grande"], sabores: ["camarao", "mussarela"] });
    const two = lineKey("pizza", { sabores: ["mussarela", "camarao"], tamanho: ["grande"] });
    expect(one).toBe(two);
    expect(one).toBe("pizza|sabores=camarao+mussarela;tamanho=grande");
    expect(lineKey("pizza", {})).toBe("pizza");
    expect(lineKey("pizza", { borda: [] })).toBe("pizza");
    expect(parseLineKey(one)).toEqual({
      itemId: "pizza",
      picks: { sabores: ["camarao", "mussarela"], tamanho: ["grande"] },
    });
    expect(lineItemId("brasa-classico")).toBe("brasa-classico");
  });

  it("prices the bag by line, and the same item with other options is another line", () => {
    const catalog = withPizza();
    setCurrentCatalog(catalog);
    const id = catalog.items.at(-1)!.id;
    const grande = lineKey(id, { tamanho: ["grande"], sabores: ["mussarela", "camarao"] });
    const media = lineKey(id, { tamanho: ["media"], sabores: ["mussarela"] });
    const cart = replaceCart([
      { itemId: grande, qty: 1 },
      { itemId: media, qty: 2 },
      { itemId: grande, qty: 1 },
    ]);
    expect(cart.items).toEqual({ [grande]: 2, [media]: 2 });
    const lines = cartLines(cart);
    expect(lines.map((line) => [line.unitCents, line.totalCents])).toEqual([
      [7000, 14000],
      [4500, 9000],
    ]);
    expect(lines[0]?.optionsText).toBe("Tamanho: Grande · Sabores: Mussarela e Camarão");
    expect(cartTotals(cart).itemsCents).toBe(23000);
    expect(itemTotalCents(grande, 3)).toBe(21000);
  });

  it("does not take a line missing an option it must have, and drops options taken out", () => {
    const catalog = withPizza();
    setCurrentCatalog(catalog);
    const id = catalog.items.at(-1)!.id;
    expect(fitEntries([{ itemId: id, qty: 1 }])).toEqual([]);
    expect(
      fitEntries([
        { itemId: lineKey(id, { tamanho: ["media"], sabores: ["mussarela", "sumiu"] }), qty: 1 },
        { itemId: "brasa-classico", qty: 2 },
      ]),
    ).toEqual([
      { itemId: lineKey(id, { tamanho: ["media"], sabores: ["mussarela"] }), qty: 1 },
      { itemId: "brasa-classico", qty: 2 },
    ]);
    // The example Brasa Duplo asks the Ponto da carne.
    expect(fitEntries([{ itemId: "brasa-duplo", qty: 1 }])).toEqual([]);
    expect(fitEntries([{ itemId: "brasa-duplo|ponto=bem", qty: 1 }])).toHaveLength(1);
  });

  it("divides the units of each line in Rache a conta, with its options price", () => {
    const key = lineKey("brasa-classico", { adicionais: ["bacon"] });
    const cart = replaceCart([{ itemId: key, qty: 2 }]);
    const shares = splitShares(cart, {
      friends: [{ id: "a1", name: "João", paidCents: null }],
      units: { [key]: { a1: 1 } },
    });
    expect(shares.people.find((person) => person.name === "João")?.itemsCents).toBe(3290);
    expect(shares.atDeliveryCents).toBe(3290 * 2 + 490);
  });
});

describe("opções do item: o pedido", () => {
  it("keeps the options, the price with options and the note of each line", () => {
    const key = lineKey("brasa-classico", { adicionais: ["cheddar", "bacon"] });
    const order = newOrder({
      number: "1043",
      cart: replaceCart([
        { itemId: key, qty: 1 },
        { itemId: "brasa-classico", qty: 1 },
      ]),
      notes: { [key]: "sem cebola" },
      address: "Rua das Flores, 120",
      payment: { method: "pix", cashCents: null },
      now: new Date(2026, 11, 18, 20, 5),
      code: "0457",
    });
    expect(order?.lines).toEqual([
      {
        itemId: "brasa-classico",
        qty: 1,
        note: "sem cebola",
        unitCents: 3590,
        options: "Adicionais: Bacon, Cheddar",
        picks: { adicionais: ["bacon", "cheddar"] },
      },
      { itemId: "brasa-classico", qty: 1, unitCents: 2890 },
    ]);
    expect(order?.itemsCents).toBe(6480);
    expect(repeatEntries(order!)).toEqual([
      { itemId: "brasa-classico|adicionais=bacon+cheddar", qty: 1 },
      { itemId: "brasa-classico", qty: 1 },
    ]);
    const text = ticketLines(ticketOf(order!, "Brasa do Bairro"), 58)
      .map((line) => line.text)
      .join("\n");
    expect(text).toContain("  Adicionais: Bacon, Cheddar");
    expect(text).toContain("  Obs.: sem cebola");
  });
});

describe("opções do item: o formulário da loja", () => {
  const form = (change: Partial<GroupForm> = {}): GroupForm => ({
    id: "g1",
    name: "Tamanho",
    kind: "um",
    max: 1,
    repeat: false,
    choices: [
      { id: "c1", name: "Média", price: "", note: "" },
      { id: "c2", name: "Grande", price: "1000", note: "" },
    ],
    ...change,
  });

  it("checks the name, the choices and how many the customer picks", () => {
    expect(checkGroupForm(form())).toBeNull();
    expect(checkGroupForm(form({ name: " " }))).toBe("Digite o nome das opções.");
    expect(
      checkGroupForm(
        form({
          choices: [
            { id: "c1", name: "", price: "", note: "" },
            { id: "c2", name: "G", price: "", note: "" },
          ],
        }),
      ),
    ).toBe("Digite o nome de cada opção.");
    expect(
      checkGroupForm(form({ choices: [{ id: "c1", name: "Única", price: "", note: "" }] })),
    ).toBe("Adicione pelo menos 2 opções.");
    expect(
      checkGroupForm(
        form({
          kind: "varios",
          max: 1,
          choices: [{ id: "c1", name: "Bacon", price: "400", note: "" }],
        }),
      ),
    ).toBeNull();
    expect(checkGroupForm(form({ kind: "sabores", max: 1 }))).toBe("Escolha um número de 2 a 2.");
    expect(checkGroupForm(form({ kind: "varios", max: 3 }))).toBe("Escolha um número de 1 a 2.");
  });

  it("turns the form into a group with prices in cents", () => {
    expect(groupOf(form({ name: "  Tamanho  " }), centsFromDigits)).toEqual({
      id: "g1",
      name: "Tamanho",
      kind: "um",
      max: 1,
      choices: [
        { id: "c1", name: "Média", priceCents: 0 },
        { id: "c2", name: "Grande", priceCents: 1000 },
      ],
    });
  });

  it("saves the options with the item, and an item without options has none", () => {
    const catalog = withPizza();
    expect(catalog.items.at(-1)?.options).toEqual(pizzaGroups);
    const plain = saveItem(sampleCatalog, "brasa-do-bairro", "brasa-classico", {
      name: "Brasa Clássico",
      description: "",
      price: "2890",
      section: "Burgers",
      photo: "",
      available: true,
      options: [],
    });
    expect(
      plain?.catalog.items.find((item) => item.id === "brasa-classico")?.options,
    ).toBeUndefined();
  });

  it("reads saved groups and leaves damaged ones out", () => {
    expect(readGroups(pizzaGroups)).toEqual(pizzaGroups);
    expect(readGroups([{ id: "x" }, null, "a"])).toBeUndefined();
    expect(
      readGroups([{ ...pizzaGroups[0], choices: [{ id: "a", name: "A", priceCents: -1 }] }]),
    ).toBeUndefined();
  });
});

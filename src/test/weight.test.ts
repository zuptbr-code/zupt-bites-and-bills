import { describe, expect, it } from "vitest";

import { addButton, cartLines, cartTotals, countItems, menuPrice, replaceCart } from "@/lib/cart";
import { getItem, itemFormOf, sampleCatalog, saveItem, setCurrentCatalog } from "@/lib/catalog";
import { lineAmount, lineKgText, newOrder, repeatEntries } from "@/lib/orders";
import { ticketLines, ticketOf, ticketText } from "@/lib/print";
import {
  byWeight,
  isWeightStep,
  stepCents,
  stepText,
  stepsFor,
  weightText,
  type WeightStep,
} from "@/lib/weight";

describe("vender por peso (Etapa 46)", () => {
  it("o passo custa o preço do kg vezes o passo, arredondado ao centavo", () => {
    expect(stepCents(890, 100)).toBe(89);
    expect(stepCents(4990, 100)).toBe(499);
    expect(stepCents(899, 100)).toBe(90);
    expect(stepCents(1200, 500)).toBe(600);
    expect(stepCents(4990, 250)).toBe(1248);
    expect(stepCents(4990, 50)).toBe(250);
  });

  it("o peso aparece em g até 999 g e em kg a partir de 1 kg", () => {
    expect(weightText(50)).toBe("50 g");
    expect(weightText(500)).toBe("500 g");
    expect(weightText(1000)).toBe("1 kg");
    expect(weightText(1250)).toBe("1,25 kg");
    expect(weightText(1500)).toBe("1,5 kg");
    expect(weightText(15000)).toBe("15 kg");
    expect(weightText(1050)).toBe("1,05 kg");
  });

  it("os passos da loja", () => {
    expect([50, 100, 250, 500].every(isWeightStep)).toBe(true);
    expect(isWeightStep(200)).toBe(false);
    expect(isWeightStep("100")).toBe(false);
    expect(stepText(250)).toBe("De 250 em 250 g");
    expect(byWeight({ weightStep: 100 })).toBe(true);
    expect(byWeight({})).toBe(false);
    expect(byWeight(undefined)).toBe(false);
  });

  it("Repetir com outro passo: o mais perto, de 1 a 99 passos", () => {
    expect(stepsFor(500, 100)).toBe(5);
    expect(stepsFor(500, 250)).toBe(2);
    expect(stepsFor(300, 500)).toBe(1);
    expect(stepsFor(100, 500)).toBe(1);
    expect(stepsFor(100000, 50)).toBe(99);
  });
});

describe("vender por peso na sacola, no pedido e no painel (Etapa 46)", () => {
  const at = (time: string) => new Date(`2026-12-18T${time}:00`);
  const muçarela = getItem("mucarela-fatiada")!;
  const banana = getItem("banana-prata")!;

  it("o cardápio mostra o preço do kg", () => {
    expect(menuPrice(muçarela)).toBe("R$ 49,90 o kg");
    expect(menuPrice(banana)).toBe("R$ 7,90 o kg");
    expect(menuPrice(getItem("leite-integral")!)).toBe("R$ 6,60");
  });

  it("na sacola, o cliente paga o peso escolhido e o item conta como um", () => {
    const cart = replaceCart([
      { itemId: "mucarela-fatiada", qty: 5 },
      { itemId: "banana-prata", qty: 3 },
      { itemId: "leite-integral", qty: 2 },
    ]);
    const lines = cartLines(cart);
    const queijo = lines.find((line) => line.item.id === "mucarela-fatiada")!;
    expect(queijo).toMatchObject({ qty: 5, unitCents: 499, totalCents: 2495, grams: 500 });
    expect(queijo.kgCents).toBe(4990);
    const frutas = lines.find((line) => line.item.id === "banana-prata")!;
    expect(frutas).toMatchObject({ unitCents: 395, totalCents: 1185, grams: 1500 });
    expect(lines.find((line) => line.item.id === "leite-integral")?.grams).toBeUndefined();
    const totals = cartTotals(cart);
    expect(totals.count).toBe(4);
    expect(countItems(cart)).toBe(4);
    expect(totals.itemsCents).toBe(2495 + 1185 + 1320);
  });

  it("o botão redondo abre o item vendido por peso e mostra que já está na sacola", () => {
    expect(addButton(muçarela, 0)).toEqual({
      label: "Adicionar Muçarela fatiada",
      opens: true,
      check: false,
    });
    expect(addButton(muçarela, 3)).toEqual({
      label: "Adicionar mais Muçarela fatiada, 300 g na sacola",
      opens: true,
      check: true,
    });
    expect(addButton(getItem("leite-integral")!, 2)).toEqual({
      label: "Adicionar mais um Leite integral, 2 na sacola",
      opens: false,
      check: false,
    });
  });

  it("o pedido guarda o peso e o preço do kg, e o total não muda depois", () => {
    const order = newOrder({
      number: "1043",
      cart: replaceCart([
        { itemId: "mucarela-fatiada", qty: 5 },
        { itemId: "leite-integral", qty: 1 },
      ]),
      notes: {},
      address: "Rua das Flores, 120",
      payment: { method: "pix", cashCents: null },
      now: at("10:05"),
      code: "0457",
    })!;
    expect(order.lines[0]).toEqual({
      itemId: "mucarela-fatiada",
      qty: 5,
      unitCents: 499,
      grams: 500,
      kgCents: 4990,
    });
    expect(order.lines[1]?.grams).toBeUndefined();
    expect(order.itemCount).toBe(2);
    expect(order.itemsCents).toBe(2495 + 660);
    expect(lineAmount(order.lines[0]!)).toBe("500 g");
    expect(lineAmount(order.lines[1]!)).toBe("1");
    expect(lineKgText(order.lines[0]!)).toBe("R$ 49,90 o kg");
    expect(lineKgText(order.lines[1]!)).toBeNull();

    const ticket = ticketText(ticketLines(ticketOf(order, "Mercado Sol"), 58));
    expect(ticket).toContain("500 g Muçarela fatiada");
    expect(ticket).toContain("1x Leite integral");
  });

  it("Repetir pede o mesmo peso nos passos de hoje da loja", () => {
    const lines = [{ itemId: "mucarela-fatiada", qty: 2, unitCents: 1248, grams: 500 }];
    expect(repeatEntries({ lines })).toEqual([{ itemId: "mucarela-fatiada", qty: 5 }]);
    const catalog = saveItem(sampleCatalog, "mercado-sol", "mucarela-fatiada", {
      ...itemFormOf(muçarela),
      weightStep: 250,
    })!.catalog;
    setCurrentCatalog(catalog);
    try {
      expect(repeatEntries({ lines })).toEqual([{ itemId: "mucarela-fatiada", qty: 2 }]);
      const { weightStep: _gone, ...form } = itemFormOf(muçarela);
      setCurrentCatalog(saveItem(catalog, "mercado-sol", "mucarela-fatiada", form)!.catalog);
      // Now sold by unit: the weight does not become units.
      expect(repeatEntries({ lines })).toEqual([]);
    } finally {
      setCurrentCatalog(sampleCatalog);
    }
  });

  it("a loja escolhe vender por peso e de quanto em quanto", () => {
    expect(itemFormOf(muçarela).weightStep).toBe(100);
    expect(itemFormOf(getItem("leite-integral")!).weightStep).toBeUndefined();
    const saved = saveItem(sampleCatalog, "mercado-sol", "leite-integral", {
      ...itemFormOf(getItem("leite-integral")!),
      weightStep: 500,
    })!;
    expect(getItem("leite-integral", saved.catalog)?.weightStep).toBe(500);
    const wrong = saveItem(sampleCatalog, "mercado-sol", "leite-integral", {
      ...itemFormOf(getItem("leite-integral")!),
      weightStep: 200 as WeightStep,
    })!;
    expect(getItem("leite-integral", wrong.catalog)?.weightStep).toBeUndefined();
  });
});

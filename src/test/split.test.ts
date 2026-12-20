import { describe, expect, it } from "vitest";

import {
  MAX_FRIENDS,
  YOU,
  addFriend,
  cartTotals,
  fitSplit,
  friendNameProblem,
  noSplit,
  removeFriend,
  replaceCart,
  setFriendPaid,
  setFriendUnits,
  splitShares,
  yourUnits,
  type Split,
} from "@/lib/cart";

// Brasa do Bairro: Clássico R$ 28,90, Guaraná R$ 6,50, entrega R$ 4,90.
const bag = replaceCart([
  { itemId: "brasa-classico", qty: 2 },
  { itemId: "guarana-lata", qty: 1 },
]);
const withJoao = addFriend(noSplit, "João", "joao");
const people = (split: Split) =>
  Object.fromEntries(splitShares(bag, split).people.map((p) => [p.name, p.totalCents]));

describe("conta rachada", () => {
  it("por padrão, tudo é seu", () => {
    const shares = splitShares(bag, withJoao);
    expect(yourUnits(withJoao, bag, "brasa-classico")).toBe(2);
    expect(people(withJoao)).toEqual({ Você: 6920, João: 0 });
    expect(shares.atDeliveryCents).toBe(cartTotals(bag).totalCents);
  });

  it("divide por unidade e a entrega por igual entre quem tem item", () => {
    const split = setFriendUnits(withJoao, bag, "brasa-classico", "joao", 1);
    // João: 28,90 + 2,45 de entrega. Você: 28,90 + 6,50 + 2,45.
    expect(people(split)).toEqual({ Você: 3785, João: 3135 });
    const sum = splitShares(bag, split).people.reduce((s, p) => s + p.totalCents, 0);
    expect(sum).toBe(cartTotals(bag).totalCents);
  });

  it("amigo sem item não paga entrega", () => {
    const split = setFriendUnits(addFriend(withJoao, "Bia", "bia"), bag, "guarana-lata", "joao", 1);
    expect(people(split)).toEqual({ Você: 6025, João: 895, Bia: 0 });
  });

  it("os centavos que sobram da entrega ficam com você", () => {
    // 490 dividido por 3 = 163 para cada amigo; você fica com 164.
    let split = addFriend(addFriend(noSplit, "João", "joao"), "Bia", "bia");
    split = setFriendUnits(split, bag, "brasa-classico", "joao", 1);
    split = setFriendUnits(split, bag, "brasa-classico", "bia", 1);
    const shares = splitShares(bag, split).people;
    expect(shares.map((p) => p.deliveryCents)).toEqual([164, 163, 163]);
    // Mesmo sem item seu, a sobra é sua.
    split = setFriendUnits(split, bag, "guarana-lata", "bia", 1);
    expect(splitShares(bag, split).people.map((p) => p.deliveryCents)).toEqual([0, 245, 245]);
    const odd = replaceCart([{ itemId: "pao-caseiro", qty: 3 }]); // Mercado Sol, entrega 3,90
    let three = addFriend(addFriend(noSplit, "João", "joao"), "Bia", "bia");
    three = setFriendUnits(three, odd, "pao-caseiro", "joao", 1);
    three = setFriendUnits(three, odd, "pao-caseiro", "bia", 1);
    expect(splitShares(odd, three).people.map((p) => p.deliveryCents)).toEqual([130, 130, 130]);
  });

  it("a soma das unidades sempre bate com a sacola", () => {
    let split = setFriendUnits(withJoao, bag, "brasa-classico", "joao", 5);
    expect(fitSplit(split, bag).units["brasa-classico"]).toEqual({ joao: 2 });
    expect(yourUnits(split, bag, "brasa-classico")).toBe(0);
    split = setFriendUnits(split, bag, "brasa-classico", "joao", -1);
    expect(yourUnits(split, bag, "brasa-classico")).toBe(2);
    // Sacola diminuiu: o amigo perde o que passou do que existe.
    const smaller = replaceCart([{ itemId: "brasa-classico", qty: 1 }]);
    const two = setFriendUnits(withJoao, bag, "brasa-classico", "joao", 2);
    expect(fitSplit(two, smaller).units).toEqual({ "brasa-classico": { joao: 1 } });
  });

  it("os amigos pagam para você, e você paga o total na entrega (versão 6)", () => {
    let split = setFriendUnits(withJoao, bag, "brasa-classico", "joao", 1);
    expect(splitShares(bag, split).atDeliveryCents).toBe(6920);
    split = setFriendPaid(split, bag, "joao", true);
    const shares = splitShares(bag, split);
    // O João já te pagou a parte dele, mas a loja recebe o pedido inteiro na entrega.
    expect(shares.paidCents).toBe(3135);
    expect(shares.atDeliveryCents).toBe(6920);
    expect(shares.atDeliveryCents).toBe(cartTotals(bag).totalCents);
    // Se a parte dele muda, o Pix antigo deixa de valer.
    const more = replaceCart([
      { itemId: "brasa-classico", qty: 3 },
      { itemId: "guarana-lata", qty: 1 },
    ]);
    const after = setFriendUnits(split, more, "brasa-classico", "joao", 2);
    expect(splitShares(more, after).people[1]?.paid).toBe(false);
    expect(splitShares(more, after).atDeliveryCents).toBe(cartTotals(more).totalCents);
    expect(splitShares(more, after).paidCents).toBe(0);
    expect(splitShares(bag, setFriendPaid(split, bag, "joao", false)).paidCents).toBe(0);
    expect(splitShares(bag, setFriendPaid(split, bag, "joao", false)).atDeliveryCents).toBe(6920);
  });

  it("amigos: até 5, sem nome vazio ou repetido; quem sai devolve os itens", () => {
    expect(friendNameProblem(noSplit, " ")).toBe("Digite o nome do amigo.");
    expect(friendNameProblem(withJoao, "joão")).toBe("Esse nome já está na conta.");
    expect(friendNameProblem(withJoao, "você")).toBe("Esse nome já está na conta.");
    let full = noSplit;
    for (let i = 1; i <= MAX_FRIENDS + 1; i++) full = addFriend(full, `Amigo ${i}`, `a${i}`);
    expect(full.friends).toHaveLength(MAX_FRIENDS);
    expect(friendNameProblem(full, "Outro")).toBe("Dá para rachar com até 5 amigos.");
    const split = setFriendUnits(withJoao, bag, "brasa-classico", "joao", 2);
    const back = removeFriend(split, "joao");
    expect(back.friends).toEqual([]);
    expect(yourUnits(back, bag, "brasa-classico")).toBe(2);
    expect(splitShares(bag, back).people.map((p) => p.id)).toEqual([YOU]);
  });
});

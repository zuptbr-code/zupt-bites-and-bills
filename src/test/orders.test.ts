import { describe, expect, it } from "vitest";

import { moveStoreStatus } from "@/lib/admin";
import { addFriend, noSplit, replaceCart, setFriendPaid, setFriendUnits } from "@/lib/cart";
import {
  addMinutes,
  callAgain,
  calledLabel,
  calledOf,
  canMove,
  cancelReasons,
  cancelledByStore,
  chargeAtDelivery,
  deliveredWithoutCode,
  noCodeReasons,
  isActive,
  isStalled,
  STALLED_MINUTES,
  waitingLabel,
  waitingMinutes,
  lastDelivered,
  moveOrder,
  newDeliveryCode,
  newOrder,
  nextOrderNumber,
  newOrdersCount,
  noticesFor,
  orderStatuses,
  ordersInTab,
  refusalReasons,
  tabOf,
  orderTitle,
  pickedLabel,
  districtOf,
  placeLines,
  storeCanCancel,
  storeMoves,
  type Order,
  type PanelTabId,
} from "@/lib/orders";
import { sampleCatalog, setCurrentCatalog } from "@/lib/catalog";
import { sampleOrdersFor } from "@/lib/sample-data";
import { myOrders } from "@/lib/account";

// The example orders of 19/12/2026, 20:00 (seção 14.8).
const sampleOrders = sampleOrdersFor(new Date(2026, 11, 19, 20, 0));

const at = (time: string) => new Date(`2026-12-18T${time}:00`);
const rafael = { name: "Rafael", phone: "(35) 99812-3401" };

function placed(): Order {
  const order = newOrder({
    number: "1043",
    cart: replaceCart([
      { itemId: "brasa-classico", qty: 2 },
      { itemId: "guarana-lata", qty: 1 },
    ]),
    notes: { "brasa-classico": "sem cebola" },
    address: "Rua das Flores, 120",
    payment: { method: "dinheiro", cashCents: 10000 },
    now: at("20:05"),
    code: "0457",
  });
  if (!order) throw new Error("the order should be created");
  return order;
}

describe("order steps (fonte da verdade, seção 8)", () => {
  it("allows only the moves of the table", () => {
    const allowed = orderStatuses.flatMap((from) =>
      orderStatuses.flatMap((to) =>
        (["loja", "cliente", "entregador"] as const)
          .filter((by) => canMove(from, to, by))
          .map((by) => `${from}>${to}:${by}`),
      ),
    );
    expect(allowed).toEqual([
      "aguardando>aceito:loja",
      "aguardando>recusado:loja",
      "aguardando>cancelado:cliente",
      "aceito>preparando:loja",
      "aceito>cancelado:loja",
      // Etapa 27 (seção 15.8): Pronto para retirar, and the courier moves his own order.
      "preparando>pronto:loja",
      "preparando>cancelado:loja",
      "pronto>saiu:loja",
      "pronto>saiu:entregador",
      // Polimento 68: picking up at the store, the store gives it with the code (canMoveOrder).
      "pronto>entregue:loja",
      "pronto>cancelado:loja",
      "saiu>chegou:loja",
      "saiu>chegou:entregador",
      "saiu>cancelado:loja",
      "chegou>entregue:loja",
      "chegou>entregue:entregador",
      "chegou>cancelado:loja",
    ]);
  });

  it("lets the store accept or refuse a waiting order, and nothing after delivery", () => {
    expect(storeMoves("aguardando")).toEqual(["aceito", "recusado"]);
    expect(storeMoves("entregue")).toEqual([]);
    expect(storeMoves("cancelado")).toEqual([]);
  });

  it("lets the store cancel after accepting, until delivery (Etapa 33)", () => {
    for (const status of ["aceito", "preparando", "pronto", "saiu", "chegou"] as const) {
      expect(storeCanCancel(status)).toBe(true);
      expect(canMove(status, "cancelado", "cliente")).toBe(false);
      expect(canMove(status, "cancelado", "entregador")).toBe(false);
    }
    for (const status of ["aguardando", "entregue", "recusado", "cancelado"] as const) {
      expect(storeCanCancel(status)).toBe(false);
    }
  });

  it("creates the order waiting for the store, with prices, notes and totals frozen", () => {
    const order = placed();
    expect(order.status).toBe("aguardando");
    expect(order.times).toEqual({ aguardando: "20:05" });
    expect(order.lines).toEqual([
      { itemId: "brasa-classico", qty: 2, note: "sem cebola", unitCents: 2890 },
      { itemId: "guarana-lata", qty: 1, unitCents: 650 },
    ]);
    expect([order.itemCount, order.itemsCents, order.deliveryCents, order.totalCents]).toEqual([
      3, 6430, 490, 6920,
    ]);
    expect(order.date).toBe("18 de dezembro");
    // Etapa 17: the full day (day, month and year).
    expect(order.day).toBe("2026-12-18");
    expect(isActive(order)).toBe(true);
  });

  it("walks the whole way to delivered, with the arrival time set on acceptance", () => {
    let order: Order | null = placed();
    order = moveOrder(order, "aceito", "loja", at("20:07"), { minutes: 25 });
    expect(order?.arrival).toBe("20:32");
    order = order && moveOrder(order, "preparando", "loja", at("20:10"));
    order = order && moveOrder(order, "pronto", "loja", at("20:22"), { called: "todos" });
    expect(order?.called).toBe("todos");
    order = order && moveOrder(order, "saiu", "loja", at("20:25"), { courier: rafael });
    expect(order?.courier).toEqual(rafael);
    expect(order?.picked).toBeUndefined();
    order = order && moveOrder(order, "chegou", "loja", at("20:31"));
    order = order && moveOrder(order, "entregue", "loja", at("20:33"), { code: "0457" });
    expect(order?.status).toBe("entregue");
    expect(order?.times).toEqual({
      aguardando: "20:05",
      aceito: "20:07",
      preparando: "20:10",
      pronto: "20:22",
      saiu: "20:25",
      chegou: "20:31",
      entregue: "20:33",
    });
    expect(order && isActive(order)).toBe(false);
  });

  it("refuses moves that skip a step or miss what they need", () => {
    const order = placed();
    expect(moveOrder(order, "preparando", "loja", at("20:06"))).toBeNull();
    expect(moveOrder(order, "aceito", "cliente", at("20:06"))).toBeNull();
    expect(moveOrder(order, "recusado", "loja", at("20:06"), { reason: " " })).toBeNull();
    // Etapa 27: Preparando no longer goes straight out; it passes through Pronto.
    const cooking = { ...order, status: "preparando" as const };
    expect(moveOrder(cooking, "saiu", "loja", at("20:06"), { courier: rafael })).toBeNull();
    const ready = { ...order, status: "pronto" as const };
    expect(moveOrder(ready, "saiu", "loja", at("20:06"))).toBeNull();
    const arrived = { ...order, status: "chegou" as const };
    expect(moveOrder(arrived, "entregue", "loja", at("20:06"), { code: "1234" })).toBeNull();
  });

  it("lets the customer cancel only while the store has not accepted", () => {
    const order = placed();
    expect(moveOrder(order, "cancelado", "cliente", at("20:06"))?.status).toBe("cancelado");
    const accepted = moveOrder(order, "aceito", "loja", at("20:06"), { minutes: 25 });
    expect(accepted && moveOrder(accepted, "cancelado", "cliente", at("20:07"))).toBeNull();
  });

  it("lets the store cancel an accepted order only with a reason (Etapa 33)", () => {
    const accepted = moveOrder(placed(), "aceito", "loja", at("20:06"), { minutes: 25 })!;
    expect(moveOrder(accepted, "cancelado", "loja", at("20:08"))).toBeNull();
    expect(moveOrder(accepted, "cancelado", "loja", at("20:08"), { reason: "  " })).toBeNull();
    const cancelled = moveOrder(accepted, "cancelado", "loja", at("20:08"), {
      reason: " Acabou um item ",
    });
    expect(cancelled?.status).toBe("cancelado");
    expect(cancelled?.cancelReason).toBe("Acabou um item");
    expect(cancelled && cancelledByStore(cancelled)).toBe(true);
    expect(cancelled && noticesFor(cancelled, "Brasa do Bairro")).toEqual([
      expect.objectContaining({
        title: "Pedido cancelado",
        text: `Brasa do Bairro cancelou o pedido ${accepted.number}: Acabou um item`,
      }),
    ]);
    // The customer's own cancel keeps no reason and creates no notice.
    const own = moveOrder(placed(), "cancelado", "cliente", at("20:06"))!;
    expect(cancelledByStore(own)).toBe(false);
    expect(noticesFor(own, "Brasa do Bairro")).toEqual([]);
    expect(cancelReasons).toEqual([
      "Acabou um item",
      "Cliente não atendeu",
      "Endereço não encontrado",
      "Outro motivo",
    ]);
  });

  it("lets only the store confirm the delivery without the code, with a reason (Etapa 34)", () => {
    const arrived = { ...placed(), status: "chegou" as const, courier: rafael };
    // Without a reason, the right code is still needed.
    expect(moveOrder(arrived, "entregue", "loja", at("20:33"), { noCodeReason: " " })).toBeNull();
    expect(moveOrder(arrived, "entregue", "loja", at("20:33"))).toBeNull();
    // The courier and the customer never confirm without the code.
    expect(
      moveOrder(arrived, "entregue", "entregador", at("20:33"), {
        noCodeReason: "Cliente sem o celular",
      }),
    ).toBeNull();
    expect(
      moveOrder(arrived, "entregue", "cliente", at("20:33"), {
        noCodeReason: "Cliente sem o celular",
      }),
    ).toBeNull();
    // Only from Chegou.
    expect(
      moveOrder({ ...arrived, status: "saiu" }, "entregue", "loja", at("20:33"), {
        noCodeReason: "Cliente sem o celular",
      }),
    ).toBeNull();
    const done = moveOrder(arrived, "entregue", "loja", at("20:33"), {
      noCodeReason: " Outra pessoa recebeu ",
    });
    expect(done?.status).toBe("entregue");
    expect(done?.noCodeReason).toBe("Outra pessoa recebeu");
    expect(done && deliveredWithoutCode(done)).toBe(true);
    // The same notices as a delivery with the code.
    expect(done && noticesFor(done, "Brasa do Bairro").map((n) => n.title)).toEqual([
      "Como foi a Brasa do Bairro?",
      "Pedido entregue",
    ]);
    // With the code, nothing is written down.
    const withCode = moveOrder(arrived, "entregue", "loja", at("20:33"), {
      code: arrived.deliveryCode,
    });
    expect(withCode && deliveredWithoutCode(withCode)).toBe(false);
    expect(noCodeReasons).toEqual([
      "Cliente sem o celular",
      "Outra pessoa recebeu",
      "Outro motivo",
    ]);
  });

  it("keeps the refusal reason", () => {
    const refused = moveOrder(placed(), "recusado", "loja", at("20:06"), {
      reason: "Loja cheia agora",
    });
    expect(refused?.refusalReason).toBe("Loja cheia agora");
  });
});

describe("pedido parado (Etapa 35)", () => {
  const waiting = { ...placed(), day: "2026-12-20", times: { aguardando: "20:05" } };
  const clock = (day: number, hours: number, minutes: number) =>
    new Date(2026, 11, day, hours, minutes, 30);

  it("is parado from 10 minutes in Aguardando a loja", () => {
    expect(STALLED_MINUTES).toBe(10);
    expect(waitingMinutes(waiting, clock(20, 20, 14))).toBe(9);
    expect(isStalled(waiting, clock(20, 20, 14))).toBe(false);
    expect(isStalled(waiting, clock(20, 20, 15))).toBe(true);
    // Made before midnight, seen after it.
    const late = { ...waiting, day: "2026-12-19", times: { aguardando: "23:58" } };
    expect(waitingMinutes(late, clock(20, 0, 9))).toBe(11);
    // A clock behind the order never gives negative minutes.
    expect(waitingMinutes(waiting, clock(20, 19, 0))).toBe(0);
  });

  it("only counts while the store has not answered", () => {
    for (const status of ["aceito", "recusado", "cancelado", "entregue"] as const) {
      expect(isStalled({ ...waiting, status }, clock(21, 12, 0))).toBe(false);
      expect(waitingMinutes({ ...waiting, status }, clock(21, 12, 0))).toBeNull();
    }
    // Damaged day or time: not parado.
    expect(isStalled({ ...waiting, day: "Hoje" }, clock(21, 12, 0))).toBe(false);
    expect(isStalled({ ...waiting, times: {} }, clock(21, 12, 0))).toBe(false);
  });

  it("writes the label for the store", () => {
    expect(waitingLabel(12)).toBe("Cliente esperando há 12 min");
    expect(waitingLabel(59)).toBe("Cliente esperando há 59 min");
    expect(waitingLabel(60)).toBe("Cliente esperando há mais de 1 hora");
  });
});

describe("order numbers, codes and times", () => {
  it("numbers the first new order 1043 and then counts up", () => {
    expect(nextOrderNumber(sampleOrders)).toBe("1043");
    expect(nextOrderNumber([...sampleOrders, placed()])).toBe("1044");
    expect(nextOrderNumber([])).toBe("1043");
  });

  it("makes delivery codes of 4 digits", () => {
    expect(newDeliveryCode(() => 0)).toBe("0000");
    expect(newDeliveryCode(() => 0.4821)).toBe("4821");
    expect(newDeliveryCode(() => 0.99999)).toBe("9999");
  });

  it("adds minutes to a clock time, past midnight too", () => {
    expect(addMinutes("19:10", 25)).toBe("19:35");
    expect(addMinutes("23:50", 25)).toBe("00:15");
  });
});

describe("notices and the last order", () => {
  it("tells the customer each step", () => {
    let order: Order | null = moveOrder(placed(), "aceito", "loja", at("20:07"), { minutes: 25 });
    expect(order && noticesFor(order, "Brasa do Bairro").map((n) => n.title)).toEqual([
      "Pedido aceito",
    ]);
    order = order && moveOrder(order, "preparando", "loja", at("20:10"));
    order = order && moveOrder(order, "pronto", "loja", at("20:20"));
    // Pronto para retirar creates no notice for the customer.
    expect(order && noticesFor(order, "Brasa do Bairro")).toEqual([]);
    order = order && moveOrder(order, "saiu", "loja", at("20:25"), { courier: rafael });
    expect(order && noticesFor(order, "Brasa do Bairro")[0]?.text).toBe(
      "Chega às 20:32. O código de entrega está no pedido.",
    );
    order = order && moveOrder(order, "chegou", "loja", at("20:31"));
    order = order && moveOrder(order, "entregue", "loja", at("20:33"), { code: "0457" });
    const last = order ? noticesFor(order, "Brasa do Bairro") : [];
    expect(last.map((n) => [n.title, n.opens])).toEqual([
      ["Como foi a Brasa do Bairro?", "avaliar"],
      ["Pedido entregue", "resumo"],
    ]);
    expect(last[1]?.text).toBe("Brasa do Bairro, R$ 69,20");
  });

  it("shows the newest delivered order as the last one", () => {
    // "Seu último pedido" counts only the customer's orders (Etapa 17).
    expect(lastDelivered(myOrders(sampleOrders))?.number).toBe("1031");
    expect(orderTitle(sampleOrders.find((o) => o.number === "1031") as Order)).toBe(
      "Clássico e batata",
    );
    expect(orderTitle({ lines: [{ itemId: "lasanha-da-casa", qty: 1 }] })).toBe("Lasanha da casa");
    expect(
      orderTitle({
        lines: [
          { itemId: "pao-caseiro", qty: 2 },
          { itemId: "queijo-minas", qty: 1 },
          { itemId: "leite-integral", qty: 3 },
        ],
      }),
    ).toBe("Pão caseiro e mais 2 itens");
  });
});

describe("store panel (fonte da verdade, telas 24 a 27)", () => {
  it("puts each step in its tab", () => {
    expect(orderStatuses.map((status) => `${status}:${tabOf(status)}`)).toEqual([
      "aguardando:novos",
      "aceito:preparo",
      "preparando:preparo",
      "pronto:preparo",
      "saiu:rua",
      "chegou:rua",
      "entregue:concluidos",
      "recusado:concluidos",
      "cancelado:concluidos",
    ]);
  });

  it("lists one store's orders per tab, newest first", () => {
    const novo = placed();
    const orders = [...sampleOrders, novo, { ...novo, number: "1044" }];
    const today = "2026-12-19";
    expect(ordersInTab(orders, "brasa-do-bairro", "novos").map((o) => o.number)).toEqual([
      "1044",
      "1043",
    ]);
    expect(ordersInTab(orders, "brasa-do-bairro", "rua").map((o) => o.number)).toEqual(["1042"]);
    // Concluídos: only the ones placed today (Etapa 17); 1031 was 7 days ago.
    expect(ordersInTab(orders, "brasa-do-bairro", "concluidos", today)).toEqual([]);
    expect(
      ordersInTab(orders, "brasa-do-bairro", "concluidos", "2026-12-12").map((o) => o.number),
    ).toContain("1031");
    // Today at the Cantina: one waiting, one being prepared and one delivered.
    const at = (slug: string, tab: PanelTabId) =>
      ordersInTab(orders, slug, tab, today).map((o) => o.number);
    expect(at("cantina-da-nona", "novos")).toEqual(["1041"]);
    expect(at("cantina-da-nona", "preparo")).toEqual(["1040"]);
    expect(at("cantina-da-nona", "concluidos")).toEqual(["1039"]);
    expect(at("mercado-sol", "concluidos")).toEqual(["1038"]);
  });

  it("counts the new orders of each store", () => {
    expect(newOrdersCount([...sampleOrders, placed()], "brasa-do-bairro")).toBe(1);
    expect(newOrdersCount(sampleOrders, "mercado-sol")).toBe(0);
  });

  it("offers the refusal reasons of the plan", () => {
    expect(refusalReasons).toEqual([
      "Sem um dos itens",
      "Loja cheia agora",
      "Fora da área de entrega",
      "Outro motivo",
    ]);
  });
});

describe("pedido com conta rachada", () => {
  it("guarda a divisão e cobra o total na entrega (versão 6)", () => {
    const cart = replaceCart([
      { itemId: "brasa-classico", qty: 2 },
      { itemId: "guarana-lata", qty: 1 },
    ]);
    let split = setFriendUnits(
      addFriend(noSplit, "João", "joao"),
      cart,
      "brasa-classico",
      "joao",
      1,
    );
    split = setFriendPaid(split, cart, "joao", true);
    const order = newOrder({
      number: "1043",
      cart,
      notes: {},
      address: "Rua das Flores, 120",
      payment: { method: "pix", cashCents: null },
      now: at("20:05"),
      code: "0457",
      split,
      customer: { name: "Marina", phone: "(35) 90000-0000" },
    });
    expect(order?.customer).toEqual({ name: "Marina", phone: "(35) 90000-0000" });
    expect(order?.split).toEqual({
      people: [
        { name: "Você", totalCents: 3785, paid: false },
        { name: "João", totalCents: 3135, paid: true },
      ],
    });
    // O João pagou a parte dele para a Marina: a loja cobra o pedido inteiro.
    expect(order && chargeAtDelivery(order)).toBe(6920);
    expect(order?.totalCents).toBe(6920);
  });

  it("pedido guardado antes da Etapa 32, com o Pix dos amigos descontado, cobra o total", () => {
    const old = {
      ...placed(),
      split: {
        people: [
          { name: "Você", totalCents: 1000, paid: false },
          { name: "Ana", totalCents: 500, paid: true },
        ],
        atDeliveryCents: 1000,
      },
    };
    expect(chargeAtDelivery(old)).toBe(old.totalCents);
  });

  it("sem amigos, não guarda divisão e cobra o total", () => {
    const order = placed();
    expect(order.split).toBeUndefined();
    expect(chargeAtDelivery(order)).toBe(order.totalCents);
  });
});

describe("store situation and orders (Etapa 12)", () => {
  it("refuses an order from a store that is not approved", () => {
    const suspended = moveStoreStatus(
      sampleCatalog,
      "brasa-do-bairro",
      "suspensa",
      "dono",
      "Reclamações de atraso.",
    )!;
    setCurrentCatalog(suspended);
    try {
      expect(() => placed()).toThrow();
    } finally {
      setCurrentCatalog(sampleCatalog);
    }
    expect(placed().status).toBe("aguardando");
  });
});

describe("Pronto para retirar (Etapa 27, seção 15.8)", () => {
  const cooking = (): Order => {
    let order: Order | null = moveOrder(placed(), "aceito", "loja", at("20:07"), { minutes: 25 });
    order = order && moveOrder(order, "preparando", "loja", at("20:10"));
    if (!order) throw new Error("the order should be cooking");
    return order;
  };

  it("guarda o horário do Pronto e quem foi chamado", () => {
    const ready = moveOrder(cooking(), "pronto", "loja", at("20:22"), { called: rafael });
    expect(ready?.status).toBe("pronto");
    expect(ready?.times.pronto).toBe("20:22");
    expect(ready && calledLabel(ready)).toBe("Chamado: Rafael");
    expect(ready && isActive(ready)).toBe(true);
    // Without anyone in the app, the store still marks it ready.
    const nobody = moveOrder(cooking(), "pronto", "loja", at("20:22"));
    expect(nobody && calledLabel(nobody)).toBe("Chamado: ninguém no app");
    expect(calledLabel({ called: "todos" })).toBe("Chamado: todos os disponíveis");
  });

  it("Chamar de novo troca quem foi chamado, só em Pronto para retirar", () => {
    const ready = moveOrder(cooking(), "pronto", "loja", at("20:22"), { called: "ninguem" })!;
    expect(callAgain(ready, "todos")?.called).toBe("todos");
    expect(callAgain(cooking(), "todos")).toBeNull();
  });

  it("o cliente não recebe aviso do Pronto; as 4 bolinhas não mudam", () => {
    const ready = moveOrder(cooking(), "pronto", "loja", at("20:22"))!;
    expect(noticesFor(ready, "Brasa do Bairro")).toEqual([]);
  });

  it("Peguei o pedido marca quem pegou; a loja escolhendo, não", () => {
    const ready = moveOrder(cooking(), "pronto", "loja", at("20:22"), { called: "todos" })!;
    const byCourier = moveOrder(ready, "saiu", "entregador", at("20:30"), { courier: rafael })!;
    expect(byCourier.picked).toBe(true);
    expect(pickedLabel(byCourier)).toBe("Rafael pegou o pedido às 20:30");
    const byStore = moveOrder(ready, "saiu", "loja", at("20:30"), { courier: rafael })!;
    expect(pickedLabel(byStore)).toBeNull();
    // The customer gets the same notice as when the store sends it.
    expect(noticesFor(byCourier, "Brasa do Bairro")[0]?.title).toBe("Rafael saiu com o seu pedido");
  });

  it("um chamado salvo com defeito vale como ninguém", () => {
    expect(calledOf({ called: { name: 1 } as never })).toBe("ninguem");
    expect(calledOf({})).toBe("ninguem");
    expect(calledOf({ called: rafael })).toEqual(rafael);
  });
});

describe("endereço completo do pedido (Etapa 28, seção 15.8)", () => {
  const place = {
    street: "Rua das Flores",
    number: "120",
    complement: "",
    district: "Centro",
    city: "Pouso Alegre",
    reference: "perto da praça",
  };

  it("o pedido guarda o endereço completo, congelado", () => {
    const order = newOrder({
      number: "1043",
      cart: replaceCart([{ itemId: "brasa-classico", qty: 1 }]),
      notes: {},
      address: "Rua das Flores, 120",
      place,
      payment: { method: "pix", cashCents: null },
      now: at("20:05"),
      code: "0457",
    })!;
    expect(order.place).toEqual(place);
    expect(order.place).not.toBe(place);
    expect(districtOf(order)).toBe("Centro");
    expect(placeLines(order)).toEqual({
      line: "Rua das Flores, 120",
      area: "Centro, Pouso Alegre",
      reference: "perto da praça",
    });
  });

  it("pedidos de antes guardam só o que tinham", () => {
    expect(placeLines({ address: "Rua das Flores, 120" })).toEqual({
      line: "Rua das Flores, 120",
      area: "",
      reference: "",
    });
    expect(districtOf({ place: { street: 1 } as never })).toBeNull();
  });

  it("os pedidos de exemplo têm bairro e cidade (os dos outros clientes, em Pouso Alegre)", () => {
    expect(sampleOrders.every((order) => order.place?.district && order.place.city)).toBe(true);
    expect(
      sampleOrders.filter((o) => o.otherCustomer).every((o) => o.place?.city === "Pouso Alegre"),
    ).toBe(true);
    expect(sampleOrders.find((o) => o.number === "1042")?.place?.reference).toBe("perto da praça");
  });
});

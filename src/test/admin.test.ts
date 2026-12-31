import { describe, expect, it } from "vitest";

import {
  ANSWER_LENGTH,
  OWNER_EMAIL,
  REASON_LENGTH,
  answerNotice,
  answerProblem,
  canMoveStatus,
  checkAnswer,
  checkReason,
  isAnswered,
  isOwner,
  itemCount,
  moveStoreStatus,
  newProblem,
  orderFilters,
  orderShares,
  orderTimeline,
  orderWhen,
  ordersIn,
  ownerSummary,
  problemDate,
  problemFilters,
  problemsIn,
  storeFilters,
  storesIn,
  isOwnerEmail,
  unansweredCount,
} from "@/lib/admin";
import {
  createStore,
  getStore,
  sampleCatalog,
  saveItem,
  setStoreOpen,
  type PlaceForm,
  type StoreForm,
} from "@/lib/catalog";
import { salesOf } from "@/lib/sales";
import { sampleOrdersFor, type StoreStatus } from "@/lib/sample-data";
import { myOrders } from "@/lib/account";

// The example orders of 19/12/2026, 20:00 (seção 14.8).
const sampleOrders = sampleOrdersFor(new Date(2026, 11, 19, 20, 0));

const statuses: StoreStatus[] = ["aguardando", "aprovada", "nao-aprovada", "suspensa"];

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

describe("situação da loja (fonte da verdade, seção 8)", () => {
  it("permite só as mudanças da tabela", () => {
    const allowed = statuses.flatMap((from) =>
      statuses.flatMap((to) =>
        (["dono", "loja"] as const)
          .filter((by) => canMoveStatus(from, to, by))
          .map((by) => `${from}>${to}:${by}`),
      ),
    );
    expect(allowed).toEqual([
      "aguardando>aprovada:dono",
      "aguardando>nao-aprovada:dono",
      "aprovada>suspensa:dono",
      "nao-aprovada>aguardando:loja",
      "suspensa>aprovada:dono",
    ]);
  });

  it("o motivo é obrigatório e tem até 200 letras", () => {
    expect(checkReason("  ")).toBe("Escreva o motivo.");
    expect(checkReason("a".repeat(REASON_LENGTH + 1))).toBe("O motivo pode ter até 200 letras.");
    expect(checkReason("a".repeat(REASON_LENGTH))).toBeNull();
    expect(moveStoreStatus(sampleCatalog, "brasa-do-bairro", "suspensa", "dono", "")).toBeNull();
  });

  it("loja nova espera; o dono aprova; ela abre quando quiser", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    expect(getStore(made.slug, made.catalog)?.status).toBe("aguardando");
    expect(moveStoreStatus(made.catalog, made.slug, "aprovada", "loja")).toBeNull();
    const approved = moveStoreStatus(made.catalog, made.slug, "aprovada", "dono")!;
    expect(getStore(made.slug, approved)).toMatchObject({ status: "aprovada", open: false });
    expect(getStore(made.slug, setStoreOpen(approved, made.slug, true))?.open).toBe(true);
  });

  it("não aprovar guarda o motivo; a loja pede nova análise", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    const refused = moveStoreStatus(
      made.catalog,
      made.slug,
      "nao-aprovada",
      "dono",
      "  Falta o endereço. ",
    )!;
    expect(getStore(made.slug, refused)).toMatchObject({
      status: "nao-aprovada",
      statusReason: "Falta o endereço.",
    });
    const again = moveStoreStatus(refused, made.slug, "aguardando", "loja")!;
    expect(getStore(made.slug, again)).toMatchObject({ status: "aguardando", statusReason: "" });
  });

  it("suspender fecha na hora; reativar volta para Aprovada, ainda fechada", () => {
    expect(getStore("brasa-do-bairro", sampleCatalog)?.open).toBe(true);
    const suspended = moveStoreStatus(
      sampleCatalog,
      "brasa-do-bairro",
      "suspensa",
      "dono",
      "Atrasos.",
    )!;
    expect(getStore("brasa-do-bairro", suspended)).toMatchObject({
      status: "suspensa",
      statusReason: "Atrasos.",
      open: false,
    });
    const back = moveStoreStatus(suspended, "brasa-do-bairro", "aprovada", "dono")!;
    expect(getStore("brasa-do-bairro", back)).toMatchObject({
      status: "aprovada",
      statusReason: "",
      open: false,
    });
  });

  it("filtros contam as lojas de cada situação, começando em Todas", () => {
    expect(storeFilters[0].id).toBe("todas");
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    expect(storesIn(made.catalog, "todas")).toHaveLength(6);
    expect(storesIn(made.catalog, "aguardando").map((s) => s.slug)).toEqual([made.slug]);
    expect(storesIn(made.catalog, "aprovada")).toHaveLength(5);
    expect(storesIn(made.catalog, "suspensa")).toHaveLength(0);
  });
});

describe("dono da Zupz (fonte da verdade, seção 8)", () => {
  it("o dono é só quem entra com o e-mail do dono", () => {
    expect(OWNER_EMAIL).toBe("dono@exemplo.com");
    expect(isOwner(true, " Dono@Exemplo.com ")).toBe(true);
    expect(isOwner(false, OWNER_EMAIL)).toBe(false);
    expect(isOwner(true, "marina@exemplo.com")).toBe(false);
  });

  it("ninguém pega o e-mail do dono", () => {
    expect(isOwnerEmail(" Dono@Exemplo.com ")).toBe(true);
    expect(isOwnerEmail("marina@exemplo.com")).toBe(false);
  });

  it("os números do Início batem com Vendas, loja por loja", () => {
    const summary = ownerSummary(sampleCatalog, sampleOrders);
    const slugs = sampleCatalog.stores.map((s) => s.slug);
    const sum = (pick: (one: ReturnType<typeof salesOf>) => number) =>
      slugs.reduce((total, slug) => total + pick(salesOf(sampleOrders, slug)), 0);
    expect(summary.zuptCents).toBe(sum((one) => one.zuptCents));
    expect(summary.itemsCents).toBe(sum((one) => one.itemsCents));
    expect(summary.delivered).toBe(sum((one) => one.orders.length));
    const going = ["aguardando", "aceito", "preparando", "saiu", "chegou"];
    expect(summary.inProgress).toBe(sampleOrders.filter((o) => going.includes(o.status)).length);
    expect(summary.approved).toBe(5);
    expect(summary.waiting).toBe(0);
  });

  it("conta os itens da loja", () => {
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    expect(itemCount(made.catalog, made.slug)).toBe(0);
    const saved = saveItem(made.catalog, made.slug, null, {
      name: "Pizza calabresa",
      description: "Molho, mussarela e calabresa",
      price: "4590",
      section: "Pizzas",
      photo: "",
      available: true,
    });
    expect(saved && itemCount(saved.catalog, made.slug)).toBe(1);
  });
});

describe("pedidos e problemas do dono (Etapa 13)", () => {
  const going = sampleOrders.find((one) => one.number === "1042")!;
  const reported = (number: string, answer?: string | null) => {
    const order = sampleOrders.find((one) => one.number === number)!;
    return {
      ...order,
      problem: {
        ...newProblem({ reason: "Veio faltando", text: "Faltou a batata.", photo: null }, now),
        ...(answer === undefined ? {} : { answer }),
      },
    };
  };
  const now = new Date("2026-12-19T20:15:00");

  it("filtros de Pedidos: em andamento, entregues, recusados e cancelados, com problema", () => {
    // Marina's orders (the other customers' examples are counted in the tests of Etapa 17).
    const orders = [...myOrders(sampleOrders).filter((o) => o.number !== "1031"), reported("1031")];
    expect(orderFilters.map((f) => f.id)[0]).toBe("em-andamento");
    expect(ordersIn(orders, "em-andamento").map((o) => o.number)).toEqual(["1042"]);
    expect(ordersIn(orders, "entregues").map((o) => o.number)).toEqual(["1031", "1024", "1017"]);
    expect(ordersIn(orders, "recusados")).toHaveLength(0);
    expect(ordersIn(orders, "com-problema").map((o) => o.number)).toEqual(["1031"]);
    const cancelled = { ...going, number: "1050", status: "cancelado" as const };
    expect(ordersIn([cancelled], "recusados").map((o) => o.number)).toEqual(["1050"]);
  });

  it("cartão do pedido: a hora para os de hoje, o dia para os outros", () => {
    const today = { ...going, date: "19 de dezembro", times: { aguardando: "19:10" } };
    expect(orderWhen(today, "2026-12-19")).toBe("19:10");
    expect(orderWhen(today, "2026-12-20")).toBe("19 de dezembro");
    const old = sampleOrders.find((o) => o.number === "1024")!;
    expect(orderWhen(old, "2026-12-19")).toBe("8 de dezembro");
  });

  it("relato novo fica Sem resposta, com a data em que foi enviado", () => {
    const report = newProblem(
      { reason: "Não chegou", text: "", photo: "data:image/jpeg;base64,AA" },
      now,
    );
    expect(report).toEqual({
      reason: "Não chegou",
      text: "",
      photo: "data:image/jpeg;base64,AA",
      date: "19 de dezembro",
      answer: null,
    });
    expect(isAnswered(report)).toBe(false);
  });

  it("responder: texto obrigatório, até 300 letras, e não muda mais", () => {
    expect(checkAnswer("  ")).toBe("Escreva a resposta.");
    expect(checkAnswer("a".repeat(ANSWER_LENGTH + 1))).toBe("A resposta pode ter até 300 letras.");
    expect(checkAnswer("a".repeat(ANSWER_LENGTH))).toBeNull();
    const order = reported("1031");
    expect(answerProblem(order, "")).toBeNull();
    const answered = answerProblem(order, "  Vamos devolver o valor da batata. ")!;
    expect(answered.problem).toMatchObject({ answer: "Vamos devolver o valor da batata." });
    expect(isAnswered(answered.problem!)).toBe(true);
    expect(answerProblem(answered, "Outra resposta")).toBeNull();
    expect(answerProblem(going, "Sem relato")).toBeNull();
  });

  it("aviso do cliente: A Zupz respondeu o seu relato, com a resposta, abre o Resumo", () => {
    expect(answerNotice(reported("1031"), now)).toBeNull();
    const answered = answerProblem(reported("1031"), "Vamos devolver o valor.")!;
    expect(answerNotice(answered, now)).toMatchObject({
      id: "1031-resposta",
      title: "A Zupz respondeu o seu relato",
      text: "Vamos devolver o valor.",
      opens: "resumo",
      orderNumber: "1031",
      when: "20:15",
      unread: true,
    });
  });

  it("Problemas: Sem resposta e Respondidos; um relato novo volta para Sem resposta", () => {
    const answered = answerProblem(reported("1031"), "Resolvido.")!;
    const orders = [answered, reported("1024")];
    expect(problemFilters[0]?.id).toBe("sem-resposta");
    expect(problemsIn(orders, "sem-resposta").map((o) => o.number)).toEqual(["1024"]);
    expect(problemsIn(orders, "respondidos").map((o) => o.number)).toEqual(["1031"]);
    expect(unansweredCount(orders)).toBe(1);
    const again = {
      ...answered,
      problem: newProblem({ reason: "Outro", text: "De novo.", photo: null }, now),
    };
    expect(problemsIn([again], "sem-resposta").map((o) => o.number)).toEqual(["1031"]);
  });

  it("relato antigo (antes da Etapa 13) fica Sem resposta e usa o dia do pedido", () => {
    const old = sampleOrders.find((o) => o.number === "1024")!;
    const withOld = { ...old, problem: { reason: "Veio errado", text: "", photo: null } };
    expect(isAnswered(withOld.problem)).toBe(false);
    expect(problemDate(withOld)).toBe(old.date);
    expect(unansweredCount([withOld])).toBe(1);
  });

  it("divisão do pedido: parte da loja, 8% da Zupz e taxa do entregador", () => {
    const order = going;
    const shares = orderShares(order);
    expect(shares.zuptCents).toBe(Math.round(order.itemsCents * 0.08));
    expect(shares.storeCents + shares.zuptCents).toBe(order.itemsCents);
    expect(shares.courierCents).toBe(order.deliveryCents);
  });

  it("etapa e horários na ordem das etapas", () => {
    const order = {
      ...going,
      times: { saiu: "19:40", aguardando: "19:10", aceito: "19:12" },
    };
    expect(orderTimeline(order)).toEqual([
      { status: "aguardando", time: "19:10" },
      { status: "aceito", time: "19:12" },
      { status: "saiu", time: "19:40" },
    ]);
  });
});

// Ideia 6 do cardápio (pedido do dono, 28/12/2026: "Sim, pode fazer os cartões separados no
// automático"): débito, crédito e Pix na maquininha separados. A loja marca o que a maquininha
// aceita; o cliente escolhe; o tipo vai no pedido, na impressão e nos financeiros. Os pedidos
// de antes, sem o tipo, continuam "Cartão".
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  cardNotAccepted,
  cleanPayment,
  noSplit,
  paymentText,
  type Cart,
  type Payment,
} from "@/lib/cart";
import {
  acceptedMethods,
  cardKindsOf,
  getStore,
  paymentsText,
  readStorePayments,
  sampleCatalog,
  saveStorePayments,
} from "@/lib/catalog";
import { salesByPayment } from "@/lib/finance";
import { placeCheck, type PlaceInput } from "@/lib/order-check";
import type { Order } from "@/lib/orders";
import { sampleAddresses, type StorePayments } from "@/lib/sample-data";

const address = sampleAddresses[0]!;
const customer = { name: "Marina", phone: "(11) 98888-0000" };
const lunch = new Date(2026, 11, 22, 12, 0);
const cart: Cart = { storeSlug: "cantina-da-nona", items: { "lasanha-da-casa": 1 } };
const input = (payment: Payment): PlaceInput => ({
  cart,
  notes: {},
  address,
  payment,
  split: noSplit,
});
const withPayments = (payments: StorePayments) => ({
  ...sampleCatalog,
  stores: sampleCatalog.stores.map((store) =>
    store.slug === "cantina-da-nona" ? { ...store, payments } : store,
  ),
});

describe("a loja: o que a maquininha aceita", () => {
  it("sem a escolha guardada (lojas de antes): débito e crédito", () => {
    expect(cardKindsOf({ payments: { cartao: true, dinheiro: true } })).toEqual([
      "debito",
      "credito",
    ]);
    expect(cardKindsOf({ payments: { cartao: false, dinheiro: true } })).toEqual([]);
  });

  it("guarda só os tipos certos, na ordem do app", () => {
    const changed = saveStorePayments(sampleCatalog, "cantina-da-nona", {
      cartao: true,
      dinheiro: true,
      cartoes: ["pix-maquininha", "debito", "debito"],
    });
    expect(getStore("cantina-da-nona", changed)!.payments.cartoes).toEqual([
      "debito",
      "pix-maquininha",
    ]);
  });

  it("Cartão ligado sem nenhum tipo não vale como Cartão", () => {
    const store = { payments: { cartao: true, dinheiro: true, cartoes: [] } };
    expect(acceptedMethods(store)).toEqual(["pix", "dinheiro"]);
  });

  it("lê do banco sem campo errado", () => {
    expect(
      readStorePayments({ cartao: true, dinheiro: false, cartoes: ["credito", "x", 3] }),
    ).toEqual({ cartao: true, dinheiro: false, cartoes: ["credito"] });
    expect(readStorePayments(null)).toEqual({ cartao: true, dinheiro: true });
    expect(readStorePayments({ cartao: false })).toEqual({ cartao: false, dinheiro: true });
  });

  it("o texto curto (resumo e Dados da loja) continua o de antes", () => {
    expect(
      paymentsText({ payments: { cartao: true, dinheiro: true, cartoes: ["pix-maquininha"] } }),
    ).toBe("Pix, cartão e dinheiro");
  });
});

describe("o cliente: escolher e ver o tipo", () => {
  it("o texto do pagamento, na entrega e na retirada", () => {
    expect(paymentText({ method: "cartao", card: "debito" }, false)).toBe(
      "Cartão de débito na entrega",
    );
    expect(paymentText({ method: "cartao", card: "credito" }, true)).toBe(
      "Cartão de crédito na retirada",
    );
    expect(paymentText({ method: "cartao", card: "pix-maquininha" }, false)).toBe(
      "Pix na maquininha, na entrega",
    );
    // Os pedidos de antes, e o Pix e o Dinheiro, como antes.
    expect(paymentText({ method: "cartao" }, false)).toBe("Cartão na entrega");
    expect(paymentText({ method: "pix" }, true)).toBe("Pix na retirada");
  });

  it("a sacola pede o tipo e só aceita o que a maquininha da loja aceita", () => {
    expect(cardNotAccepted({ method: "cartao" }, ["debito"])).toBe(
      "Escolha o tipo do cartão: toque em Trocar.",
    );
    expect(cardNotAccepted({ method: "cartao", card: "credito" }, ["debito"])).toBe(
      "Esta loja não aceita cartão de crédito. Troque a forma de pagamento.",
    );
    expect(cardNotAccepted({ method: "cartao", card: "pix-maquininha" }, ["debito"])).toBe(
      "Esta loja não aceita Pix na maquininha. Troque a forma de pagamento.",
    );
    expect(cardNotAccepted({ method: "cartao", card: "debito" }, ["debito"])).toBeNull();
    expect(cardNotAccepted({ method: "pix" }, [])).toBeNull();
  });

  it("o pagamento guardado leva só os campos certos", () => {
    expect(cleanPayment({ method: "cartao", cashCents: null, card: "credito" })).toEqual({
      method: "cartao",
      cashCents: null,
      card: "credito",
    });
    expect(cleanPayment({ method: "pix", cashCents: null, card: "credito" })).toEqual({
      method: "pix",
      cashCents: null,
    });
    const wrong = { method: "cartao", cashCents: null, card: "outro" } as unknown as Payment;
    expect(cleanPayment(wrong)).toEqual({ method: "cartao", cashCents: null });
  });
});

describe("o servidor confere o tipo", () => {
  const onlyDebit = withPayments({ cartao: true, dinheiro: true, cartoes: ["debito"] });

  it("o tipo que a maquininha aceita vai com o pedido", () => {
    const result = placeCheck(
      input({ method: "cartao", cashCents: null, card: "debito" }),
      onlyDebit,
      customer,
      lunch,
    );
    expect("order" in result && result.order.payment).toEqual({
      method: "cartao",
      cashCents: null,
      card: "debito",
    });
  });

  it("o tipo que a maquininha não aceita é recusado", () => {
    for (const card of ["credito", "pix-maquininha", "outro"]) {
      const payment = { method: "cartao", cashCents: null, card } as unknown as Payment;
      expect(placeCheck(input(payment), onlyDebit, customer, lunch)).toEqual({
        problem: "forma-de-pagamento",
      });
    }
  });

  it("o app de antes (Cartão sem o tipo) continua fazendo o pedido", () => {
    const result = placeCheck(
      input({ method: "cartao", cashCents: null }),
      onlyDebit,
      customer,
      lunch,
    );
    expect("order" in result && result.order.payment).toEqual({
      method: "cartao",
      cashCents: null,
    });
  });
});

describe("os financeiros: cada tipo separado", () => {
  const order = (payment: Payment, totalCents: number) =>
    ({ status: "entregue", payment, totalCents }) as unknown as Order;

  it("cada tipo com pedidos tem a sua linha; os de antes ficam em Cartão", () => {
    const rows = salesByPayment([
      order({ method: "cartao", cashCents: null, card: "debito" }, 1000),
      order({ method: "cartao", cashCents: null, card: "debito" }, 500),
      order({ method: "cartao", cashCents: null, card: "pix-maquininha" }, 700),
      order({ method: "cartao", cashCents: null }, 300),
      order({ method: "pix", cashCents: null }, 200),
    ]);
    expect(rows.map((row) => [row.name, row.orders, row.cents])).toEqual([
      ["Pix", 1, 200],
      ["Cartão de débito", 2, 1500],
      ["Pix na maquininha", 1, 700],
      ["Cartão", 1, 300],
      ["Dinheiro", 0, 0],
    ]);
  });

  it("sem cartão nenhum, as três linhas de sempre", () => {
    expect(salesByPayment([]).map((row) => row.name)).toEqual(["Pix", "Cartão", "Dinheiro"]);
  });
});

describe("as telas", () => {
  const read = (path: string) => readFileSync(path, "utf8");

  it("a loja marca o que a maquininha aceita, pelo menos um", () => {
    const screen = read("src/routes/painel.$slug_.pagamentos.tsx");
    expect(screen).toContain("A maquininha aceita");
    expect(screen).toContain('role="checkbox"');
    expect(screen).toContain("{NO_CARD_KIND}");
    expect(screen).toContain("disabled={noKind}");
  });

  it("o cliente escolhe o tipo, e a sacola, o pedido, a impressão e o entregador mostram", () => {
    expect(read("src/routes/pagamento.tsx")).toContain("Na maquininha");
    expect(read("src/routes/sacola.tsx")).toContain("cardNotAccepted(payment, cardKindsOf(store))");
    expect(read("src/lib/print.ts")).toContain("paymentText(ticket.payment, pickup)");
    expect(read("src/routes/entregador.entrega.$numero.tsx")).toContain(
      "paymentText(order.payment, false)",
    );
    expect(read("src/routes/loja.$slug_.sobre.tsx")).toContain(
      '"pix-maquininha": { name: "Pix na maquininha"',
    );
  });
});

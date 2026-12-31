import { describe, expect, it } from "vitest";

import { paymentNotAccepted } from "@/lib/cart";
import {
  acceptedMethods,
  createStore,
  getStore,
  paymentsText,
  sampleCatalog,
  saveStorePayments,
  setNewOrderSound,
  type PlaceForm,
  type StoreForm,
} from "@/lib/catalog";
import {
  RING_EVERY_MS,
  shouldRing,
  showSoundBanner,
  titleWithCount,
  waitingNumbers,
} from "@/lib/new-order-sound";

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

describe("formas de pagamento da loja (seção 14.8)", () => {
  it("lojas de exemplo e lojas novas aceitam as três e tocam o som", () => {
    for (const store of sampleCatalog.stores) {
      expect(acceptedMethods(store)).toEqual(["pix", "cartao", "dinheiro"]);
      expect(store.newOrderSound).toBe(true);
    }
    const made = createStore(sampleCatalog, pizzaria, lugar, "loja@exemplo.com")!;
    const store = getStore(made.slug, made.catalog)!;
    expect(acceptedMethods(store)).toEqual(["pix", "cartao", "dinheiro"]);
    expect(store.newOrderSound).toBe(true);
  });

  it("o Pix é sempre aceito", () => {
    expect(acceptedMethods({ payments: { cartao: false, dinheiro: false } })).toEqual(["pix"]);
    expect(acceptedMethods({ payments: { cartao: true, dinheiro: false } })).toEqual([
      "pix",
      "cartao",
    ]);
    expect(acceptedMethods({ payments: { cartao: false, dinheiro: true } })).toEqual([
      "pix",
      "dinheiro",
    ]);
  });

  it("escreve o texto da linha das Configurações da loja", () => {
    expect(paymentsText({ payments: { cartao: true, dinheiro: true } })).toBe(
      "Pix, cartão e dinheiro",
    );
    expect(paymentsText({ payments: { cartao: true, dinheiro: false } })).toBe("Pix e cartão");
    expect(paymentsText({ payments: { cartao: false, dinheiro: true } })).toBe("Pix e dinheiro");
    expect(paymentsText({ payments: { cartao: false, dinheiro: false } })).toBe("Pix");
  });

  it("Salvar guarda Cartão e Dinheiro só da loja escolhida", () => {
    const changed = saveStorePayments(sampleCatalog, "brasa-do-bairro", {
      cartao: true,
      dinheiro: false,
    });
    // Ideia 6: with no kinds sent, the maquininha keeps débito and crédito.
    expect(getStore("brasa-do-bairro", changed)!.payments).toEqual({
      cartao: true,
      dinheiro: false,
      cartoes: ["debito", "credito"],
    });
    expect(getStore("cantina-da-nona", changed)!.payments).toEqual({
      cartao: true,
      dinheiro: true,
    });
    expect(getStore("brasa-do-bairro", sampleCatalog)!.payments).toEqual({
      cartao: true,
      dinheiro: true,
    });
  });

  it("o interruptor Som de pedido novo liga e desliga", () => {
    const off = setNewOrderSound(sampleCatalog, "brasa-do-bairro", false);
    expect(getStore("brasa-do-bairro", off)!.newOrderSound).toBe(false);
    expect(getStore("mercado-sol", off)!.newOrderSound).toBe(true);
    expect(
      getStore("brasa-do-bairro", setNewOrderSound(off, "brasa-do-bairro", true))!.newOrderSound,
    ).toBe(true);
  });

  it("a Sacola avisa quando a forma escolhida não é aceita", () => {
    expect(paymentNotAccepted("dinheiro", ["pix", "cartao"])).toBe(
      "Esta loja não aceita dinheiro. Troque a forma de pagamento.",
    );
    expect(paymentNotAccepted("cartao", ["pix", "dinheiro"])).toBe(
      "Esta loja não aceita cartão. Troque a forma de pagamento.",
    );
    expect(paymentNotAccepted("pix", ["pix"])).toBeNull();
    expect(paymentNotAccepted("cartao", ["pix", "cartao", "dinheiro"])).toBeNull();
  });
});

describe("som de pedido novo (seção 14.8)", () => {
  const orders = [
    { number: "1050", storeSlug: "brasa-do-bairro", status: "aguardando" as const },
    { number: "1049", storeSlug: "brasa-do-bairro", status: "aceito" as const },
    { number: "1048", storeSlug: "cantina-da-nona", status: "aguardando" as const },
  ];

  it("toca a cada 10 segundos", () => {
    expect(RING_EVERY_MS).toBe(10_000);
  });

  it("conta só os pedidos da loja em Aguardando a loja", () => {
    expect(waitingNumbers(orders, "brasa-do-bairro")).toEqual(["1050"]);
    expect(waitingNumbers(orders, "mercado-sol")).toEqual([]);
  });

  it("toca com pedido esperando, som ligado e depois de um toque no painel", () => {
    const base = { waiting: ["1050"], soundOn: true, unlocked: true, silenced: [] };
    expect(shouldRing(base)).toBe(true);
    expect(shouldRing({ ...base, waiting: [] })).toBe(false);
    expect(shouldRing({ ...base, soundOn: false })).toBe(false);
    expect(shouldRing({ ...base, unlocked: false })).toBe(false);
  });

  it("Silenciar para o som até chegar outro pedido novo", () => {
    const base = { waiting: ["1050"], soundOn: true, unlocked: true, silenced: ["1050"] };
    expect(shouldRing(base)).toBe(false);
    expect(shouldRing({ ...base, waiting: ["1051", "1050"] })).toBe(true);
  });

  it("mostra a faixa de ativar o som só com o som ligado e sem toque", () => {
    expect(showSoundBanner({ soundOn: true, unlocked: false })).toBe(true);
    expect(showSoundBanner({ soundOn: true, unlocked: true })).toBe(false);
    expect(showSoundBanner({ soundOn: false, unlocked: false })).toBe(false);
  });

  it("põe o número de pedidos esperando no título da aba", () => {
    expect(titleWithCount("Pedidos da loja", 2)).toBe("(2) Pedidos da loja");
    expect(titleWithCount("(2) Pedidos da loja", 3)).toBe("(3) Pedidos da loja");
    expect(titleWithCount("(3) Pedidos da loja", 0)).toBe("Pedidos da loja");
    expect(titleWithCount("Itens da loja", 0)).toBe("Itens da loja");
  });
});

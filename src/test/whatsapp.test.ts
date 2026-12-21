import { describe, expect, it } from "vitest";

import { getStore, sampleCatalog, saveStoreWhatsapp } from "@/lib/catalog";
import {
  WHATSAPP_ON,
  botMenu,
  checkWhatsapp,
  cleanWhatsapp,
  customerMessage,
  defaultWhatsapp,
  messagesFor,
  newOrderMessage,
  readWhatsapp,
  whatsappNumber,
  whatsappOf,
  whatsappText,
} from "@/lib/whatsapp";

// Etapa 43 (seção 16.17): the base of the WhatsApp automático, without sending.
const brasa = getStore("brasa-do-bairro", sampleCatalog)!;
const order = {
  number: "1042",
  totalCents: 5890,
  arrival: "19:40",
  refusalReason: null,
  status: "aceito" as const,
};
const marina = { phone: "(35) 90000-0000", whatsapp: true };

describe("WhatsApp automático: o que a loja escolhe", () => {
  it("nada é enviado até a Zupt ligar o WhatsApp", () => {
    expect(WHATSAPP_ON).toBe(false);
  });

  it("a loja que não salvou: os 3 avisos ligados, o resto desligado", () => {
    const settings = whatsappOf(brasa);
    expect(settings).toEqual(defaultWhatsapp(brasa));
    expect(settings.customer).toEqual({ aceito: true, saiu: true, entregue: true });
    expect(settings.newOrder).toBe(false);
    expect(settings.newOrderPhone).toBe(brasa.phone);
    expect(settings.bot).toBe(false);
    expect(whatsappText(settings)).toBe("4 avisos para o cliente · atendimento desligado");
  });

  it("a linha das Configurações conta o aviso de recusado ou cancelado, que sempre vai", () => {
    const settings = {
      ...defaultWhatsapp(brasa),
      customer: { aceito: false, saiu: false, entregue: false },
      bot: true,
    };
    expect(whatsappText(settings)).toBe("1 aviso para o cliente · atendimento ligado");
  });

  it("Salvar confere o celular só com o pedido novo ligado", () => {
    const off = { ...defaultWhatsapp(brasa), newOrderPhone: "123" };
    expect(checkWhatsapp(off)).toEqual({});
    expect(checkWhatsapp({ ...off, newOrder: true })).toEqual({
      newOrderPhone: "Digite o celular com DDD: 11 números.",
    });
    const long = { ...defaultWhatsapp(brasa), bot: true, welcome: "a".repeat(301) };
    expect(checkWhatsapp(long).welcome).toBe("A mensagem pode ter até 300 letras.");
  });

  it("guarda o celular arrumado e a mensagem sem espaços sobrando", () => {
    const saved = cleanWhatsapp({
      ...defaultWhatsapp(brasa),
      newOrder: true,
      newOrderPhone: "35999990000",
      welcome: "  Oi!  ",
    });
    expect(saved.newOrderPhone).toBe("(35) 99999-0000");
    expect(saved.welcome).toBe("Oi!");
  });

  it("salva na loja, sem mexer nas outras", () => {
    const next = saveStoreWhatsapp(sampleCatalog, "brasa-do-bairro", {
      ...defaultWhatsapp(brasa),
      bot: true,
      customer: { aceito: false, saiu: true, entregue: true },
    });
    expect(getStore("brasa-do-bairro", next)?.whatsapp?.bot).toBe(true);
    expect(getStore("brasa-do-bairro", next)?.whatsapp?.customer.aceito).toBe(false);
    expect(getStore("cantina-da-nona", next)?.whatsapp).toBeUndefined();
  });
});

describe("WhatsApp automático: os textos", () => {
  it("os avisos do cliente levam o nome da loja", () => {
    expect(customerMessage("aceito", order, "Brasa do Bairro")).toBe(
      "Brasa do Bairro: seu pedido 1042 foi aceito e já vai ser preparado.",
    );
    expect(customerMessage("saiu", order, "Brasa do Bairro")).toBe(
      "Brasa do Bairro: seu pedido 1042 saiu para entrega e chega às 19:40. O código de entrega está no app.",
    );
    expect(customerMessage("entregue", order, "Brasa do Bairro")).toBe(
      "Brasa do Bairro: seu pedido 1042 foi entregue (R$ 58,90). Bom apetite! Avalie o pedido no app.",
    );
    expect(
      customerMessage("cancelado", { ...order, cancelReason: "Acabou o item" }, "Brasa do Bairro"),
    ).toBe("Brasa do Bairro cancelou o seu pedido 1042: Acabou o item");
  });

  it("o pedido novo para a loja", () => {
    expect(newOrderMessage(order)).toBe(
      "Pedido novo no Zupt: 1042, R$ 58,90. Abra o painel para aceitar.",
    );
  });

  it("o menu do robô, com a boas-vindas da loja ou a de sempre", () => {
    expect(botMenu({ welcome: "" }, "Brasa do Bairro")).toBe(
      "Olá! Aqui é a Brasa do Bairro.\nResponda com o número:\n1. Onde está meu pedido?\n2. Ver o cardápio\n3. Horário da loja\n4. Falar com a loja",
    );
    expect(botMenu({ welcome: " Boa noite! " }, "Brasa do Bairro").split("\n")[0]).toBe(
      "Boa noite!",
    );
  });

  it("o número do WhatsApp com o 55 do Brasil", () => {
    expect(whatsappNumber("(35) 99801-1020")).toBe("5535998011020");
    expect(whatsappNumber("123")).toBeNull();
  });
});

describe("WhatsApp automático: quem recebe o quê", () => {
  it("só o cliente que ligou Avisos pelo WhatsApp recebe", () => {
    expect(messagesFor(order, brasa, { ...marina, whatsapp: false })).toEqual([]);
    expect(messagesFor(order, brasa, marina)).toEqual([
      { to: "5535900000000", text: customerMessage("aceito", order, brasa.name) },
    ]);
  });

  it("o aviso que a loja desligou não vai", () => {
    const store = {
      ...brasa,
      whatsapp: {
        ...defaultWhatsapp(brasa),
        customer: { aceito: false, saiu: true, entregue: true },
      },
    };
    expect(messagesFor(order, store, marina)).toEqual([]);
    expect(messagesFor({ ...order, status: "saiu" }, store, marina)).toHaveLength(1);
  });

  it("recusado sempre vai; cancelado, só quando a loja cancelou com motivo", () => {
    const store = {
      ...brasa,
      whatsapp: {
        ...defaultWhatsapp(brasa),
        customer: { aceito: false, saiu: false, entregue: false },
      },
    };
    expect(messagesFor({ ...order, status: "recusado" }, store, marina)).toHaveLength(1);
    expect(
      messagesFor({ ...order, status: "cancelado", cancelReason: "Acabou o item" }, store, marina),
    ).toHaveLength(1);
    // The customer who cancelled himself gets nothing.
    expect(messagesFor({ ...order, status: "cancelado" }, store, marina)).toEqual([]);
  });

  it("as etapas do meio não mandam nada", () => {
    for (const status of ["preparando", "pronto", "chegou"] as const) {
      expect(messagesFor({ ...order, status }, brasa, marina)).toEqual([]);
    }
  });

  it("o pedido novo vai para o celular da loja, quando ela ligou", () => {
    const waiting = { ...order, status: "aguardando" as const };
    expect(messagesFor(waiting, brasa, marina)).toEqual([]);
    const store = {
      ...brasa,
      whatsapp: { ...defaultWhatsapp(brasa), newOrder: true, newOrderPhone: "(35) 99801-1020" },
    };
    expect(messagesFor(waiting, store, marina)).toEqual([
      { to: "5535998011020", text: newOrderMessage(order) },
    ]);
  });

  it("lê o que foi guardado e arruma o que vier estragado", () => {
    expect(readWhatsapp(null)).toBeUndefined();
    expect(readWhatsapp({ customer: { saiu: false }, bot: "sim", welcome: 3 })).toEqual({
      customer: { aceito: true, saiu: false, entregue: true },
      newOrder: false,
      newOrderPhone: "",
      bot: false,
      welcome: "",
    });
  });
});

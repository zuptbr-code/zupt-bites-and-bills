import { describe, expect, it } from "vitest";

import { sampleCatalog, saveStorePrinter } from "@/lib/catalog";
import { formatBRL } from "@/lib/cart";
import { chargeAtDelivery, type Order } from "@/lib/orders";
import {
  defaultPrinter,
  encodeCp850,
  escposBytes,
  lineWidth,
  printerText,
  readPrinter,
  ticketHtml,
  ticketLines,
  ticketOf,
  ticketText,
  withoutAccents,
  wrapText,
} from "@/lib/print";
import { sampleOrdersFor, testTicket } from "@/lib/sample-data";

const today = new Date(2026, 11, 19, 19, 30);
const orders = sampleOrdersFor(today);
const find = (test: (order: Order) => boolean) => {
  const order = orders.find(test);
  if (!order) throw new Error("sem pedido de exemplo");
  return order;
};

describe("Impressora (Etapa 24)", () => {
  it("começa em 58 mm, janela de impressão, 1 via e os dois interruptores desligados", () => {
    expect(defaultPrinter).toEqual({
      paper: 58,
      mode: "janela",
      copies: 1,
      printOnAccept: false,
      noAccents: false,
      ingredients: false,
      message: "",
      size: "normal",
    });
    expect(readPrinter(undefined)).toBeNull();
    expect(readPrinter({ paper: 80, mode: "direto", copies: 2, printOnAccept: true })).toEqual({
      paper: 80,
      mode: "direto",
      copies: 2,
      printOnAccept: true,
      noAccents: false,
      ingredients: false,
      message: "",
      size: "normal",
    });
    expect(readPrinter({ paper: 70, mode: "fax", copies: 5 })).toEqual(defaultPrinter);
  });

  it("texto da linha nas Configurações da loja", () => {
    expect(printerText(null)).toBe("Não configurada");
    expect(printerText(defaultPrinter)).toBe("58 mm, janela de impressão");
    expect(printerText({ ...defaultPrinter, paper: 80, mode: "direto" })).toBe(
      "80 mm, ligar direto",
    );
  });

  it("Salvar guarda a impressora da loja", () => {
    const next = saveStorePrinter(sampleCatalog, "brasa-do-bairro", {
      ...defaultPrinter,
      paper: 80,
      copies: 2,
    });
    expect(next.stores.find((store) => store.slug === "brasa-do-bairro")?.printer).toEqual({
      ...defaultPrinter,
      paper: 80,
      copies: 2,
    });
    expect(sampleCatalog.stores.every((store) => store.printer === null)).toBe(true);
  });

  it("58 mm = 32 letras por linha; 80 mm = 48", () => {
    expect(lineWidth(58)).toBe(32);
    expect(lineWidth(80)).toBe(48);
  });

  it("o que não cabe passa para a linha de baixo", () => {
    expect(wrapText("Rua das Acácias, 45, apartamento 302, bloco B", 20)).toEqual([
      "Rua das Acácias, 45,",
      "apartamento 302,",
      "bloco B",
    ]);
    expect(wrapText("Supercalifragilisticexpialidoce", 10)).toEqual([
      "Supercalif",
      "ragilistic",
      "expialidoc",
      "e",
    ]);
    expect(wrapText("", 10)).toEqual([""]);
  });

  it("sem acentos: ã vira a, ç vira c e assim por diante", () => {
    expect(withoutAccents("Pão de queijo, açaí, Guaraná — João")).toBe(
      "Pao de queijo, acai, Guarana - Joao",
    );
    expect(withoutAccents("Nº 5 · “ótimo”")).toBe('No 5 - "otimo"');
  });

  for (const paper of [58, 80] as const) {
    it(`comanda de ${paper} mm: tudo o que a seção 14.8 manda, no tamanho do papel`, () => {
      const order = find((one) => Boolean(one.split) && Boolean(one.customer?.phone));
      const ticket = ticketOf(order, "Brasa do Bairro");
      const lines = ticketLines(ticket, paper);
      const width = lineWidth(paper);
      const text = ticketText(lines);
      for (const line of lines)
        expect(line.text.length).toBeLessThanOrEqual(line.big ? width / 2 : width);
      expect(text).toContain("Brasa do Bairro");
      expect(text).toContain(`Pedido ${order.number}`);
      expect(text).toContain(order.day.split("-").reverse().join("/"));
      expect(text).toContain("ENTREGAR PARA");
      expect(text).toContain(order.customer?.name);
      expect(text).toContain(order.customer?.phone);
      for (const item of ticket.items) expect(text).toContain(`${item.qty}x ${item.name}`);
      expect(text).toMatch(new RegExp(`Itens +${formatBRL(order.itemsCents).replace("$", "\\$")}`));
      expect(text).toMatch(/Taxa de entrega +(R\$ [\d,.]+|Grátis)/);
      expect(text).toMatch(new RegExp(`Total +${formatBRL(order.totalCents).replace("$", "\\$")}`));
      // Versão 6: a conta rachada não desconta nada; a comanda cobra o total.
      expect(text).not.toContain("Já pago no Pix");
      expect(chargeAtDelivery(order)).toBe(order.totalCents);
      const big = lines.filter((line) => line.big).map((line) => line.text.trim());
      expect(big.join(" ")).toBe(`COBRAR NA ENTREGA: ${formatBRL(chargeAtDelivery(order))}`);
      expect(lines.at(-1)?.text.trim()).toBe("Pedido feito pelo Zupt");
    });
  }

  it("a comanda nunca leva o código de entrega", () => {
    for (const order of orders) {
      const text = ticketText(ticketLines(ticketOf(order, "Loja"), 80));
      expect(text).not.toContain(order.deliveryCode);
      expect(text.toLowerCase()).not.toContain("código");
    }
  });

  it("troco: 'Troco para R$ 50,00: levar R$ 4,20' e observação do item", () => {
    const text = ticketText(ticketLines(testTicket("Brasa do Bairro", today), 80));
    expect(text).toContain("Troco para R$ 50,00: levar R$ 4,20");
    expect(text).toContain("Obs.: sem cebola");
    expect(text).toContain("Pedido TESTE");
    expect(text).toContain("19/12/2026 19:30");
  });

  it("nada a cobrar: PAGO em letras grandes", () => {
    const ticket = { ...testTicket("Loja", today), chargeCents: 0, paidPixCents: 4580 };
    const big = ticketLines(ticket, 58).filter((line) => line.big);
    expect(big.map((line) => line.text.trim())).toEqual(["PAGO"]);
  });

  it("comanda sem acentos", () => {
    const order = find((one) => one.lines.length > 0);
    const text = ticketText(ticketLines(ticketOf(order, "Pão & Açaí"), 58, true));
    expect(text).toMatch(/^[\x20-\x7e\n]*$/);
    expect(text).toContain("Pao & Acai");
  });

  it("comandos da impressora (ESC/POS): começo, letras, negrito, grandes, avanço e corte", () => {
    const lines = ticketLines(testTicket("Pão Quente", today), 80);
    const bytes = Array.from(escposBytes(lines));
    expect(bytes.slice(0, 5)).toEqual([0x1b, 0x40, 0x1b, 0x74, 2]);
    expect(bytes.slice(-7)).toEqual([0x1b, 0x64, 4, 0x1d, 0x56, 0x42, 0x00]);
    const text = String.fromCharCode(...bytes);
    expect(text).toContain("\x1b\x45\x01\x1d\x21\x11COBRAR NA ENTREGA:\n");
    expect(text).toContain("\x1b\x45\x00\x1d\x21\x00Taxa de entrega");
    expect(bytes).toContain(0xc6); // ã, in code page 850
    expect(bytes.every((byte) => byte >= 0 && byte <= 0xff)).toBe(true);
    const two = escposBytes(lines, 2);
    expect(two.length).toBe(bytes.length * 2);
  });

  it("letras do português na página de código 850", () => {
    expect(encodeCp850("ãçéÃÇõ")).toEqual([0xc6, 0x87, 0x82, 0xc7, 0x80, 0xe4]);
    expect(encodeCp850("—")).toEqual([0x2d]);
    expect(encodeCp850("€")).toEqual([0x3f]);
  });

  it("janela de impressão: papel de 58 ou 80 mm e uma página por via", () => {
    const lines = ticketLines(testTicket("Loja <1>", today), 80);
    const one = ticketHtml(lines, 80, 1);
    expect(one.css).toMatch(/size:80mm \d+mm/);
    expect(one.css).toContain("width:72mm");
    expect(one.html).toContain("Loja &lt;1&gt;");
    expect(one.html.match(/class="comanda"/g)).toHaveLength(1);
    expect(ticketHtml(lines, 58, 2).html.match(/class="comanda"/g)).toHaveLength(2);
    expect(ticketHtml(lines, 58).css).toContain("width:48mm");
  });
});

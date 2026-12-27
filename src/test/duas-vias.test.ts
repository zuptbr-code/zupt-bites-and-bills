import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  defaultPrinter,
  escposBytes,
  escposPages,
  fullAddress,
  kitchenLines,
  readPrinter,
  ticketHtml,
  ticketHtmlPages,
  ticketLines,
  ticketPages,
  ticketText,
  type Ticket,
} from "@/lib/print";

// Polimento 63 (7.105): "Cozinha + entrega", duas vias diferentes na impressora.
const ticket: Ticket = {
  storeName: "Curto Teste",
  number: "1043",
  when: "26/12/2026 19:10",
  customer: { name: "Cliente de teste", phone: "(35) 99999-0000" },
  address: "Rua das Flores, 12, apto 3",
  place: {
    street: "Rua das Flores",
    number: "12",
    complement: "apto 3",
    district: "Centro",
    city: "Pouso Alegre",
    reference: "Perto da praça",
  },
  items: [
    {
      qty: 1,
      name: "X-Burguer",
      cents: 2890,
      options: "Pão brioche · Bacon extra",
      note: "sem cebola",
    },
    { qty: 2, name: "Refrigerante lata", cents: 1200 },
  ],
  itemsCents: 4090,
  deliveryCents: 490,
  totalCents: 4580,
  payment: { method: "dinheiro", cashCents: 5000 },
  chargeCents: 4580,
};
const text = (lines: { text: string }[]) => ticketText(lines);

describe("Duas vias diferentes na impressora (Polimento 63)", () => {
  it('a loja escolhe "1 via", "2 vias iguais" ou "Cozinha + entrega", guardado no aparelho', () => {
    expect(readPrinter({ copies: "cozinha" })?.copies).toBe("cozinha");
    expect(readPrinter({ copies: 2 })?.copies).toBe(2);
    expect(readPrinter({ copies: "outra" })?.copies).toBe(1);
    expect(defaultPrinter.copies).toBe(1);
    const screen = readFileSync("src/routes/painel.$slug_.impressora.tsx", "utf8");
    for (const name of ['name: "1 via"', 'name: "2 vias iguais"']) {
      expect(screen).toContain(name);
    }
    // Etapa C5: the name of the two vias comes from the store's category ("Cozinha + entrega" in comida).
    expect(screen).toContain(
      '{ value: "cozinha", name: words.copiesName, text: words.copiesText }',
    );
  });

  it("a via da cozinha: número grande, hora, itens grandes e a observação em destaque", () => {
    const lines = kitchenLines(ticket, 58);
    const all = text(lines);
    expect(all).toContain("COZINHA");
    expect(lines.find((line) => line.text.includes("Pedido 1043"))?.big).toBe(true);
    expect(all).toContain("26/12/2026 19:10");
    expect(lines.find((line) => line.text.includes("1x X-Burguer"))).toMatchObject({
      big: true,
      bold: true,
    });
    expect(lines.find((line) => line.text.includes("Bacon extra"))?.bold).toBe(true);
    expect(lines.find((line) => line.text === "SEM CEBOLA")).toMatchObject({
      big: true,
      bold: true,
    });
  });

  it("a via da cozinha não traz preço, endereço nem telefone", () => {
    const all = text(kitchenLines(ticket, 80));
    expect(all).not.toMatch(/R\$/);
    expect(all).not.toContain("Rua das Flores");
    expect(all).not.toContain("99999-0000");
    expect(all).not.toContain("COBRAR");
  });

  it("a via da entrega: o cliente, o endereço completo com bairro e referência, os preços e o COBRAR NA ENTREGA", () => {
    const lines = ticketLines(ticket, 58, false, "entrega");
    const all = text(lines);
    expect(all).toContain("VIA DA ENTREGA");
    expect(all).toContain("Cliente de teste");
    expect(all).toContain("(35) 99999-0000");
    expect(all).toContain("Rua das Flores, 12, apto 3");
    expect(all).toContain("Centro - Pouso Alegre");
    expect(all).toContain("Referência: Perto da praça");
    expect(all).toContain("Total");
    expect(all).toContain("Troco para R$ 50,00");
    expect(lines.find((line) => line.text.startsWith("COBRAR NA"))?.big).toBe(true);
    expect(fullAddress({ ...ticket.place!, complement: "", reference: "" })).toEqual([
      "Rua das Flores, 12",
      "Centro - Pouso Alegre",
    ]);
  });

  it("pedido antigo, sem o endereço completo: a via da entrega usa o endereço que tem", () => {
    const { place: _, ...old } = ticket;
    expect(text(ticketLines(old, 58, false, "entrega"))).toContain("Rua das Flores, 12, apto 3");
  });

  it("1 via e 2 vias iguais continuam como antes", () => {
    const one = ticketLines(ticket, 58);
    expect(text(one)).not.toContain("VIA DA ENTREGA");
    expect(text(one)).not.toContain("Referência");
    expect(ticketPages(ticket, { ...defaultPrinter, copies: 1 })).toEqual([one]);
    expect(ticketPages(ticket, { ...defaultPrinter, copies: 2 })).toEqual([one, one]);
    expect(escposPages([one, one])).toEqual(escposBytes(one, 2));
    expect(ticketHtmlPages([one, one], 58)).toEqual(ticketHtml(one, 58, 2));
  });

  it("Cozinha + entrega sai em duas folhas, a da cozinha primeiro, cada uma cortada", () => {
    const pages = ticketPages(ticket, { ...defaultPrinter, copies: "cozinha" });
    expect(pages).toHaveLength(2);
    expect(text(pages[0] ?? [])).toContain("COZINHA");
    expect(text(pages[1] ?? [])).toContain("VIA DA ENTREGA");
    const bytes = Array.from(escposPages(pages));
    const cuts = bytes.filter((_, i) => bytes[i] === 0x1d && bytes[i + 1] === 0x56).length;
    expect(cuts).toBe(2);
    expect(ticketHtmlPages(pages, 80).html.match(/class="comanda"/g)).toHaveLength(2);
  });

  it("o código de entrega continua fora das duas vias", () => {
    const pages = ticketPages(ticket, { ...defaultPrinter, copies: "cozinha" });
    expect(pages.map(text).join("\n")).not.toMatch(/c[óo]digo/i);
  });
});

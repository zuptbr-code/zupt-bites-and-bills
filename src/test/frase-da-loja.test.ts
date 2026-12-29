import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MESSAGE_LENGTH,
  defaultPrinter,
  kitchenLines,
  readPrinter,
  ticketHtmlPages,
  ticketLines,
  ticketPages,
  withStoreMessage,
} from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 79: a frase da loja no fim da via do cliente.
const base = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
const texts = (lines: { text: string }[]) => lines.map((line) => line.text.trim());

describe("Polimento 79: a frase da loja", () => {
  it("começa em branco; guarda até 120 letras, sem espaços sobrando", () => {
    expect(defaultPrinter.message).toBe("");
    expect(readPrinter({ message: "  Obrigado!  " })?.message).toBe("Obrigado!");
    expect(readPrinter({ message: "a".repeat(200) })?.message).toHaveLength(MESSAGE_LENGTH);
    expect(readPrinter({ message: 12 })?.message).toBe("");
  });

  it("sai no fim da comanda e da via da entrega, acima do Zupz; não na cozinha", () => {
    const ticket = withStoreMessage(base, { message: "Obrigado pela preferência!" });
    const comanda = texts(ticketLines(ticket, 58));
    const at = comanda.indexOf("Obrigado pela preferência!");
    expect(at).toBeGreaterThan(0);
    expect(at).toBeLessThan(comanda.indexOf("Pedido feito pelo Zupz"));
    expect(texts(ticketLines(ticket, 58, false, "entrega"))).toContain(
      "Obrigado pela preferência!",
    );
    expect(texts(kitchenLines(ticket, 58)).join(" ")).not.toContain("Obrigado");
  });

  it("em branco, nada muda", () => {
    expect(withStoreMessage(base, { message: "   " })).toBe(base);
    expect(texts(ticketLines(base, 58)).join(" ")).not.toContain("Obrigado");
  });

  it("o texto da loja não vira código na página de impressão", () => {
    const ticket = withStoreMessage(base, { message: "<b>oi</b>" });
    const page = ticketHtmlPages(ticketPages(ticket, { ...defaultPrinter }), 58);
    expect(page.html).toContain("&lt;b&gt;oi&lt;/b&gt;");
    expect(page.html).not.toContain("<b>oi</b>");
  });

  it("vale para o Imprimir teste e para os pedidos", () => {
    const printer = readFileSync("src/components/usePrinter.ts", "utf8");
    expect(printer).toContain("withStoreMessage(plain, printer)");
    const screen = readFileSync("src/routes/painel.$slug_.impressora.tsx", "utf8");
    expect(screen).toContain("Frase no fim da via do cliente");
  });
});

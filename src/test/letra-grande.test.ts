import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  defaultPrinter,
  escposPages,
  readPrinter,
  ticketHtmlPages,
  ticketPages,
} from "@/lib/print";
import { testTicket } from "@/lib/sample-data";

// Polimento 80: o tamanho da letra da impressão, normal ou grande.
const pages = ticketPages(testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10)), {
  ...defaultPrinter,
  copies: "cozinha",
});
const sizes = (bytes: Uint8Array) => {
  const found: number[] = [];
  for (let at = 0; at < bytes.length - 2; at += 1) {
    if (bytes[at] === 0x1d && bytes[at + 1] === 0x21) found.push(bytes[at + 2]!);
  }
  return found;
};

describe("Polimento 80: letra grande", () => {
  it("começa normal; guarda grande", () => {
    expect(defaultPrinter.size).toBe("normal");
    expect(readPrinter({ size: "grande" })?.size).toBe("grande");
    expect(readPrinter({ size: "enorme" })?.size).toBe("normal");
  });

  it("ligar direto: grande dobra a altura das letras comuns, sem mudar a largura", () => {
    const normal = sizes(escposPages(pages));
    const big = sizes(escposPages(pages, true));
    expect(normal.length).toBe(big.length);
    expect(new Set(normal)).toEqual(new Set([0x00, 0x11]));
    expect(new Set(big)).toEqual(new Set([0x00, 0x01, 0x11]));
    // 0x00 only once per via: back to normal after the cut.
    expect(big.filter((size) => size === 0x00)).toHaveLength(pages.length);
  });

  it("janela de impressão: as letras comuns ficam mais altas e o papel acompanha", () => {
    const normal = ticketHtmlPages(pages, 58);
    const big = ticketHtmlPages(pages, 58, true);
    expect(normal.css).not.toContain("scaleY");
    expect(big.css).toContain("transform:scaleY(2)");
    const height = (css: string) => Number(/@page\{size:58mm (\d+)mm/.exec(css)?.[1]);
    expect(height(big.css)).toBeGreaterThan(height(normal.css));
    expect(big.html).toBe(normal.html);
  });

  it("vale para o Imprimir teste e para os pedidos", () => {
    const printer = readFileSync("src/components/usePrinter.ts", "utf8");
    expect(printer.match(/printer\.size === "grande"/g)).toHaveLength(2);
  });
});

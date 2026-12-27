import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 42 (7.79): "Chegou" em destaque.
describe('"Chegou" em destaque (Polimento 42)', () => {
  const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
  const styles = readFileSync("src/styles.css", "utf8");

  it("quando o entregador chega, o cartão do código pulsa de leve", () => {
    // Polimento 68: picking up at the store, the code stands out when the order is ready.
    expect(screen).toContain(
      'const codeNow = pickup ? situation === "pronto" : situation === "chegou";',
    );
    expect(screen).toContain('data-codigo-em-destaque={codeNow ? "" : undefined}');
    expect(screen).toContain('${codeNow ? "cartao-pulsa" : ""}');
    const block = styles.slice(styles.indexOf("@utility cartao-pulsa {")).slice(0, 300);
    expect(block).toMatch(/animation: cartao-pulsa [^;]+ infinite;/);
    expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
  });

  it("e os 4 números ficam maiores; nas outras etapas, como antes", () => {
    expect(screen).toContain('${codeNow ? "text-[44px] leading-none" : "text-[34px]"}');
    // The code itself does not change.
    expect(screen).toMatch(/data-numeros-do-codigo=""[\s\S]{0,300}\{order\.deliveryCode\}/);
  });
});

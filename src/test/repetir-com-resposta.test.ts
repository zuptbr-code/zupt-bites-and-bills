import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { REPEAT_BACK_MS, REPEATING_TEXT, repeatLabel } from "@/lib/repetir";

// Polimento 54 (7.92): Repetir com resposta.
describe("Repetir com resposta (Polimento 54)", () => {
  const screen = readFileSync("src/routes/pedidos.tsx", "utf8");

  it("o texto do botão e o que o leitor de tela ouve", () => {
    expect(REPEATING_TEXT).toBe("Pondo na sacola…");
    expect(repeatLabel("18 de dezembro", false)).toBe("Repetir o pedido de 18 de dezembro");
    expect(repeatLabel("18 de dezembro", true)).toBe("Pondo na sacola o pedido de 18 de dezembro");
  });

  it("afunda ao tocar e fica afundado enquanto põe na sacola; parado para quem desligou as animações", () => {
    expect(screen).toContain("active:scale-95");
    expect(screen).toContain(
      'repeating === order.number ? "scale-95 motion-reduce:scale-100" : "motion-reduce:active:scale-100"',
    );
    expect(screen).toContain("motion-reduce:transition-none");
  });

  it("só mostra 'Pondo na sacola…' quando o pedido entrou na sacola, e outro toque não repete de novo", () => {
    expect(screen).toMatch(
      /if \(repeating\) return;\s+add\(repeatEntries\(order\), \(\) => \{\s+setRepeating\(order\.number\);\s+void navigate\(\{ to: "\/sacola" \}\);/,
    );
  });

  it("se a Sacola não abrir, o botão volta a Repetir", () => {
    expect(REPEAT_BACK_MS).toBe(4000);
    expect(screen).toContain("setTimeout(() => setRepeating(null), REPEAT_BACK_MS)");
  });
});

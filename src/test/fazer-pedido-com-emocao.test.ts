import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ORDER_BUZZ, buzzOrderSent } from "@/lib/pedido-enviado";
import { BUZZ_MS } from "@/lib/por-na-sacola";

afterEach(() => {
  vi.unstubAllGlobals();
});

// Polimento 34 (7.70): "Fazer pedido" com emoção.
describe('"Fazer pedido" com emoção (Polimento 34)', () => {
  it("quando a loja recebe, o celular vibra de leve, duas vezes (diferente do pôr na sacola)", () => {
    expect(ORDER_BUZZ).toEqual([12, 70, 12]);
    expect(ORDER_BUZZ[0]).toBe(BUZZ_MS);
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    buzzOrderSent();
    expect(vibrate).toHaveBeenCalledWith([12, 70, 12]);
  });

  it("onde o celular não deixa vibrar (iPhone), nada quebra", () => {
    vi.stubGlobal("navigator", {});
    expect(() => buzzOrderSent()).not.toThrow();
  });

  it("a sacola: a rodinha enquanto envia, o botão fica rosa, e vibra só com o pedido feito", () => {
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toMatch(/\{placing && \(\s*<Loader2[\s\S]{0,120}data-rodinha=""/);
    expect(screen).toContain("animate-spin motion-reduce:animate-none");
    expect(screen).toContain("aria-busy={placing || undefined}");
    expect(screen).toContain(
      '${placing ? "cursor-progress" : "disabled:bg-muted disabled:text-muted-foreground"}',
    );
    // After the number came back from the banco, never before.
    expect(screen).toMatch(
      /if \(!numero\) return;\s*\/\/ Polimento 34[^\n]*\n\s*buzzOrderSent\(\);/,
    );
  });
});

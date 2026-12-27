import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  BAG_JUMP_DELAY_MS,
  BUZZ_MS,
  JUMP_FRAMES,
  JUMP_MS,
  jumpBagOnReturn,
  takeBagJump,
} from "@/lib/por-na-sacola";

// Polimento 26 (7.60): o botão Adicionar da tela do item com emoção.
describe("Adicionar com emoção (Polimento 26)", () => {
  it("a loja lê uma vez só que a sacola deve dar o pulinho (e se a barra sobe)", () => {
    expect(takeBagJump()).toBeNull();
    jumpBagOnReturn(true);
    expect(takeBagJump()).toEqual({ first: true });
    expect(takeBagJump()).toBeNull();
    jumpBagOnReturn(false);
    expect(takeBagJump()).toEqual({ first: false });
  });

  it('o mesmo pulinho e a mesma vibração do "+" da loja, depois da foto voltar', () => {
    expect(BUZZ_MS).toBe(12);
    expect(JUMP_MS).toBe(380);
    expect(JUMP_FRAMES.map((frame) => frame["transform"])).toEqual([
      "scale(1)",
      "scale(1.25)",
      "scale(0.94)",
      "scale(1)",
    ]);
    // The photo coming back takes 0.36 s (src/styles.css).
    expect(BAG_JUMP_DELAY_MS).toBeGreaterThanOrEqual(360);
  });

  it("a tela do item vibra e avisa a loja só quando o item entrou na sacola", () => {
    const screen = readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8");
    const onDone = screen.slice(screen.indexOf("add([{ itemId: key, qty }], () => {"));
    expect(onDone.indexOf("navigator.vibrate(BUZZ_MS)")).toBeGreaterThan(0);
    expect(onDone.indexOf("jumpBagOnReturn(first)")).toBeLessThan(onDone.indexOf("navigate("));
    expect(screen).toContain("const first = totals.count === 0;");
    // The price of the button: comes up from below when it changes, not when the page opens.
    // Plano de polimento, Etapa T1: the same price, now kept in priceText (it also sets the size).
    expect(screen).toContain("const priceText = formatBRL(stepPrice(item, picks) * qty);");
    expect(screen).toContain("<ChangingPrice text={priceText} />");
    expect(screen).toMatch(/key=\{text\}[\s\S]*slide-in-from-bottom-2 motion-reduce:animate-none/);
  });

  it("a loja: a barra sobe no primeiro item e o número da sacola pula, menos com menos movimento", () => {
    const store = readFileSync("src/routes/loja.$slug.tsx", "utf8");
    const hook = store.slice(store.indexOf("function useBagJump"));
    expect(hook).toContain("if (jump.first) riseBar();");
    expect(hook.indexOf("if (stillScreen()) return;")).toBeLessThan(hook.indexOf("animate("));
    expect(hook).toContain('"[data-barra-sacola] [data-sacola-contador]"');
    expect(store).toContain("useBagJump(riseBar);");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { LIST_IN, LIST_MAX_WAITING, LIST_STEP_MS, listDelay } from "@/lib/lista-suave";

// Polimento 53 (7.91): na tela Pedidos, a lista dos anteriores entra suave.
describe("Lista que entra suave (Polimento 53)", () => {
  it("um depois do outro, de 60 em 60 milésimos, e só os 8 primeiros esperam a vez", () => {
    expect([0, 1, 2, 7, 8, 30].map(listDelay)).toEqual([0, 60, 120, 420, 420, 420]);
    expect(LIST_STEP_MS).toBe(60);
    expect(LIST_MAX_WAITING).toBe(8);
  });

  it("de leve, e parada para quem desligou as animações", () => {
    expect(LIST_IN).toContain("fade-in-0");
    expect(LIST_IN).toContain("slide-in-from-bottom-2");
    expect(LIST_IN).toContain("fill-mode-backwards");
    expect(LIST_IN).toContain("motion-reduce:animate-none");
  });

  it("cada pedido anterior usa a entrada suave com a sua vez", () => {
    const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
    expect(screen).toContain("className={`py-4 ${LIST_IN}`}");
    expect(screen).toContain("style={{ animationDelay: `${listDelay(index)}ms` }}");
  });
});

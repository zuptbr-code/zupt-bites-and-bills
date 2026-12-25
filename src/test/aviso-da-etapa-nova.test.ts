import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

import { NEW_STEP_IN, STEP_BUZZ, buzzNewStep } from "@/lib/etapa-nova";

afterEach(() => {
  vi.unstubAllGlobals();
});

// Polimento 40 (7.77): aviso da etapa nova.
describe("Aviso da etapa nova (Polimento 40)", () => {
  it("o celular vibra de leve uma vez, diferente do Fazer pedido", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { vibrate });
    buzzNewStep();
    expect(vibrate).toHaveBeenCalledWith([...STEP_BUZZ]);
    expect(STEP_BUZZ).toHaveLength(1);
  });

  it("no celular que não deixa vibrar (iPhone), nada quebra", () => {
    vi.stubGlobal("navigator", {});
    expect(() => buzzNewStep()).not.toThrow();
  });

  it("o título e a linha entram suaves, parados para quem desligou as animações", () => {
    expect(NEW_STEP_IN).toContain("animate-in");
    expect(NEW_STEP_IN).toContain("motion-reduce:animate-none");
  });

  it("só a etapa que muda com a tela aberta; abrir a tela continua como antes", () => {
    const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(screen).toContain(
      "const stepChanged = openedWith !== undefined && status !== openedWith;",
    );
    expect(screen).toMatch(/status !== lastStatus\.current\) \{\s*buzzNewStep\(\);/);
    // The live line stays the same element: only what is inside it changes.
    expect(
      screen.match(
        /<p role="status" className="mt-1 text-\[17px\] text-brand-foreground\/80">\s*\{line\}/g,
      ),
    ).toHaveLength(2);
    expect(screen.match(/\{title\}\s*<\/h1>/g)).toHaveLength(2);
  });
});

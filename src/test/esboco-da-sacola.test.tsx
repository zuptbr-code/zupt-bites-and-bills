import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { BagSkeleton } from "@/components/BagSkeleton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 32 (7.68): a sacola abre sem tela em branco.
describe("O desenho da sacola (Polimento 32)", () => {
  it("as formas com brilho nos lugares da sacola, e o leitor de tela ouve Carregando…", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() => root.render(<BagSkeleton />));
    const box = place.querySelector("[data-esboco-sacola]")!;
    expect(box.getAttribute("role")).toBe("status");
    expect(box.getAttribute("aria-busy")).toBe("true");
    expect(box.querySelector(".sr-only")?.textContent).toBe("Carregando…");
    expect(box.textContent).toContain("Sua sacola");
    // Two lines with the photo of 62 px, and the button of the order at the bottom.
    expect(box.querySelectorAll(".brilho.size-\\[62px\\]")).toHaveLength(2);
    expect(box.querySelector(".fixed .brilho.h-\\[58px\\]")).not.toBeNull();
    expect(box.querySelectorAll(".brilho").length).toBeGreaterThanOrEqual(20);
    // Nothing in it can be touched.
    expect(box.querySelectorAll("a, button, input")).toHaveLength(0);
    act(() => root.unmount());
  });

  it("aparece aberta direto, recarregada e enquanto a sacola espera o banco", () => {
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain('useMatch({ from: "/sacola", shouldThrow: false })');
    expect(provider).toContain("if (bagPage) return <BagSkeleton />;");
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toContain("if (!ready) return <BagSkeleton />;");
  });
});

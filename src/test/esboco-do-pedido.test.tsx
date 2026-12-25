import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrderSkeleton } from "@/components/OrderSkeleton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 37 (7.74): o acompanhamento do pedido abre sem "Carregando…".
describe("O desenho do acompanhamento (Polimento 37)", () => {
  it("o número do pedido, o Z sem rosa e as formas com brilho; o leitor de tela ouve Carregando…", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() => root.render(<OrderSkeleton numero="1042" />));
    const box = place.querySelector("[data-esboco-pedido]")!;
    expect(box.getAttribute("role")).toBe("status");
    expect(box.getAttribute("aria-busy")).toBe("true");
    expect(box.querySelector(".sr-only")?.textContent).toBe("Carregando…");
    expect(box.textContent).toContain("Pedido 1042");
    // The Z is there, still without pink.
    expect(box.querySelector("svg")).not.toBeNull();
    expect(box.querySelector(".stroke-brand-pink")).toBeNull();
    expect(box.querySelectorAll(".brilho-no-verde")).toHaveLength(2);
    expect(box.querySelectorAll(".brilho").length).toBeGreaterThanOrEqual(8);
    // Nothing in it can be touched.
    expect(box.querySelectorAll("a, button, input")).toHaveLength(0);
    act(() => root.unmount());
  });

  it("sem o número, uma forma no lugar dele", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() => root.render(<OrderSkeleton />));
    expect(place.textContent).not.toContain("Pedido");
    expect(place.querySelectorAll(".brilho-no-verde")).toHaveLength(3);
    act(() => root.unmount());
  });

  it("aparece aberto por um link, recarregado e enquanto a tela espera o banco", () => {
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain('useMatch({ from: "/pedido/$numero", shouldThrow: false })');
    expect(provider).toContain(
      "if (orderPage) return <OrderSkeleton numero={orderPage.params.numero} />;",
    );
    const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(screen).toContain("if (!ready) return <OrderSkeleton numero={numero} />;");
  });
});

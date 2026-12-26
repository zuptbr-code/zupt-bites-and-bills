import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrdersSkeleton } from "@/components/OrdersSkeleton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 47 (7.85): a tela Pedidos abre sem "Carregando…".
describe("O desenho da tela Pedidos (Polimento 47)", () => {
  it("o título, um cartão verde e três pedidos anteriores com brilho; o leitor de tela ouve Carregando…", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    act(() => root.render(<OrdersSkeleton />));
    const box = place.querySelector("[data-esboco-pedidos]")!;
    expect(box.getAttribute("role")).toBe("status");
    expect(box.getAttribute("aria-busy")).toBe("true");
    expect(box.querySelector(".sr-only")?.textContent).toBe("Carregando…");
    expect(box.textContent).toContain("Pedidos");
    expect(box.textContent).toContain("Anteriores");
    expect(box.querySelector(".bg-brand .brilho-no-verde")).not.toBeNull();
    expect(box.querySelectorAll(".brilho.size-16")).toHaveLength(3);
    // The menu at the bottom, with Pedidos marked, as on the screen.
    expect(box.querySelector(".fixed .bg-tint-mint")?.parentElement?.textContent).toBe("Pedidos");
    // Nothing in it can be touched.
    expect(box.querySelectorAll("a, button, input")).toHaveLength(0);
    act(() => root.unmount());
  });

  it("aparece aberta direto, recarregada e enquanto a tela espera o banco", () => {
    const provider = readFileSync("src/components/AppProvider.tsx", "utf8");
    expect(provider).toContain('useMatch({ from: "/pedidos", shouldThrow: false })');
    expect(provider).toContain("if (ordersPage) return <OrdersSkeleton />;");
    const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
    expect(screen).toContain("if (!ready) return <OrdersSkeleton />;");
  });
});

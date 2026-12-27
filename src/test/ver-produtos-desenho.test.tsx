// Acerto A3 (docs/plano-cliente.md, seção 9, 27/12/2026): o desenho do "Ver produtos" de Sobre a
// loja é o da categoria (o mesmo do Início); a comida continua com o garfo e a faca.
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AboutOrderBar } from "@/components/AboutOrderBar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...rest }: { children: ReactNode }) => {
    const { to: _to, params: _params, search: _search, ...attrs } = rest as Record<string, unknown>;
    return <a {...attrs}>{children}</a>;
  },
}));

function drawingOf(category?: string) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() =>
    root.render(
      <AboutOrderBar
        slug="loja"
        from={null}
        bar={{ kind: "cardapio" }}
        {...(category ? { category } : {})}
      />,
    ),
  );
  const svg = place.querySelector("a svg");
  const words = place.querySelector("a")?.textContent ?? "";
  act(() => root.unmount());
  return { drawing: svg?.getAttribute("class") ?? "", words };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Acerto A3: o desenho do Ver produtos", () => {
  it("comida (e sem categoria): o garfo e a faca, como antes", () => {
    expect(drawingOf("comida").drawing).toContain("lucide-utensils-crossed");
    expect(drawingOf().drawing).toContain("lucide-utensils-crossed");
    expect(drawingOf("comida").words).toContain("Ver cardápio");
  });

  it("Mercado, Farmácia e Pet: o desenho da categoria, o mesmo do Início", () => {
    expect(drawingOf("mercado").drawing).toContain("lucide-shopping-basket");
    expect(drawingOf("farmacia").drawing).toContain("lucide-pill");
    expect(drawingOf("pet").drawing).toContain("lucide-paw-print");
    for (const category of ["mercado", "farmacia", "pet"]) {
      expect(drawingOf(category).words).toContain("Ver produtos");
      expect(drawingOf(category).drawing).not.toContain("utensils");
    }
  });

  it("uma categoria que o app não conhece fica com o garfo e a faca", () => {
    expect(drawingOf("outra").drawing).toContain("lucide-utensils-crossed");
  });
});

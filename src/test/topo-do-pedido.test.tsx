import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, ...props }: { children: React.ReactNode; "aria-label"?: string }) => (
    <a aria-label={props["aria-label"]}>{children}</a>
  ),
}));

import { OrderTopBar } from "@/components/OrderTopBar";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function bar(shown: boolean) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<OrderTopBar shown={shown} numero="1042" step="Chega às 19:42" />));
  return { root, el: place.querySelector("[data-barra-fina]") as HTMLElement };
}

// Polimento 45 (7.82): topo que fica na tela do pedido.
describe("Topo que fica (Polimento 45)", () => {
  it("rolando: a barra fina mostra Voltar, o número do pedido e a etapa", () => {
    const { root, el } = bar(true);
    expect(el.getAttribute("aria-hidden")).toBeNull();
    expect(el.hasAttribute("inert")).toBe(false);
    expect(el.textContent).toContain("Pedido 1042");
    expect(el.querySelector("[data-etapa-na-barra]")?.textContent).toBe("Chega às 19:42");
    expect(el.querySelector('a[aria-label="Voltar"]')).not.toBeNull();
    expect(el.className).toContain("translate-y-0");
    act(() => root.unmount());
  });

  it("no alto: a barra fica escondida e fora do caminho do leitor de tela", () => {
    const { root, el } = bar(false);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.hasAttribute("inert")).toBe(true);
    expect(el.className).toContain("-translate-y-full");
    // Hidden for real: not read, not found by the search of the page.
    expect(el.className).toContain("invisible");
    act(() => root.unmount());
  });

  it("aparece quando o título grande sai da tela, nas duas formas da tela", () => {
    const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(screen).toContain("el.getBoundingClientRect().bottom < 0");
    expect(
      screen.match(/<OrderTopBar shown=\{titleGone\} numero=\{numero\} step=\{headline\} \/>/g),
    ).toHaveLength(2);
  });
});

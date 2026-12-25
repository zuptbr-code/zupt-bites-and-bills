import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrderSkeleton } from "@/components/OrderSkeleton";
import { OrderTrack, type OrderStep } from "@/components/OrderTrack";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function shine(node: React.ReactNode) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(node));
  const found = place.querySelector("[data-brilho-esperando]");
  act(() => root.unmount());
  return found;
}

// Polimento 39 (7.76): aguardando mais vivo.
describe("Aguardando mais vivo (Polimento 39)", () => {
  it("esperando a loja, um brilho leve corre no começo do Z", () => {
    const found = shine(<OrderTrack step="aguardando" times={[]} />);
    expect(found).not.toBeNull();
    expect(found!.getAttribute("d")).toBe("M72 84H328");
    expect(found!.getAttribute("class")).toContain("z-espera");
  });

  it("some quando a loja aceita, e não aparece no desenho da tela carregando", () => {
    for (const step of ["aceito", "preparando", "saiu", "entregue"] as OrderStep[]) {
      expect(shine(<OrderTrack step={step} times={[]} />)).toBeNull();
    }
    expect(shine(<OrderSkeleton numero="1044" />)).toBeNull();
  });

  it("escondido para quem desligou as animações no celular", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    const block = styles.slice(styles.indexOf("@utility z-espera {")).slice(0, 300);
    expect(block).toMatch(
      /prefers-reduced-motion: reduce\) \{\s*animation: none;\s*visibility: hidden;/,
    );
  });
});

import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrderTrack, type OrderStep } from "@/components/OrderTrack";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function bike(step: OrderStep) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<OrderTrack step={step} times={[]} />));
  const found = place.querySelector("[data-bicicleta]");
  const cls = found?.getAttribute("class") ?? null;
  act(() => root.unmount());
  return cls;
}

// Polimento 41 (7.78): entregador a caminho.
describe("Entregador a caminho (Polimento 41)", () => {
  it('em "Saiu", a bicicleta balança de leve, como quem pedala', () => {
    expect(bike("saiu")).toBe("pedala");
  });

  it("nas outras etapas, nada balança", () => {
    for (const step of ["aguardando", "aceito", "preparando", "entregue"] as OrderStep[]) {
      expect(bike(step)).toBeNull();
    }
  });

  it("parada para quem desligou as animações no celular", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    const block = styles.slice(styles.indexOf("@utility pedala {")).slice(0, 300);
    expect(block).toMatch(/animation: pedala [^;]+ infinite;/);
    expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
  });
});

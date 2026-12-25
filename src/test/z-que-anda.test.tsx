import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrderTrack, zLength, type OrderStep } from "@/components/OrderTrack";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function show(step: OrderStep) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<OrderTrack step={step} times={[]} />));
  const change = (next: OrderStep) => act(() => root.render(<OrderTrack step={next} times={[]} />));
  const pink = () => place.querySelector<SVGPathElement>("[data-rosa-do-z]");
  const offset = () => Number(pink()?.style.strokeDashoffset);
  return { place, root, change, pink, offset };
}

// Polimento 38 (7.75): o Z que anda.
describe("O Z que anda (Polimento 38)", () => {
  it("o rosa é movido ao longo do Z, e anda mais a cada etapa", () => {
    const { change, pink, offset, root } = show("aceito");
    expect(pink()!.getAttribute("stroke-dasharray")).toBe(`${zLength} ${zLength + 100}`);
    const aceito = offset();
    change("preparando");
    const preparando = offset();
    change("saiu");
    const saiu = offset();
    change("entregue");
    expect(aceito).toBeCloseTo(zLength - 0.01);
    expect(preparando).toBeLessThan(aceito);
    expect(saiu).toBeLessThan(preparando);
    expect(offset()).toBe(0);
    expect(pink()!.getAttribute("class")).toContain("z-anda");
    act(() => root.unmount());
  });

  it("aberta, a etapa já aparece no lugar; só a que muda depois chega com movimento", () => {
    const { place, change, root } = show("preparando");
    const current = () => place.querySelector("[data-etapa-atual]")!;
    expect(current().hasAttribute("data-chegou")).toBe(false);
    expect(current().getAttribute("class")).toBeNull();
    change("saiu");
    expect(current().hasAttribute("data-chegou")).toBe(true);
    expect(current().getAttribute("class")).toBe("z-chega");
    // The ✓ of Saiu waits for the pink too.
    expect(place.querySelectorAll("g.z-chega")).toHaveLength(2);
    act(() => root.unmount());
  });

  it("o círculo da etapa atual pulsa de leve, até a entrega", () => {
    const a = show("saiu");
    expect(a.place.querySelector("[data-pulso]")?.getAttribute("class")).toContain("z-pulsa");
    act(() => a.root.unmount());
    const b = show("entregue");
    expect(b.place.querySelector("[data-pulso]")).toBeNull();
    act(() => b.root.unmount());
    const c = show("aguardando");
    expect(c.pink()).toBeNull();
    act(() => c.root.unmount());
  });

  it("parado para quem desligou as animações no celular", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    for (const name of ["z-anda", "z-chega", "z-pulsa"]) {
      const block = styles.slice(styles.indexOf(`@utility ${name} {`));
      expect(block.slice(0, 400)).toMatch(
        /prefers-reduced-motion: reduce\) \{\s*(transition|animation): none;/,
      );
    }
  });
});

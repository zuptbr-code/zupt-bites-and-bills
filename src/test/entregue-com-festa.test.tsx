import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { OrderTrack, type OrderStep } from "@/components/OrderTrack";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function show(step: OrderStep, delivered: boolean) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<OrderTrack step={step} times={[]} delivered={delivered} />));
  const change = (next: OrderStep, done: boolean) =>
    act(() => root.render(<OrderTrack step={next} times={[]} delivered={done} />));
  const current = () => place.querySelector("[data-etapa-atual]")!;
  return { place, root, change, current };
}

// Polimento 43 (7.80): entregue com festa.
describe("Entregue com festa (Polimento 43)", () => {
  it("entregue com a tela aberta: a Sua casa chega com um movimento alegre e um anel que abre", () => {
    const { place, root, change, current } = show("entregue", false); // the courier has arrived
    expect(current().hasAttribute("data-festa")).toBe(false);
    change("entregue", true);
    expect(current().hasAttribute("data-festa")).toBe(true);
    expect(current().getAttribute("class")).toBe("z-festa");
    expect(place.querySelector("[data-estouro]")?.getAttribute("class")).toContain("z-estouro");
    act(() => root.unmount());
  });

  it("aberta já entregue: sem festa, como antes", () => {
    const { place, root, current } = show("entregue", true);
    expect(current().hasAttribute("data-festa")).toBe(false);
    expect(current().getAttribute("class")).toBeNull();
    expect(place.querySelector("[data-estouro]")).toBeNull();
    act(() => root.unmount());
  });

  it("uma vez só: com a animação feita, a festa não volta sozinha", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    for (const name of ["z-festa", "z-estouro"]) {
      const block = styles.slice(styles.indexOf(`@utility ${name} {`)).slice(0, 300);
      expect(block).not.toContain("infinite");
      expect(block).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
    }
    const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
    expect(screen).toContain('delivered={situation === "entregue"}');
  });
});

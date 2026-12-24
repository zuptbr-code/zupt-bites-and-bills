import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { MinimumLine } from "@/components/MinimumLine";
import { formatBRL } from "@/lib/cart";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

function show(props: { missingCents: number; fill: number; minCents?: number }) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  const root = createRoot(place);
  act(() => root.render(<MinimumLine {...props} />));
  return { place, root };
}

// Polimento 31 (7.67): na sacola, o pedido mínimo com a linha que enche, como na loja.
describe("Pedido mínimo com a linha que enche (Polimento 31)", () => {
  it("na sacola, o texto de antes (com o mínimo) e a linha", () => {
    const { place, root } = show({ missingCents: 1350, fill: 0.325, minCents: 2000 });
    expect(place.querySelector('[role="status"]')?.textContent).toBe(
      `Faltam ${formatBRL(1350)} para o pedido mínimo de ${formatBRL(2000)}.`,
    );
    expect((place.querySelector("[data-linha-do-minimo]") as HTMLElement).style.width).toBe(
      "32.5%",
    );
    act(() => root.unmount());
  });

  it("na loja, continua como antes, sem o valor do mínimo", () => {
    const { place, root } = show({ missingCents: 700, fill: 0.65 });
    expect(place.querySelector('[role="status"]')?.textContent).toBe(
      `Faltam ${formatBRL(700)} para o pedido mínimo`,
    );
    act(() => root.unmount());
  });

  it("a sacola usa a linha da loja no lugar do texto sozinho", () => {
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toContain("<MinimumLine");
    expect(screen).toContain("fill={minimumFill(totals.itemsCents, totals.minOrderCents)}");
    expect(screen).toContain("minCents={totals.minOrderCents}");
  });
});

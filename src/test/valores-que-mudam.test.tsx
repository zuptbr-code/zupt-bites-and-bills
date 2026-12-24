import { readFileSync } from "node:fs";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";

import { ChangingValue } from "@/components/ChangingValue";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

// Polimento 30 (7.66): os valores da sacola mudam suave, e a linha mostra "2 × R$ 6,50".
describe("Valores que mudam suave (Polimento 30)", () => {
  it("o primeiro valor só aparece; quando muda, sobe suave", () => {
    const place = document.createElement("div");
    document.body.appendChild(place);
    const root = createRoot(place);
    const show = (text: string) => act(() => root.render(<ChangingValue text={text} />));
    const value = () => place.querySelector("[data-valor-que-muda]");
    show("R$ 36,90");
    const first = value();
    expect(first?.textContent).toBe("R$ 36,90");
    expect(first?.className).not.toContain("animate-in");
    show("R$ 43,40");
    const next = value();
    expect(next?.textContent).toBe("R$ 43,40");
    expect(next?.className).toContain("animate-in");
    expect(next?.className).toContain("motion-reduce:animate-none");
    // Back to the first value, it comes up too.
    show("R$ 36,90");
    expect(value()?.className).toContain("animate-in");
    act(() => root.unmount());
  });

  it('a sacola usa o movimento no total, no "Você paga na entrega" e no botão do pedido', () => {
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toContain("<ChangingValue text={formatBRL(totals.totalCents)} />");
    expect(screen.match(/<ChangingValue text=\{formatBRL\(atDelivery\)\} \/>/g)).toHaveLength(2);
  });

  it("com 2 ou mais unidades, a linha mostra a conta; no peso, não", () => {
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toContain("{!grams && qty >= 2 && (");
    expect(screen).toContain("· {qty} × {formatBRL(unitCents)}");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 46 (7.83): recusado e cancelado mais acolhedores.
describe("Recusado e cancelado mais acolhedores (Polimento 46)", () => {
  const screen = readFileSync("src/routes/pedido.$numero.tsx", "utf8");
  const part = screen.slice(
    screen.indexOf('if (situation === "recusado" || situation === "cancelado")'),
  );

  it("um desenho leve, a sacola com um X suave, acima do motivo", () => {
    const drawing = part.indexOf('data-desenho-do-pedido-parado=""');
    expect(drawing).toBeGreaterThan(0);
    expect(drawing).toBeLessThan(part.indexOf("Motivo</h2>"));
    expect(part.slice(drawing - 60, drawing)).toContain("aria-hidden");
    expect(part.slice(drawing, drawing + 900)).toContain("<ShoppingBag");
    expect(part.slice(drawing, drawing + 900)).toContain("<X ");
    expect(part.slice(drawing, drawing + 300)).toContain("motion-reduce:animate-none");
  });

  it('os botões e o "Nada foi cobrado" continuam', () => {
    expect(part).toContain("Nada foi cobrado: no Zupt você só paga na entrega.");
    expect(part).toContain("Escolher outra loja");
    expect(part).toContain("Voltar ao início");
  });
});

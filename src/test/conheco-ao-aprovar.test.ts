// Polimento 69 (seção 12, item 69): a caixinha "Conheço este entregador e me responsabilizo por
// ele." também no Aprovar dos "Pedidos para entregar"; sem marcar, a loja não aprova.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KNOWS_COURIER_ERROR, KNOWS_COURIER_LABEL } from "@/lib/catalog";

describe("Caixinha ao aprovar o entregador (Polimento 69)", () => {
  const screen = readFileSync("src/routes/painel.$slug_.entrega.tsx", "utf8");
  const start = screen.indexOf('<section aria-label="Pedidos para entregar">');
  const block = screen.slice(start, screen.indexOf("</section>", start));

  it("cada pedido para entregar tem a caixinha, com o mesmo texto do convite", () => {
    expect(KNOWS_COURIER_LABEL).toBe("Conheço este entregador e me responsabilizo por ele.");
    expect(block).toContain('type="checkbox"');
    expect(block).toContain("{KNOWS_COURIER_LABEL}");
    expect(block).toContain("checked={knowsAsking[one.phone] === true}");
  });

  it("sem marcar, Aprovar não aprova e diz o que falta", () => {
    const approve = block.slice(block.indexOf("setApproveTried(one.phone);"));
    expect(approve.indexOf("if (!knowsAsking[one.phone]) return;")).toBeLessThan(
      approve.indexOf("approveCourierRequest(store.slug, one.phone)"),
    );
    expect(block).toContain("{KNOWS_COURIER_ERROR}");
    expect(block).toContain('role="alert"');
    expect(KNOWS_COURIER_ERROR).toBe(
      "Marque que você conhece este entregador e se responsabiliza por ele.",
    );
  });

  it("Recusar continua sem a caixinha", () => {
    expect(block).toContain("onClick={() => refuseCourierRequest(store.slug, one.phone)}");
  });
});

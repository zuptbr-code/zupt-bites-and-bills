import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Pedido do dono (24/12/2026): sem o selo "Edit with Lovable" no site publicado.
describe("O selo do Lovable", () => {
  it("fica escondido no site publicado", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    expect(styles).toMatch(/#lovable-badge \{\s*display: none !important;\s*\}/);
  });
});

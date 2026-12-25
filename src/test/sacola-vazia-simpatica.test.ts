import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 36 (7.72): sacola vazia mais simpática.
describe("Sacola vazia mais simpática (Polimento 36)", () => {
  const screen = readFileSync("src/routes/sacola.tsx", "utf8");
  const styles = readFileSync("src/styles.css", "utf8");

  it("o desenho da sacola entra com um balanço leve, uma vez, parado para quem desligou", () => {
    expect(screen).toMatch(/data-sacola-vazia=""\s*className="balanca /);
    const swing = styles.slice(styles.indexOf("@utility balanca"));
    expect(swing).toMatch(/animation: balanca [^;]+ both;/);
    expect(swing).toMatch(/prefers-reduced-motion: reduce\) \{\s*animation: none;/);
    expect(styles).toContain("@keyframes balanca {");
  });

  it('quem acabou de tirar tudo ganha "Voltar para a loja", além do Início', () => {
    expect(screen).toContain("if (cart.storeSlug) setLeftStore(cart.storeSlug);");
    expect(screen).toContain("const emptiedStore = leftStore ? getStore(leftStore) : undefined;");
    expect(screen).toMatch(
      /params=\{\{ slug: emptiedStore\.slug \}\}[\s\S]{0,300}Voltar para a loja/,
    );
    // The Início stays, in both cases.
    expect(screen.match(/Voltar para o início/g)).toHaveLength(2);
  });
});

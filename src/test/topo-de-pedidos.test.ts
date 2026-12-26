import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 55 (7.93): na tela Pedidos, o topo que fica.
describe("Topo que fica na tela Pedidos (Polimento 55)", () => {
  const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
  const hook = readFileSync("src/components/useTitleGone.ts", "utf8");

  it("a barra aparece quando o título grande sai da tela", () => {
    expect(hook).toContain("el.getBoundingClientRect().bottom < 0");
    expect(screen).toContain("const titleGone = useTitleGone(bigTitle);");
    expect(screen).toContain("<h1 ref={bigTitle}");
  });

  it('uma barra fina de vidro com "Pedidos", só para os olhos', () => {
    const bar = screen.slice(
      screen.indexOf('data-barra-fina=""') - 60,
      screen.indexOf("</div>", screen.indexOf('data-barra-fina=""')),
    );
    expect(bar).toContain("aria-hidden");
    expect(bar).toContain("bg-card/90");
    expect(bar).toContain("backdrop-blur-md");
    expect(bar).toContain(">Pedidos</p>");
    expect(bar).toContain("pointer-events-none invisible -translate-y-full opacity-0");
    expect(bar).toContain("motion-reduce:transition-none");
  });
});

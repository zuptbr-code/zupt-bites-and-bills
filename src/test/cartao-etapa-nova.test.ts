import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Polimento 51 (7.89): na tela Pedidos, etapa nova com aviso suave.
describe("Etapa nova com aviso suave no cartão (Polimento 51)", () => {
  const screen = readFileSync("src/routes/pedidos.tsx", "utf8");
  const part = screen.slice(
    screen.indexOf("function ProgressTitle("),
    screen.indexOf("function OrdersPage("),
  );

  it("guarda a etapa de quando a tela abriu e só anima quando ela muda", () => {
    expect(part).toContain("const [openedWith] = useState(status);");
    expect(part).toContain("const changed = status !== openedWith;");
  });

  it("o título e a linha de baixo entram suaves, com a chave da etapa, como no acompanhamento", () => {
    expect(part).toContain('<span key={status} data-etapa-nova="" className={NEW_STEP_IN}>');
    expect(part).toContain("className={`${NEW_STEP_IN} delay-100 fill-mode-backwards`}");
    // Sem vibrar: só a tela do pedido vibra.
    expect(part).not.toContain("buzzNewStep");
  });

  it("cada cartão em andamento usa o título novo", () => {
    expect(screen).toMatch(
      /<ProgressTitle\s+status=\{current\.status\}\s+title=\{title\}\s+text=\{text\}/,
    );
  });
});

// Plano de polimento, Etapa T5 (docs/plano-polimento.md, 27/12/2026): "Ver todas" e "Limpar" com
// 44 px de altura para o dedo, sem mudar o desenho; e os outros toques pequenos do app do cliente.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa T5: toques maiores no app do cliente", () => {
  it("a área de toque cresce para fora, invisível, com 44 px", () => {
    const css = read("src/styles.css");
    const rule = css.slice(css.indexOf("@utility toque-maior"));
    expect(rule).toContain("position: relative;");
    expect(rule).toContain('content: "";');
    expect(rule).toContain("position: absolute;");
    expect(rule).toContain("height: max(100%, 44px);");
    expect(rule).toContain("transform: translate(-50%, -50%);");
  });

  it("o Ver todas e o Limpar do Início e o Limpar da Buscar, com o mesmo desenho", () => {
    const home = read("src/routes/index.tsx");
    expect(
      home.match(/className="toque-maior text-\[15px\] font-semibold text-secondary-foreground"/g),
    ).toHaveLength(2);
    const search = read("src/routes/buscar.tsx");
    expect(search).toContain(
      'className="toque-maior text-[15px] font-semibold text-secondary-foreground"',
    );
  });

  it("os links de baixo das telas de Entrar, Criar conta e Esqueci a senha", () => {
    expect(read("src/routes/entrar.tsx")).toContain(
      '<Link to="/criar-conta" className={`toque-maior ${authLink}`}>',
    );
    expect(read("src/routes/criar-conta.tsx")).toContain(
      '<Link to="/entrar" className={`toque-maior ${authLink}`}>',
    );
    expect(
      read("src/routes/esqueci-senha.tsx").match(/className=\{`toque-maior \$\{authLink\}`\}/g),
    ).toHaveLength(2);
  });

  it("o Painel da loja e o app do entregador não mudam", () => {
    for (const path of ["src/routes/painel.entrar.tsx", "src/routes/entregador.entrar.tsx"]) {
      expect(read(path)).not.toContain("toque-maior");
    }
  });
});

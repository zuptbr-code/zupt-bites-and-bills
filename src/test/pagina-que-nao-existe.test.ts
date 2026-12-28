// Plano de polimento, Etapa T8 (docs/plano-polimento.md, 27/12/2026): a página que não existe e a
// tela de erro geral no jeito das outras telas de aviso, com os botões grandes.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = readFileSync("src/routes/__root.tsx", "utf8");

describe("Etapa T8: a página que não existe e a tela de erro", () => {
  it("a página que não existe sem o 404, com o botão grande da tela de aviso", () => {
    expect(root).not.toContain(">404<");
    expect(root).toMatch(
      /<ScreenNotFound\s+title="Página não encontrada"\s+text="Esta página não existe ou mudou de lugar\."\s+\/>/,
    );
    const message = readFileSync("src/components/ScreenMessage.tsx", "utf8");
    expect(message).toContain(
      "const home = useRouterState({ select: (state) => areaHome(state.location.pathname) });",
    );
    expect(message).toContain("Voltar para o início");
  });

  it("a tela de erro geral com os dois botões grandes e a volta para o começo da área", () => {
    expect(root).toContain("Não foi possível abrir esta página");
    expect(root).toContain("Tentar de novo");
    expect(root).toContain("Voltar para o início");
    expect(root).not.toContain("Voltar ao início");
    expect(root.match(/flex h-12 items-center justify-center rounded-full/g)).toHaveLength(2);
    expect(root).toContain("href={home}");
    expect(root).toContain(
      'reportLovableError(error, { boundary: "tanstack_root_error_component" });',
    );
  });
});

// Nome no Google (fonte da verdade 7.250, pedido do dono em 31/12/2026): para o Google mostrar o
// nome e o logo do Zupz na tela do "Entrar com Google", a página inicial diz o que é o Zupz e leva
// aos Termos e à Política, e a Política diz o que vem do Google.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { PROVISIONAL } from "@/components/LegalPage";
import { TERMS_VERSION } from "@/lib/account";

const read = (path: string) => readFileSync(path, "utf8");
const inicio = read("src/routes/index.tsx");
const politica = read("src/routes/privacidade.tsx");

describe("Nome no Google: o fim do Início", () => {
  it("diz o que é o Zupz, com o nome do app", () => {
    expect(inicio).toContain(
      '"O Zupz é o app para pedir comida, mercado, farmácia e itens para pet perto de você, e rachar a conta com os amigos no Pix."',
    );
  });

  it("leva aos Termos de uso e à Política de privacidade, com o toque maior", () => {
    const footer = inicio.slice(inicio.indexOf("<footer"), inicio.indexOf("</footer>"));
    expect(footer).toContain("<p>{about}</p>");
    expect(footer).toContain('<Link to="/termos" className={legalLink}>');
    expect(footer).toContain('<Link to="/privacidade" className={legalLink}>');
    expect(footer).toContain("Termos de uso");
    expect(footer).toContain("Política de privacidade");
    expect(inicio).toContain(
      'const legalLink = "toque-maior font-bold text-secondary-foreground";',
    );
  });

  it("fica sempre no fim, buscando ou não: depois da lista e antes da barra de baixo", () => {
    const end = inicio.indexOf("</main>");
    const footer = inicio.indexOf("<footer");
    const nav = inicio.indexOf("<BottomNav");
    expect(end).toBeGreaterThan(0);
    expect(footer).toBeGreaterThan(end);
    expect(nav).toBeGreaterThan(footer);
  });

  it("o resto do Início não muda: o Ver todas e o Limpar com o mesmo desenho", () => {
    expect(
      inicio.match(
        /className="toque-maior text-\[15px\] font-semibold text-secondary-foreground"/g,
      ),
    ).toHaveLength(2);
  });
});

describe("Nome no Google: a Política", () => {
  it("diz o que vem do Google e o que vira da sua conta", () => {
    expect(politica).toContain(
      "Se você entrar com o Google, o Google manda ao Zupz o seu nome, o seu e-mail e a foto do seu perfil. O nome e o e-mail viram os da sua conta (a foto não é usada), e a sua senha do Google nunca chega ao Zupz.",
    );
  });

  it("a versão dos textos sobe: quem cria a conta aceita a Política nova", () => {
    expect(TERMS_VERSION > "2026-12-31").toBe(true);
    // O que o banco aceita em accept_terms (20261222070000_lei_de_dados.sql).
    expect(TERMS_VERSION).toMatch(/^[0-9a-z.-]{1,20}$/);
  });

  it("o aviso de texto provisório continua, até a revisão do advogado", () => {
    expect(PROVISIONAL).toBe(
      "Texto provisório, para teste. Será revisado por um advogado antes do lançamento.",
    );
  });
});

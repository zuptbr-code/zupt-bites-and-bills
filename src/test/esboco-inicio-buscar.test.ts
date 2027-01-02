// Plano de polimento, Etapa T2 (docs/plano-polimento.md, 27/12/2026): o Início e a Buscar abrem
// com o desenho da tela enquanto o banco responde, e não com "Carregando…" sozinho.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa T2: Início e Buscar abrem com o desenho", () => {
  const provider = read("src/components/AppProvider.tsx");

  it("o Início e a Buscar esperam com o desenho próprio", () => {
    expect(provider).toContain('useMatch({ from: "/", shouldThrow: false })');
    expect(provider).toContain('useMatch({ from: "/buscar", shouldThrow: false })');
    // Ajuste do teste no celular (a), 02/01/2027: no modo da loja, o desenho da página da loja.
    expect(provider).toContain(
      "if (homePage) return <StoreModeSketch normal={<HomeSkeleton />} />;",
    );
    expect(provider).toContain(
      "if (searchPage) return <StoreModeSketch normal={<SearchSkeleton />} />;",
    );
  });

  it("as telas que já tinham desenho continuam com o delas", () => {
    for (const sketch of [
      "<StoreSkeleton",
      "<ItemSkeleton",
      "<BagSkeleton />",
      "<OrderSkeleton",
      "<OrdersSkeleton />",
      "<AboutSkeleton",
    ]) {
      expect(provider).toContain(sketch);
    }
  });

  it("quem não enxerga ouve Carregando, e o desenho não é lido", () => {
    for (const file of ["src/components/HomeSkeleton.tsx", "src/components/SearchSkeleton.tsx"]) {
      const sketch = read(file);
      expect(sketch).toContain('role="status"');
      expect(sketch).toContain('aria-busy="true"');
      expect(sketch).toContain('<span className="sr-only">Carregando…</span>');
      expect(sketch).toContain("<div aria-hidden>");
    }
  });

  it("o Início tem o logo, o endereço, a busca, as quatro categorias e o menu de baixo", () => {
    const home = read("src/components/HomeSkeleton.tsx");
    expect(home).toContain("<ZuptLogo");
    expect(home).toContain("<MapPin");
    expect(home).toContain("O que vai ser hoje?");
    expect(home).toContain("categories.map");
    expect(home).toContain('<NavSkeleton active="inicio" />');
  });

  it("a Buscar tem a busca, os filtros, as categorias e o menu de baixo", () => {
    const search = read("src/components/SearchSkeleton.tsx");
    expect(search).toContain("storeFilters.map");
    expect(search).toContain("categories.map");
    expect(search).toContain('<NavSkeleton active="buscar" />');
  });

  it("o menu de baixo do desenho é só desenho, com as quatro abas", () => {
    const nav = read("src/components/NavSkeleton.tsx");
    expect(nav).toContain("aria-hidden");
    for (const name of ["Início", "Buscar", "Pedidos", "Perfil"]) expect(nav).toContain(name);
    expect(nav).not.toContain("<Link");
  });
});

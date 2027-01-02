// Etapa 76 do plano do fechamento final (pedido do dono em 28/12/2026: "Sim, pode começar as
// etapas 73 a 79 no automático"): a ordem e os nomes das seções do cardápio. Renomear muda o
// nome em todos os itens da seção; a página da loja, as abas e o Painel seguem a ordem nova; os
// pedidos antigos não mudam.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { changedRows } from "@/lib/catalog-db";
import {
  checkSections,
  itemsOfStore,
  menuGroups,
  moveSection,
  sampleCatalog,
  saveSections,
  sectionsWithItems,
  storeSections,
  getStore,
} from "@/lib/catalog";

const read = (path: string) => readFileSync(path, "utf8");
const brasa = "brasa-do-bairro";
const keep = (names: string[]) => names.map((name) => ({ from: name, name }));

describe("Etapa 76: as seções do cardápio", () => {
  it("a lista na ordem do cardápio, com as seções de itens fora da lista no fim", () => {
    expect(storeSections(brasa, sampleCatalog)).toEqual(["Burgers", "Porções", "Bebidas"]);
    const loose = {
      ...sampleCatalog,
      items: [
        ...sampleCatalog.items,
        { ...itemsOfStore(brasa, sampleCatalog)[0]!, id: "x", section: "Combos" },
      ],
    };
    expect(storeSections(brasa, loose)).toEqual(["Burgers", "Porções", "Bebidas", "Combos"]);
    expect(storeSections("nao-existe", sampleCatalog)).toEqual([]);
  });

  it("subir e descer", () => {
    expect(moveSection(["A", "B", "C"], 2, -1)).toEqual(["A", "C", "B"]);
    expect(moveSection(["A", "B", "C"], 0, 1)).toEqual(["B", "A", "C"]);
    expect(moveSection(["A", "B", "C"], 0, -1)).toEqual(["A", "B", "C"]);
    expect(moveSection(["A", "B", "C"], 2, 1)).toEqual(["A", "B", "C"]);
  });

  it("nome vazio e nome repetido não passam (espaços e maiúsculas não contam)", () => {
    expect(checkSections([{ from: "A", name: "  " }])).toEqual(["Escreva o nome da seção."]);
    expect(
      checkSections([
        { from: "Burgers", name: "Lanches" },
        { from: "Porções", name: "  lanches " },
      ]),
    ).toEqual([undefined, "Já tem uma seção com este nome."]);
    expect(saveSections(sampleCatalog, brasa, [{ from: "Burgers", name: "" }])).toBeNull();
    expect(saveSections(sampleCatalog, "nao-existe", keep(["A"]))).toBeNull();
  });

  it("a ordem nova vale na página da loja, nas abas e no Painel", () => {
    const next = saveSections(sampleCatalog, brasa, keep(["Bebidas", "Burgers", "Porções"]))!;
    expect(getStore(brasa, next)?.sections).toEqual(["Bebidas", "Burgers", "Porções"]);
    expect(sectionsWithItems(brasa, next)).toEqual(["Bebidas", "Burgers", "Porções"]);
    expect(menuGroups(brasa, next).map((group) => group.title)).toEqual([
      "Bebidas",
      "Burgers",
      "Porções",
    ]);
    // Só a ordem: nenhum item muda.
    expect(changedRows(sampleCatalog, next).items).toEqual([]);
    expect(changedRows(sampleCatalog, next).stores.map((row) => row.slug)).toEqual([brasa]);
  });

  it("renomear muda o nome em todos os itens da seção, só desta loja", () => {
    const before = itemsOfStore(brasa, sampleCatalog).filter((item) => item.section === "Burgers");
    const next = saveSections(sampleCatalog, brasa, [
      { from: "Burgers", name: " Lanches " },
      ...keep(["Porções", "Bebidas"]),
    ])!;
    expect(getStore(brasa, next)?.sections).toEqual(["Lanches", "Porções", "Bebidas"]);
    const after = itemsOfStore(brasa, next).filter((item) => item.section === "Lanches");
    expect(after.map((item) => item.id)).toEqual(before.map((item) => item.id));
    expect(itemsOfStore(brasa, next).some((item) => item.section === "Burgers")).toBe(false);
    // Os itens das outras lojas não mudam.
    const others = (catalog: typeof sampleCatalog) =>
      catalog.items.filter((item) => item.storeSlug !== brasa);
    expect(others(next)).toEqual(others(sampleCatalog));
    expect(
      changedRows(sampleCatalog, next)
        .items.map((row) => row.id)
        .sort(),
    ).toEqual(before.map((item) => item.id).sort());
  });

  it("trocar dois nomes entre si funciona", () => {
    const next = saveSections(sampleCatalog, brasa, [
      { from: "Burgers", name: "Bebidas" },
      { from: "Porções", name: "Porções" },
      { from: "Bebidas", name: "Burgers" },
    ])!;
    const burgers = itemsOfStore(brasa, sampleCatalog).filter((i) => i.section === "Burgers");
    expect(
      itemsOfStore(brasa, next)
        .filter((i) => i.section === "Bebidas")
        .map((i) => i.id),
    ).toEqual(burgers.map((i) => i.id));
  });

  it("a tela Seções e o botão em Itens", () => {
    const page = read("src/routes/painel.$slug_.secoes.tsx");
    for (const text of [
      "Renomear",
      "Subir ${shown}",
      "Descer ${shown}",
      "Salvar",
      "saveStoreSections",
    ]) {
      expect(page).toContain(text);
    }
    expect(read("src/routes/painel.$slug_.itens.tsx")).toContain('to="/painel/$slug/secoes"');
  });
});

describe("o Salvar das seções aparece no celular (7.306)", () => {
  it("the screen has no bottom bar, which covered the Salvar bar, like the other edit screens", () => {
    const screen = read("src/routes/painel.$slug_.secoes.tsx");
    expect(screen).toContain('<StoreFrame store={store} className="pb-32">');
    expect(screen).not.toContain('active="itens"');
    expect(screen).toContain("panelBarClass");
  });
});

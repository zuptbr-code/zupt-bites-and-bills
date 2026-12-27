// Etapa C1 do plano das telas do cliente (docs/plano-cliente.md, decisão D1, 27/12/2026): uma
// farmácia e um pet shop de exemplo, só no banco de teste, para as categorias Farmácia e Pet
// poderem ser testadas. Os pedidos de exemplo (e todos os números feitos deles) não mudam.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { itemsOfStore, sampleCatalog } from "@/lib/catalog";
import { searchCatalog } from "@/lib/search";
import { STORE_ACCOUNT_EMAIL, sampleCouriers, sampleOrdersFor, stores } from "@/lib/sample-data";
import { seedSql } from "@/lib/test-seed";
import { stepCents } from "@/lib/weight";

const farmacia = stores.find((store) => store.slug === "farmacia-saude")!;
const pet = stores.find((store) => store.slug === "pet-amigo")!;

describe("Etapa C1: a farmácia e o pet shop de exemplo", () => {
  it("uma loja de cada categoria nova, aprovada, aberta e da conta de loja de exemplo", () => {
    expect(farmacia).toMatchObject({ name: "Farmácia Saúde", category: "farmacia" });
    expect(pet).toMatchObject({ name: "Pet Amigo", category: "pet", minOrderCents: 2000 });
    for (const store of [farmacia, pet]) {
      expect(store).toMatchObject({
        status: "aprovada",
        open: true,
        ownerEmail: STORE_ACCOUNT_EMAIL,
        rating: "Nova",
        reviews: 0,
        // Sem fotos novas: aparece o desenho do Z.
        photo: "",
        cover: "",
      });
      expect(store.hours).toHaveLength(7);
      expect(store.address?.city).toBe("Pouso Alegre");
    }
    // As três de antes continuam no começo da lista, na mesma ordem.
    expect(stores.slice(0, 3).map((store) => store.slug)).toEqual([
      "brasa-do-bairro",
      "cantina-da-nona",
      "mercado-sol",
    ]);
  });

  it("os produtos ficam nas seções da loja, sem fotos", () => {
    for (const store of [farmacia, pet]) {
      const items = itemsOfStore(store.slug, sampleCatalog);
      expect(items.length).toBeGreaterThanOrEqual(6);
      for (const item of items) {
        expect(store.sections).toContain(item.section);
        expect(item).toMatchObject({ photo: "", alt: "", available: true });
      }
      // Cada seção tem pelo menos um produto.
      for (const section of store.sections) {
        expect(items.some((item) => item.section === section)).toBe(true);
      }
    }
    expect(farmacia.sections).toEqual(["Higiene", "Cuidados", "Bem-estar"]);
    expect(pet.sections).toEqual(["Cachorro", "Gato", "Brinquedos"]);
  });

  it("a farmácia só tem produtos sem receita (a receita espera o advogado, decisão D4)", () => {
    const words = itemsOfStore(farmacia.slug, sampleCatalog)
      .map((item) => `${item.name} ${item.description}`.toLowerCase())
      .join(" ");
    for (const word of ["remédio", "comprimido", "receita", "antibiótico", "mg"]) {
      expect(words).not.toContain(word);
    }
  });

  it("o pet shop vende uma ração por peso, de 500 em 500 g", () => {
    const racao = itemsOfStore(pet.slug, sampleCatalog).find((item) => item.weightStep);
    expect(racao).toMatchObject({ id: "racao-para-cachorro", weightStep: 500, priceCents: 1890 });
    expect(stepCents(racao!.priceCents, 500)).toBe(945);
  });

  it("um entregador em cada loja, sem conta de entregador", () => {
    expect(sampleCouriers["farmacia-saude"]).toEqual([{ name: "Bruno", phone: "(35) 99566-1122" }]);
    expect(sampleCouriers["pet-amigo"]).toEqual([{ name: "Diego", phone: "(35) 99477-3344" }]);
  });

  it("sem pedidos de exemplo: os pedidos ficam só nas três lojas de antes", () => {
    for (const day of ["2026-12-27T21:30:00", "2026-11-03T10:00:00"]) {
      const slugs = new Set(sampleOrdersFor(new Date(day)).map((order) => order.storeSlug));
      expect([...slugs].sort()).toEqual(["brasa-do-bairro", "cantina-da-nona", "mercado-sol"]);
    }
  });

  it("as categorias Farmácia e Pet mostram a loja, e a busca acha os produtos", () => {
    expect(
      searchCatalog({ term: "", filters: [], category: "farmacia" }).stores.map((s) => s.slug),
    ).toEqual(["farmacia-saude"]);
    expect(
      searchCatalog({ term: "", filters: [], category: "pet" }).stores.map((s) => s.slug),
    ).toEqual(["pet-amigo"]);
    expect(searchCatalog({ term: "protetor", filters: [] }).items.map((item) => item.id)).toEqual([
      "protetor-solar",
    ]);
    expect(
      searchCatalog({ term: "racao", filters: [], category: "pet" }).items.map((item) => item.id),
    ).toEqual(["racao-para-cachorro", "racao-para-gato"]);
  });

  it("os dados do banco de teste levam as duas lojas e os produtos", () => {
    const sql = seedSql();
    for (const text of ['"slug": "farmacia-saude"', '"slug": "pet-amigo"', '"id": "arranhador"']) {
      expect(sql).toContain(text);
    }
    expect(readFileSync("supabase/dados-de-teste.sql", "utf8")).toBe(sql);
  });
});

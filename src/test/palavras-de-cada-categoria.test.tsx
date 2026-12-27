// Etapa C2 do plano das telas do cliente (docs/plano-cliente.md, decisão D2, 27/12/2026): as
// palavras de cada categoria. Comida continua igual; Mercado, Farmácia e Pet têm as suas.
import { readFileSync } from "node:fs";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AboutOrderBar } from "@/components/AboutOrderBar";
import { MenuPhotos } from "@/components/MenuPhotos";
import { CATEGORY_WORDS, SEARCH_ALL, searchHint, wordsOf } from "@/lib/palavras";
import { menuItems } from "@/lib/sample-data";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to: _to,
    params: _p,
    search: _s,
    ...rest
  }: { children: ReactNode } & Record<string, unknown>) => <a {...rest}>{children}</a>,
}));

afterEach(() => {
  document.body.innerHTML = "";
});

function show(node: ReactNode) {
  const place = document.createElement("div");
  document.body.appendChild(place);
  act(() => createRoot(place).render(node));
  return place;
}

const read = (path: string) => readFileSync(path, "utf8");

describe("Etapa C2: as palavras de cada categoria", () => {
  it("comida continua com as palavras de antes", () => {
    expect(CATEGORY_WORDS.comida).toEqual({
      search: "Buscar prato ou loja",
      seeMenu: "Ver cardápio",
      menuPhotos: "Fotos do cardápio",
      closedLine: "Dá para olhar o cardápio, mas não dá para pedir.",
      itemGone: "Este item não está no cardápio da loja.",
      sectionsLabel: "Categorias do cardápio",
      thanks: "Bom apetite!",
      ratingHint: "O que você achou da comida e da entrega",
      noStores: "Ainda não há lojas de comida perto de você.",
      noStoresLine: "Quando um restaurante da sua região entrar no Zupt, ele aparece aqui.",
    });
  });

  it("mercado, farmácia e pet: produtos em vez de cardápio, sem Bom apetite", () => {
    for (const id of ["mercado", "farmacia", "pet"] as const) {
      const words = CATEGORY_WORDS[id];
      expect(words).toMatchObject({
        seeMenu: "Ver produtos",
        menuPhotos: "Fotos dos produtos",
        closedLine: "Dá para olhar os produtos, mas não dá para pedir.",
        itemGone: "Este produto não está mais na loja.",
        sectionsLabel: "Seções da loja",
        ratingHint: "O que você achou dos produtos e da entrega",
      });
      expect(JSON.stringify(words)).not.toMatch(/cardápio|comida|apetite|prato/i);
    }
    expect(CATEGORY_WORDS.mercado.search).toBe("Buscar no mercado");
    expect(CATEGORY_WORDS.farmacia.search).toBe("Buscar na farmácia");
    expect(CATEGORY_WORDS.pet.search).toBe("Buscar no pet shop");
    expect(CATEGORY_WORDS.mercado.thanks).toBe("Obrigado por pedir pelo Zupt!");
    expect(CATEGORY_WORDS.farmacia.thanks).toBe("Obrigado por pedir pelo Zupt!");
    expect(CATEGORY_WORDS.pet.thanks).toBe("Seu pet agradece!");
  });

  it("uma categoria que o app não conhece usa as palavras de comida", () => {
    expect(wordsOf("outra")).toBe(CATEGORY_WORDS.comida);
    expect(wordsOf(undefined)).toBe(CATEGORY_WORDS.comida);
    expect(wordsOf(null)).toBe(CATEGORY_WORDS.comida);
  });

  it("a busca sem categoria busca em tudo: Buscar item ou loja", () => {
    expect(SEARCH_ALL).toBe("Buscar item ou loja");
    expect(searchHint(undefined)).toBe("Buscar item ou loja");
    expect(searchHint("comida")).toBe("Buscar prato ou loja");
    expect(searchHint("pet")).toBe("Buscar no pet shop");
  });

  it("cada busca cabe no campo do celular de 320 px (no máximo 20 letras)", () => {
    for (const text of [SEARCH_ALL, ...Object.values(CATEGORY_WORDS).map((w) => w.search)]) {
      expect(text.length).toBeLessThanOrEqual(20);
    }
  });

  it("Sobre a loja: Ver produtos e Fotos dos produtos numa farmácia", () => {
    const bar = show(
      <AboutOrderBar
        slug="farmacia-saude"
        from={null}
        bar={{ kind: "cardapio" }}
        category="farmacia"
      />,
    );
    expect(bar.textContent).toContain("Ver produtos");
    const food = show(
      <AboutOrderBar
        slug="brasa-do-bairro"
        from={null}
        bar={{ kind: "cardapio" }}
        category="comida"
      />,
    );
    expect(food.textContent).toContain("Ver cardápio");
    const items = menuItems.filter((item) => item.storeSlug === "mercado-sol");
    const photos = show(<MenuPhotos items={items} preview={false} category="mercado" />);
    expect(photos.querySelector("h2")?.textContent).toBe("Fotos dos produtos");
  });

  it("as telas usam as palavras da categoria da loja", () => {
    const inicio = read("src/routes/index.tsx");
    expect(inicio).toContain("searchHint(category?.id)");
    expect(inicio).not.toContain('"Buscar prato ou loja"');
    expect(read("src/routes/buscar.tsx")).toContain("placeholder={searchHint(category?.id)}");
    const loja = read("src/routes/loja.$slug.tsx");
    expect(loja).toContain("label={wordsOf(store.category).sectionsLabel}");
    expect(loja).toContain("A loja está fechada agora. {wordsOf(store.category).closedLine}");
    expect(read("src/routes/loja.$slug_.sobre.tsx")).toContain("category={store.category}");
    expect(read("src/routes/loja.$slug_.$itemId.tsx")).toContain(
      "wordsOf(store?.category).itemGone",
    );
    const pedido = read("src/routes/pedido.$numero.tsx");
    expect(pedido).toContain("const thanks = wordsOf(store?.category).thanks;");
    expect(pedido).not.toContain(". Bom apetite!`");
    expect(read("src/routes/pedido.$numero_.avaliar.tsx")).toContain(
      "placeholder={wordsOf(store?.category).ratingHint}",
    );
  });
});

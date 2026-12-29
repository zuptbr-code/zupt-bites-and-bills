// Plano de polimento, Etapa T9 (docs/plano-polimento.md, 27/12/2026; decisão D4): os textos que
// esperavam o dono, com as palavras de cada categoria. A comida fica igual, letra por letra.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { getStore, sampleCatalog } from "@/lib/catalog";
import { NO_STORES_ALL, panelWordsOf } from "@/lib/palavras";
import { GALLERY_HINT, galleryHintFor } from "@/lib/upload";
import { BOT_OPTIONS, botMenu, botOptionsOf, customerMessage, messagesFor } from "@/lib/whatsapp";

const order = { number: "1042", totalCents: 5890, arrival: "19:40", refusalReason: null };
const delivered = (category?: string) => customerMessage("entregue", order, "Loja", category);

describe("Etapa T9: os textos de cada categoria", () => {
  it("Buscar, Ver todas sem nenhuma loja e sem filtro: a frase do Início", () => {
    const search = readFileSync("src/routes/buscar.tsx", "utf8");
    expect(NO_STORES_ALL).toBe("Ainda não há lojas perto de você.");
    expect(search).toMatch(
      /filters\.length > 0\s*\?\s*"Nenhuma loja combina com esses filtros\."\s*:[\s\S]{0,120}NO_STORES_ALL/,
    );
  });

  it("a dica das fotos: na comida igual, fora da comida sem a cozinha", () => {
    expect(GALLERY_HINT).toBe(galleryHintFor(panelWordsOf("comida").galleryWhat));
    expect(GALLERY_HINT).toContain("a fachada, a cozinha, a equipe, o ambiente");
    for (const category of ["mercado", "farmacia", "pet"]) {
      const hint = galleryHintFor(panelWordsOf(category).galleryWhat);
      expect(hint).toContain("a fachada, os produtos, a equipe, o ambiente");
      expect(hint).not.toContain("cozinha");
    }
    const profile = readFileSync("src/routes/painel.$slug_.perfil.tsx", "utf8");
    expect(profile).toContain("galleryHintFor(panelWordsOf(store.category).galleryWhat)");
  });

  it("o WhatsApp do pedido entregue termina como no app", () => {
    const end = "Avalie o pedido no app.";
    expect(delivered()).toBe(`Loja: seu pedido 1042 foi entregue (R$ 58,90). Bom apetite! ${end}`);
    expect(delivered("comida")).toBe(delivered());
    expect(delivered("mercado")).toContain(`Obrigado por pedir pelo Zupz! ${end}`);
    expect(delivered("farmacia")).toContain(`Obrigado por pedir pelo Zupz! ${end}`);
    expect(delivered("pet")).toContain(`Seu pet agradece! ${end}`);
  });

  it("o menu do robô: Ver o cardápio na comida, Ver os produtos fora dela", () => {
    expect(botOptionsOf("comida")).toEqual([...BOT_OPTIONS]);
    expect(botOptionsOf(undefined)).toEqual([...BOT_OPTIONS]);
    for (const category of ["mercado", "farmacia", "pet"]) {
      expect(botOptionsOf(category)[1]).toBe("Ver os produtos");
      expect(botMenu({ welcome: "" }, "Loja", category)).toContain("2. Ver os produtos");
      expect(botMenu({ welcome: "" }, "Loja", category)).not.toContain("cardápio");
    }
    expect(botMenu({ welcome: "" }, "Loja", "comida")).toBe(botMenu({ welcome: "" }, "Loja"));
  });

  it("a mensagem que sai usa a categoria da loja", () => {
    const market = getStore("mercado-sol", sampleCatalog)!;
    const sent = messagesFor(
      { ...order, status: "entregue" },
      {
        ...market,
        whatsapp: { ...market.whatsapp!, customer: { aceito: true, saiu: true, entregue: true } },
      },
      { phone: "(35) 90000-0000", whatsapp: true },
    );
    expect(sent[0]?.text).toContain("Obrigado por pedir pelo Zupz!");
  });
});

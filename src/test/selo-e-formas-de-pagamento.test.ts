// Ideias 4 e 5 do cardápio (pedido do dono em 28/12/2026: "Sim, pode fazer o selo e as formas
// de pagamento no automático"): o selo do item, escolhido pela loja, e as formas de pagamento da
// loja em Sobre a loja, antes de pedir.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  BADGE_LENGTH,
  BADGE_SUGGESTIONS,
  acceptedMethods,
  badgeOf,
  getItem,
  itemFormOf,
  sampleCatalog,
  saveItem,
} from "@/lib/catalog";
import { ITEM_COLUMNS, itemOfRow, itemRow } from "@/lib/catalog-db";

describe("ideia 4: o selo do item", () => {
  it("fica sem espaços sobrando, até 20 letras, e some quando está vazio", () => {
    expect(BADGE_LENGTH).toBe(20);
    expect(BADGE_SUGGESTIONS).toEqual(["Mais pedido", "Especial", "Novo", "Promoção"]);
    expect(badgeOf("  Mais   pedido ")).toEqual({ badge: "Mais pedido" });
    expect(badgeOf("   ")).toEqual({});
    expect(badgeOf(null)).toEqual({});
    expect(badgeOf("x".repeat(30)).badge).toHaveLength(20);
  });

  it("a loja salva o selo no item e pode tirar", () => {
    const catalog = sampleCatalog;
    const item = getItem("brasa-classico", catalog)!;
    expect(item.badge).toBeUndefined();
    expect(itemFormOf(item).badge).toBe("");
    const saved = saveItem(catalog, "brasa-do-bairro", item.id, {
      ...itemFormOf(item),
      badge: " Mais pedido ",
    })!;
    expect(getItem(item.id, saved.catalog)?.badge).toBe("Mais pedido");
    const cleared = saveItem(saved.catalog, "brasa-do-bairro", item.id, {
      ...itemFormOf(getItem(item.id, saved.catalog)!),
      badge: "",
    })!;
    expect(getItem(item.id, cleared.catalog)?.badge).toBeUndefined();
  });

  it("vai e volta do banco (coluna badge), e um item sem selo continua igual", () => {
    expect(ITEM_COLUMNS).toContain("badge");
    const item = getItem("brasa-classico", sampleCatalog)!;
    expect(itemRow(item, 0).badge).toBeNull();
    expect(itemOfRow(itemRow(item, 0))).toEqual(item);
    const withBadge = { ...item, badge: "Especial" };
    expect(itemRow(withBadge, 0).badge).toBe("Especial");
    expect(itemOfRow(itemRow(withBadge, 0)).badge).toBe("Especial");
  });

  it("aparece em cima do nome, na loja e na tela do item; o formulário tem o campo", () => {
    expect(readFileSync("src/routes/loja.$slug.tsx", "utf8")).toContain(
      "{item.badge && <ItemBadge badge={item.badge}",
    );
    expect(readFileSync("src/routes/loja.$slug_.$itemId.tsx", "utf8")).toContain(
      "{item.badge && <ItemBadge badge={item.badge}",
    );
    const form = readFileSync("src/routes/painel.$slug_.itens_.$item.tsx", "utf8");
    expect(form).toContain('label="Selo (opcional)"');
    expect(form).toContain('aria-label="Selos prontos"');
    const badge = readFileSync("src/components/ItemBadge.tsx", "utf8");
    expect(badge).toContain("bg-tint-pink");
    expect(badge).toContain("text-secondary-foreground");
  });

  it("a mudança do banco só acrescenta a coluna (nada é apagado nem renomeado)", () => {
    const sql = readFileSync("supabase/migrations/20261228010000_selo_do_item.sql", "utf8");
    expect(sql).toContain("add column if not exists badge text");
    expect(sql).not.toMatch(/\bdrop\b|\brename\b|\bdelete\b|\btruncate\b/i);
  });
});

describe("ideia 5: as formas de pagamento em Sobre a loja", () => {
  it("mostra só o que a loja aceita, com Pix sempre", () => {
    expect(acceptedMethods({ payments: { cartao: true, dinheiro: true } })).toEqual([
      "pix",
      "cartao",
      "dinheiro",
    ]);
    expect(acceptedMethods({ payments: { cartao: false, dinheiro: true } })).toEqual([
      "pix",
      "dinheiro",
    ]);
    const about = readFileSync("src/routes/loja.$slug_.sobre.tsx", "utf8");
    expect(about).toContain("Formas de pagamento");
    expect(about).toContain("<StorePayments store={store} />");
    expect(about).toContain('"Você paga na entrega ou na retirada."');
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { itemFormOf, saveItem, KITCHEN_LENGTH, sampleCatalog } from "@/lib/catalog";
import { catalogOfRows, catalogRows, changedRows, noChanges } from "@/lib/catalog-db";
import { defaultPrinter, kitchenLines, readPrinter, ticketLines, type Ticket } from "@/lib/print";
import { testTicket } from "@/lib/sample-data";
import { exampleCatalog } from "@/lib/test-seed";

// Polimento 75: os ingredientes de cada item na via da cozinha, com o interruptor em Impressora.
const item = sampleCatalog.items[0]!;
const form = (kitchen: string) => ({ ...itemFormOf(item), kitchen });

describe("Polimento 75: o campo do item", () => {
  it("guarda os ingredientes, sem espaços sobrando e até 300 letras", () => {
    const saved = saveItem(sampleCatalog, item.storeSlug, item.id, form("  pão, carne, queijo  "));
    expect(saved?.catalog.items.find((one) => one.id === item.id)?.kitchen).toBe(
      "pão, carne, queijo",
    );
    const long = saveItem(sampleCatalog, item.storeSlug, item.id, form("a".repeat(400)));
    expect(long?.catalog.items.find((one) => one.id === item.id)?.kitchen).toHaveLength(
      KITCHEN_LENGTH,
    );
    const empty = saveItem(sampleCatalog, item.storeSlug, item.id, form("   "));
    expect(empty?.catalog.items.find((one) => one.id === item.id)).not.toHaveProperty("kitchen");
  });

  it("vai para o banco à parte, e só o que mudou", () => {
    const saved = saveItem(sampleCatalog, item.storeSlug, item.id, form("pão, carne"))!.catalog;
    const rows = changedRows(sampleCatalog, saved);
    expect(rows.kitchen).toEqual([
      { item_id: item.id, store_slug: item.storeSlug, ingredients: "pão, carne" },
    ]);
    // The item itself did not change: the menu_items row is not sent again.
    expect(rows.items).toEqual([]);
    expect(noChanges(changedRows(saved, saved))).toBe(true);
    // Tirar os ingredientes também é mudança.
    const cleared = saveItem(saved, item.storeSlug, item.id, form(""))!.catalog;
    expect(changedRows(saved, cleared).kitchen).toEqual([
      { item_id: item.id, store_slug: item.storeSlug, ingredients: "" },
    ]);
  });

  it("volta do banco para o item, e os exemplos não têm ingredientes", () => {
    const rows = catalogRows(sampleCatalog);
    const back = catalogOfRows(
      { ...rows, kitchen: [{ item_id: item.id, store_slug: item.storeSlug, ingredients: "pão" }] },
      sampleCatalog,
    );
    expect(back.items.find((one) => one.id === item.id)?.kitchen).toBe("pão");
    expect(exampleCatalog()).not.toHaveProperty("kitchen");
  });

  it("o cliente nunca lê: só a conta de loja busca e guarda", () => {
    const db = readFileSync("src/lib/catalog-db.ts", "utf8");
    // Etapa 103 (plano final): a leitura vem em partes, ainda só com a conta de loja.
    expect(db).toMatch(/area === "loja"\s*\?\s*readEvery\(\(\) =>\s*db\.from\("item_kitchen"\)/);
    expect(db).toContain('const kitchen = area === "loja" ? (rows.kitchen ?? []) : [];');
    const screen = readFileSync("src/routes/painel.$slug_.itens_.$item.tsx", "utf8");
    expect(screen).toContain("Ingredientes para a cozinha");
    expect(screen).toContain("O cliente não vê.");
  });
});

describe("Polimento 75: na impressão", () => {
  const ticket: Ticket = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10), true);
  const all = (lines: { text: string }[]) => lines.map((line) => line.text).join(" ");

  it("o interruptor começa desligado e é guardado", () => {
    expect(defaultPrinter.ingredients).toBe(false);
    expect(readPrinter({ ingredients: true })?.ingredients).toBe(true);
  });

  it("na via da cozinha, em letra normal, embaixo do item", () => {
    const lines = kitchenLines(ticket, 58);
    const first = lines.findIndex((line) => line.text.startsWith("Ingredientes:"));
    expect(first).toBeGreaterThan(0);
    expect(lines[first]?.big).toBeUndefined();
    expect(lines[first]?.bold).toBeUndefined();
    expect(all(lines)).toContain("carne de 150 g");
  });

  it("na comanda de 1 via sim; na via da entrega não", () => {
    expect(all(ticketLines(ticket, 80))).toContain("Ingredientes: pão, carne de 150 g");
    expect(all(ticketLines(ticket, 80, false, "entrega"))).not.toContain("Ingredientes");
  });

  it("desligado, nada muda", () => {
    const off = testTicket("Brasa do Bairro", new Date(2026, 11, 27, 19, 10));
    expect(all(kitchenLines(off, 58))).not.toContain("Ingredientes");
    const printer = readFileSync("src/components/usePrinter.ts", "utf8");
    expect(printer).toContain("store.printer?.ingredients === true");
  });

  it("a mudança no banco só acrescenta", () => {
    const sql = readFileSync(
      "supabase/migrations/20261227060000_ingredientes_da_cozinha.sql",
      "utf8",
    )
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n");
    expect(sql).toContain("create table if not exists public.item_kitchen");
    expect(sql).toContain("revoke all on table public.item_kitchen from anon, public;");
    expect(sql).not.toMatch(
      /\b(drop table|drop column|rename|delete from|alter table public\.(menu_items|stores))\b/i,
    );
  });
});

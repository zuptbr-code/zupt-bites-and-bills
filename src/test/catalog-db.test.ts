import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { sampleCatalog, type Catalog } from "@/lib/catalog";
import {
  catalogOfRows,
  catalogRows,
  changedRows,
  itemOfRow,
  itemRow,
  noChanges,
  photoBytes,
  storeOfRow,
  storeRow,
} from "@/lib/catalog-db";
import type { PrinterSettings } from "@/lib/print";
import { exampleCatalog } from "@/lib/test-seed";
import { photoGoesToBanco } from "@/lib/upload";

const printer: PrinterSettings = {
  paper: 80,
  mode: "janela",
  copies: 1,
  printOnAccept: true,
  noAccents: false,
};

describe("Etapa 50: lojas e itens no banco", () => {
  it("keeps every example store the same after going to the banco and back", () => {
    sampleCatalog.stores.forEach((store, position) => {
      expect(storeOfRow(storeRow(store, position), store.printer)).toEqual(store);
    });
  });

  it("keeps every example item the same, with options and weight", () => {
    sampleCatalog.items.forEach((item, position) => {
      expect(itemOfRow(itemRow(item, position))).toEqual(item);
    });
    expect(sampleCatalog.items.some((item) => item.options)).toBe(true);
    expect(sampleCatalog.items.some((item) => item.weightStep)).toBe(true);
  });

  it("keeps a deleted item marked, so past orders keep its name", () => {
    const item = { ...sampleCatalog.items[0]!, removed: true };
    expect(itemOfRow(itemRow(item, 0)).removed).toBe(true);
  });

  it("keeps the printer and the couriers of this device, in the banco's order", () => {
    const [first, second] = sampleCatalog.stores;
    const local: Catalog = {
      ...sampleCatalog,
      stores: sampleCatalog.stores.map((store) =>
        store.slug === first!.slug ? { ...store, printer } : store,
      ),
    };
    const rows = catalogRows(sampleCatalog);
    const swapped = {
      stores: rows.stores.map((row) => (row.slug === first!.slug ? { ...row, position: 9 } : row)),
      items: rows.items,
    };
    const result = catalogOfRows(swapped, local);
    expect(result.stores[0]!.slug).toBe(second!.slug);
    expect(result.stores.at(-1)!.slug).toBe(first!.slug);
    expect(result.stores.at(-1)!.printer).toEqual(printer);
    expect(result.couriers).toBe(local.couriers);
  });

  it("sends only what changed", () => {
    expect(noChanges(changedRows(sampleCatalog, sampleCatalog))).toBe(true);
    const item = sampleCatalog.items[2]!;
    const cheaper: Catalog = {
      ...sampleCatalog,
      items: sampleCatalog.items.map((one) =>
        one.id === item.id ? { ...one, priceCents: one.priceCents - 100 } : one,
      ),
    };
    const rows = changedRows(sampleCatalog, cheaper);
    expect(rows.stores).toEqual([]);
    expect(rows.items.map((row) => row.id)).toEqual([item.id]);
    expect(rows.items[0]!.price_cents).toBe(item.priceCents - 100);

    const closed: Catalog = {
      ...sampleCatalog,
      stores: sampleCatalog.stores.map((one, index) =>
        index === 0 ? { ...one, open: false } : one,
      ),
    };
    expect(changedRows(sampleCatalog, closed).stores.map((row) => row.open)).toEqual([false]);
  });

  it("leaves the printer out of the banco (it stays on the store's device)", () => {
    const store = { ...sampleCatalog.stores[0]!, printer };
    expect(changedRows(sampleCatalog, { ...sampleCatalog, stores: [store] }).stores).toEqual([]);
    expect(Object.keys(storeRow(store, 0))).not.toContain("printer");
  });

  it("reads the bytes of a photo before sending it", () => {
    const photo = photoBytes("data:image/jpeg;base64,/9j/");
    expect(photo?.type).toBe("image/jpeg");
    expect([...(photo?.bytes ?? [])]).toEqual([0xff, 0xd8, 0xff]);
    expect(photoBytes("https://exemplo.com/foto.jpg")).toBeNull();
  });

  it("sends the store photos to the banco and keeps the problem photo on the device", () => {
    expect(photoGoesToBanco("logo")).toBe(true);
    expect(photoGoesToBanco("capa")).toBe(true);
    expect(photoGoesToBanco("item")).toBe(true);
    expect(photoGoesToBanco("relato")).toBe(false);
  });

  it("puts the example stores and items in the test data", () => {
    const catalog = exampleCatalog();
    expect(catalog.stores).toHaveLength(sampleCatalog.stores.length);
    expect(catalog.items).toHaveLength(sampleCatalog.items.length);
    const seed = readFileSync(resolve(process.cwd(), "supabase/dados-de-teste.sql"), "utf8");
    expect(seed).toContain("values ('catalogo'");
  });

  it("creates the tables of the stores in the banco de teste", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261221230000_lojas.sql"),
      "utf8",
    );
    for (const table of ["stores", "menu_items", "favorite_stores"]) {
      expect(sql).toContain(`create table public.${table}`);
    }
    expect(sql).toContain("'fotos'");
    expect(sql).toContain("perform public.seed_test_catalog()");
    expect(sql).not.toMatch(/drop table|alter table .* rename/i);
  });
});

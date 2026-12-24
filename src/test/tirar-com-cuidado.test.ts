import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { UNDO_MS, putBackLine, setQuantity, type Cart } from "@/lib/cart";

const bag: Cart = {
  storeSlug: "brasa-do-bairro",
  items: { "brasa-classico": 1, "brasa-batata": 2, "brasa-guarana": 1 },
};

// Polimento 29 (7.65): tirar um item da sacola com cuidado.
describe("Tirar um item com cuidado (Polimento 29)", () => {
  it('"Desfazer" põe o item de volta no mesmo lugar, com a mesma quantidade', () => {
    const out = setQuantity(bag, "brasa-batata", 0);
    expect(Object.keys(out.items)).toEqual(["brasa-classico", "brasa-guarana"]);
    const back = putBackLine(out, {
      key: "brasa-batata",
      qty: 2,
      index: 1,
      storeSlug: "brasa-do-bairro",
    });
    expect(back).toEqual(bag);
    expect(Object.keys(back.items)).toEqual(["brasa-classico", "brasa-batata", "brasa-guarana"]);
  });

  it('tirando o último item, a sacola fica vazia e "Desfazer" traz a loja de volta', () => {
    const one: Cart = { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 1 } };
    const empty = setQuantity(one, "brasa-classico", 0);
    expect(empty).toEqual({ storeSlug: null, items: {} });
    const back = putBackLine(empty, {
      key: "brasa-classico",
      qty: 1,
      index: 0,
      storeSlug: "brasa-do-bairro",
    });
    expect(back).toEqual(one);
  });

  it("se o item já voltou para a sacola, só soma; com outra loja na sacola, nada muda", () => {
    const again: Cart = { storeSlug: "brasa-do-bairro", items: { "brasa-classico": 1 } };
    expect(
      putBackLine(again, { key: "brasa-classico", qty: 2, index: 5, storeSlug: "brasa-do-bairro" }),
    ).toEqual({ storeSlug: "brasa-do-bairro", items: { "brasa-classico": 3 } });
    const other: Cart = { storeSlug: "cantina-da-nona", items: { "cantina-lasanha": 1 } };
    expect(
      putBackLine(other, { key: "brasa-classico", qty: 1, index: 0, storeSlug: "brasa-do-bairro" }),
    ).toBe(other);
    // A place past the end goes to the end; nothing to put back changes nothing.
    expect(
      Object.keys(
        putBackLine(again, { key: "brasa-guarana", qty: 1, index: 9, storeSlug: "brasa-do-bairro" })
          .items,
      ),
    ).toEqual(["brasa-classico", "brasa-guarana"]);
    expect(
      putBackLine(again, { key: "brasa-guarana", qty: 0, index: 0, storeSlug: "brasa-do-bairro" }),
    ).toBe(again);
  });

  it('o "Desfazer" fica 5 segundos', () => {
    expect(UNDO_MS).toBe(5000);
  });

  it("a sacola: lixeira com 1, a linha sai deslizando, e o Desfazer traz também a observação", () => {
    const screen = readFileSync("src/routes/sacola.tsx", "utf8");
    expect(screen).toContain("{qty <= 1 ? (");
    expect(screen).toContain("aria-label={`Tirar ${item.name} da sacola`}");
    expect(screen).toContain("<Trash2");
    expect(screen).toMatch(/animate-out[^"]*slide-out-to-left-8/);
    expect(screen).toContain('note: notes[key] ?? ""');
    expect(screen).toContain("putBack(removed, removed.note);");
    expect(screen).toContain("{name} saiu da sacola");
    // No sliding for people who turned off the animations in the phone.
    expect(screen).toContain("if (stillScreen()) out();");
  });
});

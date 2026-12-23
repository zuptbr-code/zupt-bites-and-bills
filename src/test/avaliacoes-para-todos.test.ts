import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/lib/catalog";
import type { Order } from "@/lib/orders";
import type { Store } from "@/lib/sample-data";
import { ratingTotalsOf, storeCommentsOf } from "@/lib/ratings-db";
import { newStoreText, ratingWith, reviewsText, storeRating, withRatingTotals } from "@/lib/sales";

const read = (path: string) => readFileSync(resolve(__dirname, "..", path), "utf8");
const migration = read("../supabase/migrations/20261223190000_avaliacoes_para_todos.sql");

// Polimento 9 (7.43): any customer sees the store's rating and comments, not only the ones of
// their own orders; the banco gives only the first name, the stars, the date and the comment.
describe("avaliações para todos os clientes (Polimento 9)", () => {
  const rated = (stars: number, removed?: string) =>
    ({
      storeSlug: "x",
      rating: { stars, comment: "", ...(removed ? { removed } : {}) },
    }) as Pick<Order, "storeSlug" | "rating">;

  it("a nota com o que o banco conta é a mesma conta da nota de antes", () => {
    const store = { slug: "x", rating: "4,0", reviews: 4 };
    const orders = [rated(5), rated(1), rated(3, "Ofensiva")];
    expect(ratingWith(store, { ratings: 2, stars: 6 })).toEqual(storeRating(store, orders));
    expect(ratingWith(store, { ratings: 2, stars: 6 })).toEqual({ rating: "3,7", reviews: 6 });
    const fresh = { slug: "x", rating: "Nova", reviews: 0 };
    expect(ratingWith(fresh, { ratings: 1, stars: 5 })).toEqual({ rating: "Nova", reviews: 1 });
    expect(ratingWith(fresh, { ratings: 5, stars: 22 })).toEqual({ rating: "4,4", reviews: 5 });
    expect(ratingWith(fresh, { ratings: 0, stars: 0 })).toEqual({ rating: "Nova", reviews: 0 });
  });

  it("o catálogo ganha as avaliações do banco; a loja que o banco não cita fica como está", () => {
    expect(withRatingTotals(sampleCatalog, {})).toBe(sampleCatalog);
    const [first, second] = sampleCatalog.stores as [Store, Store];
    const next = withRatingTotals(sampleCatalog, { [first.slug]: { ratings: 3, stars: 15 } });
    const found = next.stores.find((store) => store.slug === first.slug);
    expect(found?.reviews).toBe(first.reviews + 3);
    expect(next.stores.find((store) => store.slug === second.slug)).toBe(second);
  });

  it("diz quantas avaliações tem, sem 'sem avaliações' em cima de uma avaliação", () => {
    expect(newStoreText(0)).toBe("Nova no Zupt, ainda sem avaliações");
    expect(newStoreText(1)).toBe("Nova no Zupt · 1 avaliação");
    expect(newStoreText(4)).toBe("Nova no Zupt · 4 avaliações");
    expect(reviewsText(1)).toBe("1 avaliação");
    expect(reviewsText(214)).toBe("214 avaliações");
  });

  it("lê as respostas do banco e não guarda nada além do que a tela mostra", () => {
    expect(ratingTotalsOf(null)).toBeNull();
    expect(ratingTotalsOf([{ store_slug: "x", ratings: 2, stars: 9 }, { ratings: 1 }])).toEqual({
      x: { ratings: 2, stars: 9 },
    });
    expect(storeCommentsOf("erro")).toBeNull();
    const comments = storeCommentsOf([
      {
        stars: 5,
        name: "Bruna",
        date: "23 de dezembro",
        comment: " Chegou quentinho ",
        phone: "1",
      },
      { stars: 9, name: "", date: "Hoje", comment: "Bom" },
      { stars: 3, name: "Ana", date: "Hoje", comment: "   " },
    ]);
    expect(comments).toEqual([
      { stars: 5, name: "Bruna", date: "23 de dezembro", comment: "Chegou quentinho" },
      { stars: 5, name: "Cliente", date: "Hoje", comment: "Bom" },
    ]);
  });

  it("o banco dá só o primeiro nome, as estrelas, a data e o comentário, para qualquer um", () => {
    const signature = (name: string) =>
      migration.match(
        new RegExp(`function public\\.${name}\\([^)]*\\)\\s+returns table \\(([^)]*)\\)`),
      )?.[1];
    expect(signature("store_comments")).toBe("stars integer, name text, date text, comment text");
    expect(signature("store_ratings")).toBe("store_slug text, ratings integer, stars integer");
    for (const name of ["store_ratings()", "store_comments(text)"]) {
      expect(migration).toContain(
        `grant execute on function public.${name} to anon, authenticated;`,
      );
      expect(migration).toContain(
        `grant execute on function private.${name} to anon, authenticated;`,
      );
    }
    // The function inside has the banco's power; the door outside runs as who called it and
    // gives only the stores they already see.
    expect(migration.match(/security definer/g)).toHaveLength(2);
    expect(migration.match(/security invoker/g)).toHaveLength(2);
    expect(
      migration.match(/exists \(select 1 from public\.stores s where s\.slug = /g),
    ).toHaveLength(2);
    // The avaliações the Zupt took out do not count, and the list has an end.
    expect(migration.match(/'null'::jsonb, 'false'::jsonb, '""'::jsonb, '0'::jsonb/g)).toHaveLength(
      2,
    );
    expect(migration).toContain("limit 100");
    // Only gains: nothing is dropped or renamed.
    expect(migration).not.toMatch(/\b(drop|rename|delete|truncate|alter table)\b/i);
  });

  it("a Política de privacidade conta que a avaliação aparece para todos", () => {
    expect(read("routes/privacidade.tsx")).toContain(
      "A avaliação que você dá à loja aparece para todos na página da loja, só com o seu primeiro nome",
    );
  });
});

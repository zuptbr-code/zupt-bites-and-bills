// Polimento 9 (pedido do dono, 23/12/2026): the avaliações of the stores for every customer.
// Each one reads only the orders they take part in, so the banco gives, for anyone (with an
// account or not), only what the store's screens show: the count and the sum of the stars of
// each store (store_ratings) and the avaliações with a comment of one store (store_comments),
// with the first name, the stars, the date and the comment. No order number, phone or address.
import type { RatingTotal, StoreComment } from "./sales";
import { supabaseFor } from "./supabase";

type TotalRow = { store_slug: string; ratings: number; stars: number };
type CommentRow = { stars: number; name: string; date: string; comment: string };

const whole = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;

/** The rows of store_ratings, by store; null when the banco does not answer. */
export function ratingTotalsOf(rows: unknown): Record<string, RatingTotal> | null {
  if (!Array.isArray(rows)) return null;
  const totals: Record<string, RatingTotal> = {};
  for (const row of rows as Partial<TotalRow>[]) {
    if (typeof row?.store_slug !== "string") continue;
    totals[row.store_slug] = { ratings: whole(row.ratings), stars: whole(row.stars) };
  }
  return totals;
}

/** The rows of store_comments as Sobre a loja shows them (tela 33); null when it fails. */
export function storeCommentsOf(rows: unknown): StoreComment[] | null {
  if (!Array.isArray(rows)) return null;
  return (rows as Partial<CommentRow>[])
    .filter((row) => typeof row?.comment === "string" && row.comment.trim() !== "")
    .map((row) => ({
      stars: Math.min(5, whole(row.stars)),
      name: (typeof row.name === "string" && row.name.trim()) || "Cliente",
      date: typeof row.date === "string" ? row.date : "",
      comment: (row.comment ?? "").trim(),
    }));
}

export async function loadRatingTotalsDb(): Promise<Record<string, RatingTotal> | null> {
  const { data, error } = await supabaseFor("cliente").rpc("store_ratings");
  return error ? null : ratingTotalsOf(data);
}

export async function loadStoreCommentsDb(slug: string): Promise<StoreComment[] | null> {
  const { data, error } = await supabaseFor("cliente").rpc("store_comments", { p_slug: slug });
  return error ? null : storeCommentsOf(data);
}

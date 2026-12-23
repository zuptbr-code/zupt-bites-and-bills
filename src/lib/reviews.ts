// Polimento 10 (pedido do dono, 23/12/2026): as avaliações de Sobre a loja (tela 33) mais
// bonitas: um resumo no alto com a nota grande e as estrelas, cada comentário num cartão e
// "Ver mais avaliações".
import { MIN_RATINGS, reviewsText } from "./sales";

/** The comments shown at first; each "Ver mais avaliações" shows 10 more. */
export const REVIEWS_FIRST = 3;
export const REVIEWS_MORE = 10;

/** How many comments show after `taps` taps on "Ver mais avaliações". */
export function reviewsShown(total: number, taps: number) {
  return Math.min(total, REVIEWS_FIRST + REVIEWS_MORE * Math.max(0, taps));
}

/** How much of the 5 stars is filled, in percent: "4,5" fills 90; "Nova" has no stars (null). */
export function starsFill(rating: string): number | null {
  const value = Number(rating.replace(",", "."));
  if (!rating.trim() || !Number.isFinite(value)) return null;
  return Math.round(Math.min(5, Math.max(0, value)) * 20);
}

/** The letter in the circle of a comment: the first of the name ("C" of "Cliente" without one). */
export function initialOf(name: string) {
  const [first] = Array.from(name.trim());
  return (first ?? "C").toLocaleUpperCase("pt-BR");
}

export type ReviewsSummary =
  | { kind: "nota"; rating: string; fill: number; count: string }
  | { kind: "nova"; count: string; note: string | null };

/**
 * The summary over the comments: from 5 avaliações, the big rating with the stars and the
 * count; before, "Nova no Zupt" with the count and when the rating shows.
 */
export function reviewsSummary(store: { rating: string; reviews: number }): ReviewsSummary {
  const fill = starsFill(store.rating);
  if (store.reviews >= MIN_RATINGS && fill !== null) {
    return { kind: "nota", rating: store.rating, fill, count: reviewsText(store.reviews) };
  }
  return {
    kind: "nova",
    count: store.reviews > 0 ? reviewsText(store.reviews) : "Ainda sem avaliações",
    note:
      store.reviews < MIN_RATINGS ? `A nota aparece depois de ${MIN_RATINGS} avaliações.` : null,
  };
}

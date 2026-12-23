import { Sparkles, Star } from "lucide-react";
import { useState } from "react";

import { initialOf, REVIEWS_FIRST, reviewsShown, reviewsSummary } from "@/lib/reviews";
import type { StoreComment } from "@/lib/sales";

const five = [1, 2, 3, 4, 5];

/** The stars of one comment (1 to 5). */
export function Stars({ count }: { count: number }) {
  return (
    <span role="img" className="flex items-center gap-0.5" aria-label={`${count} de 5 estrelas`}>
      {five.map((n) => (
        <Star
          key={n}
          aria-hidden
          className={`size-4 ${n <= count ? "fill-rating text-rating" : "text-muted-foreground/40"}`}
        />
      ))}
    </span>
  );
}

/** Polimento 10: the stars of the rating, filled up to it (4,5 fills four and a half). */
function StarsMeter({ fill }: { fill: number }) {
  return (
    <span aria-hidden className="relative inline-flex">
      <span className="flex">
        {five.map((n) => (
          <Star key={n} className="size-6 text-rating/40" strokeWidth={1.75} />
        ))}
      </span>
      <span
        data-estrelas-cheias={fill}
        className="absolute inset-y-0 left-0 flex overflow-hidden"
        style={{ width: `${fill}%` }}
      >
        {five.map((n) => (
          <Star key={n} className="size-6 shrink-0 fill-rating text-rating" strokeWidth={1.75} />
        ))}
      </span>
    </span>
  );
}

const summaryBox = "mt-3 flex items-center gap-4 rounded-3xl bg-tint-cream px-5 py-4";

/**
 * Polimento 10 (pedido do dono, 23/12/2026): the summary over the comments. From 5 avaliações,
 * the big rating with the stars and the count; before, "Nova no Zupt" and when the rating shows.
 */
export function ReviewsSummary({ store }: { store: { rating: string; reviews: number } }) {
  const summary = reviewsSummary(store);
  if (summary.kind === "nota") {
    return (
      <div data-resumo="nota" className={summaryBox}>
        <p data-resumo-nota="" className="text-[44px] leading-none font-bold text-brand">
          <span className="sr-only">Nota </span>
          {summary.rating}
        </p>
        <div className="min-w-0">
          <StarsMeter fill={summary.fill} />
          <p data-resumo-contagem="" className="mt-1 text-[15px] font-semibold text-foreground/75">
            {summary.count}
          </p>
        </div>
      </div>
    );
  }
  return (
    <div data-resumo="nova" className={summaryBox}>
      <span
        aria-hidden
        className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card text-rating"
      >
        <Sparkles className="size-6" strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p data-resumo-nota="" className="text-lg leading-tight font-bold text-brand">
          Nova no Zupt
        </p>
        <p data-resumo-contagem="" className="text-[15px] font-semibold text-foreground/75">
          {summary.count}
        </p>
        {summary.note && <p className="mt-0.5 text-sm text-foreground/75">{summary.note}</p>}
      </div>
    </div>
  );
}

/** While the banco answers: the shape of a comment card, with the shine (Polimento 1). */
export function ReviewsWaiting() {
  return (
    <div role="status" aria-busy="true" className="mt-3 rounded-3xl border border-border p-4">
      <span className="sr-only">Carregando os comentários…</span>
      <div aria-hidden className="flex items-center gap-3">
        <span className="brilho size-10 shrink-0 rounded-full" />
        <span className="flex-1 space-y-2">
          <span className="brilho block h-4 w-24 rounded-full" />
          <span className="brilho block h-3 w-32 rounded-full" />
        </span>
      </div>
      <span aria-hidden className="brilho mt-4 block h-4 w-3/4 rounded-full" />
    </div>
  );
}

/**
 * Polimento 10: each comment in a card (the letter of the name in a circle, the first name, the
 * stars, the date and the comment); the first 3, and "Ver mais avaliações" shows 10 more.
 */
export function ReviewCards({ comments }: { comments: StoreComment[] }) {
  const [taps, setTaps] = useState(0);
  const shown = reviewsShown(comments.length, taps);
  const left = comments.length - shown;
  return (
    <>
      <ul className="mt-3 space-y-3">
        {comments.slice(0, shown).map((one, index) => (
          <li
            key={one.number ?? index}
            data-avaliacao=""
            className={`rounded-3xl border border-border bg-card p-4 ${index >= REVIEWS_FIRST ? "animate-in duration-300 fade-in slide-in-from-bottom-2 motion-reduce:animate-none" : ""}`}
          >
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tint-mint text-base font-bold text-brand"
              >
                {initialOf(one.name)}
              </span>
              <div className="min-w-0">
                <p data-nome="" className="truncate text-[15px] font-bold">
                  {one.name}
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <Stars count={one.stars} />
                  {one.date && (
                    <span data-data="" className="text-sm text-muted-foreground">
                      {one.date}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <p
              data-comentario=""
              className="mt-3 text-base leading-relaxed break-words whitespace-pre-line"
            >
              {one.comment}
            </p>
          </li>
        ))}
      </ul>
      {left > 0 && (
        <button
          type="button"
          onClick={() => setTaps((count) => count + 1)}
          className="mx-auto mt-4 flex h-12 items-center rounded-full border border-border bg-card px-6 text-base font-bold"
        >
          Ver mais avaliações ({left})
        </button>
      )}
    </>
  );
}

/** "Ainda sem comentários no app." in a light frame. */
export function NoReviews() {
  return (
    <p className="mt-3 rounded-3xl border border-dashed border-border px-4 py-5 text-center text-base text-muted-foreground">
      Ainda sem comentários no app.
    </p>
  );
}

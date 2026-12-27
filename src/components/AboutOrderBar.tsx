import { Link } from "@tanstack/react-router";
import { ChevronRight, UtensilsCrossed } from "lucide-react";

import { MinimumLine } from "@/components/MinimumLine";
import { categories } from "@/components/categories";
import type { AboutBar } from "@/lib/about-bar";
import { formatBRL } from "@/lib/cart";
import { wordsOf } from "@/lib/palavras";
import type { PreviewFrom } from "@/lib/preview";

// The pink bar of "Ver sacola", as on the store page (Polimento 5).
const pill =
  "flex h-[58px] items-center gap-3 rounded-full bg-primary pr-6 pl-2.5 text-[17px] font-bold text-primary-foreground";
const circle =
  "flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-foreground";

/**
 * Polimento 16 (pedido do dono, 23/12/2026): the button fixed at the bottom of Sobre a loja.
 * "Ver cardápio" goes to the store page (in the prévia, to the prévia); while the bag has items of
 * this store it is "Ver sacola" with the count and the value, like the bar of the store page, with
 * the line of the minimum order under the minimum. Etapa C2 (plano das telas do cliente): a store
 * of Mercado, Farmácia or Pet says "Ver produtos". Acerto A3: with the drawing of its category (the
 * same as in Início); comida keeps the fork and knife.
 */
export function AboutOrderBar({
  slug,
  from,
  bar,
  category,
}: {
  slug: string;
  from: PreviewFrom | null;
  bar: AboutBar;
  /** The store's category; without it, the words of comida. */
  category?: string;
}) {
  const SeeIcon =
    category && category !== "comida"
      ? (categories.find((one) => one.id === category)?.icon ?? UtensilsCrossed)
      : UtensilsCrossed;
  return (
    <div
      data-barra-pedir={bar.kind}
      className="fixed bottom-0 left-1/2 z-20 w-full max-w-[480px] -translate-x-1/2 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      {bar.kind === "sacola" ? (
        <>
          {bar.missingCents > 0 && <MinimumLine missingCents={bar.missingCents} fill={bar.fill} />}
          <Link to="/sacola" className={pill}>
            <span data-sacola-contador="" className={circle}>
              {bar.count}
            </span>
            <span className="flex-1">Ver sacola</span>
            <span>{formatBRL(bar.itemsCents)}</span>
          </Link>
        </>
      ) : (
        <Link
          to="/loja/$slug"
          params={{ slug }}
          search={from ? { previa: from } : {}}
          className={pill}
        >
          <span aria-hidden className={circle}>
            <SeeIcon className="size-5" strokeWidth={2.25} />
          </span>
          <span className="flex-1">{wordsOf(category).seeMenu}</span>
          <ChevronRight aria-hidden className="size-5" strokeWidth={2.5} />
        </Link>
      )}
    </div>
  );
}

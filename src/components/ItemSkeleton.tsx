import { ArrowLeft } from "lucide-react";

import { Picture } from "@/components/Picture";

/** What the drawing already knows of the item: from a link, the server read it in the banco. */
export type SkeletonItem = { name?: string; photo?: string; alt?: string };

const bar = "brilho rounded-full";
// Of glass, like the round Voltar of the item page (Polimento 19).
const roundButton =
  "flex size-11 items-center justify-center rounded-full bg-card/75 text-brand/45 shadow-sm backdrop-blur-md";

/**
 * Polimento 24 (pedido do dono, 24/12/2026): the item page while the banco answers the first
 * time (an item opened from a link), in place of "Carregando…", as the store page (Polimento 1)
 * and Sobre a loja (Polimento 17) do. The same places as the page, in light shapes with a shine;
 * the photo and the name of the item are already there when the server read them.
 */
export function ItemSkeleton({ item }: { item: SkeletonItem | undefined }) {
  return (
    <div
      role="status"
      aria-busy="true"
      data-esboco-item=""
      className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-card pb-24"
    >
      <span className="sr-only">Carregando…</span>
      <div className="relative">
        {/* As on the page: the square of the photo, with 28 px under it for the rounded corners. */}
        <div className="relative w-full overflow-hidden pb-7">
          {item?.photo ? (
            <Picture
              src={item.photo}
              alt={item.alt ?? ""}
              fetchPriority="high"
              frame="aspect-square max-h-[70svh] w-full"
              className="object-contain"
            />
          ) : (
            <div className="brilho aspect-square max-h-[70svh] w-full" />
          )}
        </div>
        <span aria-hidden className={`absolute top-5 left-5 ${roundButton}`}>
          <ArrowLeft className="size-5" strokeWidth={2.25} />
        </span>
      </div>

      <div className="relative -mt-7 flex-1 rounded-t-[28px] bg-card px-5 pt-6">
        {item?.name ? (
          <h1 className="text-[28px] leading-tight font-bold">{item.name}</h1>
        ) : (
          <div className={`${bar} mt-1 h-7 w-2/3`} />
        )}
        <div className={`${bar} mt-3 h-5 w-28`} />
        <div className={`${bar} mt-4 h-4 w-full`} />
        <div className={`${bar} mt-2.5 h-4 w-4/5`} />

        <div className="mt-7 flex items-start justify-between gap-3">
          <div>
            <div className={`${bar} h-[18px] w-32`} />
            <div className={`${bar} mt-2 h-3.5 w-24`} />
          </div>
          <div className="brilho h-7 w-24 rounded-full" />
        </div>
        <ul className="mt-2 divide-y divide-border">
          {[0, 1, 2].map((index) => (
            <li key={index} className="flex min-h-14 items-center gap-3 py-3">
              <div className={`${bar} h-4 flex-1`} />
              <div className="brilho size-6 shrink-0 rounded-full" />
            </li>
          ))}
        </ul>

        <div className={`${bar} mt-6 h-[18px] w-44`} />
        <div className="brilho mt-2.5 h-[84px] w-full rounded-3xl" />
      </div>

      {/* The place of the quantity and of "Adicionar", at the bottom. */}
      <div
        aria-hidden
        className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[480px] -translate-x-1/2 items-center gap-3 border-t border-border bg-card px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex items-center gap-9">
          <div className="brilho size-12 rounded-full" />
          <div className="brilho size-12 rounded-full" />
        </div>
        <div className="brilho h-[58px] flex-1 rounded-full" />
      </div>
    </div>
  );
}
